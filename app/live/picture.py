# The pictures the glass is made of. The video is on a layer of its own below every page, so the menu never gets to see it:
# this helper hands it over, small, over a socket that only this TV can reach. Started by tv.js, as root, and only for the
# styles that need it. It prints its port, serves the one page that knows the token, and ends when that page goes away.
# Asked with one letter each time, so pictures never pile up: v the video now, u the interface as it is, s stop. V and U:
# the same of the right half of the screen, for a menu that stands there. w and i: of its lower end, for the menu of the
# Input button.
import base64, fcntl, hashlib, os, select, signal, socket, struct, sys, time
from ctypes import CDLL, POINTER, Structure, byref, c_int16, c_int32, c_uint16, c_uint32, c_void_p, create_string_buffer, string_at

W, H = 960, 540
NONE, VIDEO, SCREEN = 0, 1, 2
# Only what the menu is on is sent: left, top, width, height
LEFT, RIGHT, LOW = (0, 0, 480, 540), (480, 0, 480, 540), (0, 400, 960, 140)
ASKED = {'v': (VIDEO, LEFT), 'V': (VIDEO, RIGHT), 'w': (VIDEO, LOW), 'u': (SCREEN, LEFT), 'U': (SCREEN, RIGHT), 'i': (SCREEN, LOW)}


class Region(Structure): _fields_ = [('dump', c_int32), ('x', c_int16), ('y', c_int16), ('w', c_int16), ('h', c_int16), ('count', c_int32), ('rate', c_int32)]
class Plane(Structure): _fields_ = [('stride', c_int32), ('plane', c_int16 * 4), ('active', c_int16 * 4)]
class Buffer(Structure): _fields_ = [('y', c_void_p), ('uv', c_void_p), ('ysize', c_int32), ('uvsize', c_int32)]
class Surface(Structure): _fields_ = [('offset', c_uint32), ('phys', c_void_p), ('pitch', c_uint16), ('bpp', c_uint16), ('w', c_uint16), ('h', c_uint16), ('fmt', c_uint16), ('pal', c_uint32 * 257), ('prop', c_uint32), ('vendor', c_uint32)]


def part(data, stride, left, top, width, height):
    return b''.join([data[i * stride + left:i * stride + left + width] for i in range(top, top + height)])


def timed(f, *args):
    """LG's libraries can wait for ever. Then the system ends this helper, the menu notices and starts another one."""
    signal.setitimer(signal.ITIMER_REAL, 2)
    try: return f(*args)
    finally: signal.setitimer(signal.ITIMER_REAL, 0)


class Video:
    """What the TV shows, after its scaler. One at a time: started while the one of another helper ends, as after a quick change
    of the look, the library hangs. So whoever has a capture holds this file."""
    lib = None

    def __init__(self):
        self.mine = open(__file__)
        fcntl.flock(self.mine, fcntl.LOCK_EX)
        if not Video.lib:
            Video.lib = CDLL('libvtcapture.so.1')
            Video.lib.vtCapture_create.restype = c_void_p
        v, self.last = Video.lib, None
        self.driver, self.client, plane = c_void_p(v.vtCapture_create()), create_string_buffer(b'00', 128), Plane()
        self.good = not (v.vtCapture_init(self.driver, b'quick-menu', self.client) or v.vtCapture_preprocess(self.driver, self.client, byref(Region(2, 0, 0, W, H, 3, 60)))
                         or v.vtCapture_planeInfo(self.driver, self.client, byref(plane)) or v.vtCapture_process(self.driver, self.client))
        self.stride = plane.stride

    def next(self, x, y, w, h):
        end, b = time.time() + .3, Buffer()
        while self.good and time.time() < end:
            if Video.lib.vtCapture_currentCaptureBuffInfo(self.driver, byref(b)) == 0 and b.y and b.y != self.last:
                self.last = b.y
                return part(string_at(b.y, self.stride * H), self.stride, x, y, w, h) + part(string_at(b.uv, self.stride * H // 2), self.stride, x, y // 2, w, h // 2)
            time.sleep(.002)

    def end(self):
        for step in ('stop', 'postprocess', 'finalize'): getattr(Video.lib, 'vtCapture_' + step)(self.driver, self.client)
        Video.lib.vtCapture_release(self.driver)
        self.mine.close()


def screen(x, y, w, h):
    """The interface without the video: a home screen, or an app. Taken before the menu is on it."""
    import mmap
    g, s = CDLL('libhalgal.so.2'), Surface()
    if g.HAL_GAL_Init() or g.HAL_GAL_CreateSurface(W, H, 0, byref(s)): return None
    try:
        if g.HAL_GAL_CaptureFrameBuffer(byref(s)): return None
        fd = os.open('/dev/gfx', os.O_RDWR)
        try: m = mmap.mmap(fd, s.prop or s.pitch * H, mmap.MAP_SHARED, mmap.PROT_READ | mmap.PROT_WRITE, offset=s.offset)
        finally: os.close(fd)
        data = part(m[:s.pitch * H], s.pitch, x * 4, y, w * 4, h)
        m.close()
        return data
    finally: g.HAL_GAL_DestroySurface(byref(s))


def greet(c, token):
    ask = b''
    while b'\r\n\r\n' not in ask and len(ask) < 8192:
        more = c.recv(4096)
        if not more: return False
        ask += more
    lines = ask.decode('latin1').split('\r\n')
    key = [l.split(':', 1)[1].strip() for l in lines if l.lower().startswith('sec-websocket-key:')]
    if lines[0].split(' ')[1:2] != ['/' + token] or not key: return False
    accept = base64.b64encode(hashlib.sha1((key[0] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
    c.sendall(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n').encode())
    return True


def exactly(c, n):
    out = b''
    while len(out) < n:
        more = c.recv(n - len(out))
        if not more: raise EOFError
        out += more
    return out


def heard(c):
    """One message of the page: always a single letter, so always short."""
    first, size = exactly(c, 2)
    mask, data = exactly(c, 4), exactly(c, size & 127)
    if first & 15 == 8: raise EOFError
    return bytes(b ^ mask[i % 4] for i, b in enumerate(data)).decode('latin1')


def tell(c, kind, data, box):
    data = struct.pack('<BxxxHH', kind if data else NONE, box[2], box[3]) + (data or b'')
    c.sendall((struct.pack('>BBH', 130, 126, len(data)) if len(data) > 125 and len(data) < 65536 else struct.pack('>BBQ', 130, 127, len(data)) if len(data) > 125 else struct.pack('BB', 130, len(data))) + data)


def serve(door, token):
    door.settimeout(20)
    while True:
        c, _ = door.accept()
        c.settimeout(5)
        if greet(c, token): break
        c.close()
    door.close()
    c.settimeout(None); c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    video = None
    try:
        while True:
            # A hidden page is frozen and asks for nothing: then nothing is captured either.
            if video and not select.select([c], [], [], 1.5)[0]: timed(video.end); video = None
            want = heard(c)
            kind, box = ASKED.get(want, (NONE, None))
            if kind == VIDEO:
                video = video or timed(Video)
                tell(c, VIDEO, timed(video.next, *box), box)
            elif kind == SCREEN:
                tell(c, SCREEN, timed(screen, *box), box)
            elif want in 'sS' and video: timed(video.end); video = None
    finally:
        if video: timed(video.end)


if __name__ == '__main__':
    door = socket.socket()
    door.bind(('127.0.0.1', 0)); door.listen(2)
    print(door.getsockname()[1], flush=True)
    if os.fork(): os._exit(0)
    os.setsid()
    quiet = os.open(os.devnull, os.O_RDWR)
    for f in 0, 1, 2: os.dup2(quiet, f)
    try: serve(door, sys.argv[1])
    except (EOFError, OSError): pass
    finally: os._exit(0)   # at once: the TV's graphics library can hang in an ordinary exit, and the helper would stay
