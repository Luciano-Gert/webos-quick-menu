TEXTS.en = {
  names: {
    ambient: 'Ambient lighting', ambientHost: 'WLED address', ambientStatus: 'Controller status', ambientHyperHDR: 'Manage HyperHDR',
    ambientPower: 'Lights', ambientMode: 'Lighting mode', ambientBrightness: 'LED brightness', ambientPreset: 'WLED preset', ambientColor: 'Static color',
    ambientConnect: 'Not configured', ambientInvalid: 'Enter a private IPv4 address', ambientRefresh: 'Check connection', ambientBusy: 'Applying…', ambientReady: 'Connected',
    ambientError: 'Change failed', ambientCustom: 'Custom', ambientNoPreset: 'No preset', ambientLive: 'Live TV', ambientManual: 'Manual',
    picture: 'Picture', tone: 'Tone and color', motion: 'Motion and noise', gaming: 'Gaming', sound: 'Sound', tv: 'TV', menu: 'This menu',
    calibration: 'Calibration', network: 'Network', info: 'Info', openLg: 'Open LG settings', shrink: 'Shrink while adjusting', tvInfo: 'TV info in the quick menu', rooted: 'Rooted', notRooted: 'Not rooted',
    whiteBalanceColorTemperature: 'White point', whiteBalanceMethod: 'White balance', wbPoint: 'Level', wbRed: 'Red', wbGreen: 'Green', wbBlue: 'Blue', wbLuminance: 'Luminance',
    colorManagementColorSystem: 'Color', cmsSaturation: 'Saturation', cmsHue: 'Tint', cmsLuminance: 'Luminance',
    copyAll: 'Copy to all inputs', copyNow: 'Copy', resetPicture: 'Reset this mode', resetNow: 'Reset', cancel: 'Cancel', save: 'Save',
    bluetooth: 'Bluetooth', none: 'None', searching: 'Searching…', connected: 'Connected', saved: 'Saved', joining: 'Connecting…', failed: 'Could not connect',
    wifi: 'Wi-Fi', otherNet: 'Other network', ssid: 'Network name', password: 'Password', join: 'Connect', forget: 'Forget this network',
    online: 'Online', offline: 'Not connected', noInternet: 'No internet', cable: 'Cable', fixed: 'Keep the same address', ip: 'IP address', dns: 'DNS', mac: 'MAC address', wolwowlOnOff: 'Wake from phone or computer',
    resolution: 'Signal', format: 'Format', range: 'Range', variable: 'Variable refresh', usage: 'Panel use', model: 'Model', software: 'Software', hours: 'h', hz: 'Hz',
    cleanPixels: 'Pixel cleaning', cleanNow: 'Quick, a few minutes', cleanFull: 'Full, about an hour', restart: 'Restart the TV', restartNow: 'Restart',
     screenOff: 'Screen off',
    pictureMode: 'Picture mode', backlight: 'OLED brightness', contrast: 'Contrast', brightness: 'Black level', color: 'Color depth', sharpness: 'Sharpness',
    colorTemperature: 'Color temperature', hdrDynamicToneMapping: 'Tone mapping', energySaving: 'Energy saving', eyeComfortMode: 'Reduce blue light',
    filmMakerMode: 'Filmmaker auto start', peakBrightness: 'Peak brightness', dynamicContrast: 'Dynamic contrast', expressionEnhancer: 'Expression enhancer',
    gamma: 'Gamma', gammaLevel: 'Gamma adjustment', nearBlackDetail: 'Near black detail', colorGamut: 'Color gamut', tint: 'Tint', dynamicColor: 'Dynamic color',
    skinColor: 'Skin tones', grassColor: 'Grass', skyColor: 'Sky', truMotionMode: 'TruMotion', truMotionJudder: 'De-judder', truMotionBlur: 'De-blur',
    motionProOLED: 'OLED Motion', realCinema: 'Real Cinema', superResolution: 'Super resolution', noiseReduction: 'Noise reduction',
    mpegNoiseReduction: 'MPEG noise', smoothGradation: 'Smooth gradation', arcPerApp: 'Aspect ratio', justScan: 'Just Scan',
    soundMode: 'Sound mode', soundOutput: 'Output', audioBalance: 'Balance', autoVolume: 'Automatic volume', supportATMOS: 'Dolby Atmos',
    tvSetupConfiguration: 'TV placement', volumeControl: 'Volume step', eArcSupport: 'eARC', soundOutputDigital: 'Digital output', inputAudioFormat: 'Input audio',
    avSync: 'Lip sync', avSyncSpeaker: 'Speaker delay', tvPowerSound: 'Power sound',
    gameOptimization: 'VRR and G-Sync', gameOptimizationPort: 'Game optimization', inputOptimization: 'Input delay', enableALLM: 'Auto low latency', qmsVrr: 'Quick media switching', enableQFT: 'Quick frame transport',
    freesync: 'FreeSync Premium', gameGenre: 'Game genre', blackStabilizer: 'Black stabilizer', whiteStabilizer: 'White stabilizer', darkMode: 'Dark room mode', fpsCounter: 'FPS counter',
    screenShift: 'Screen move', logoLuminanceAdjust: 'Dim static logos', screenSaverTimer: 'Screen saver after',
    simplinkEnable: 'HDMI-CEC', simplinkAutoPowerOn: 'Power on together', uhdDeepColor: 'HDMI Deep Color',
    sleepTimer: 'Sleep timer', quickStartMode: 'Quick Start+', autoOff15Min: 'Off without signal', standByLight: 'Standby light', lgLogoDisplay: 'LG logo at start',
    pointerSpeed: 'Pointer speed', pointerSize: 'Pointer size', lookMode: 'Look for each input', lookFor: 'Choose for', lookReset: 'Remove its own look', theme: 'Theme', themeStyle: 'Style', themeColor: 'Color', transparency: 'Transparency', blur: 'Blur', bend: 'Bending', side: 'Menu position', attached: 'Against the edge', menuBrightness: 'Menu brightness', brightnessStep: 'Brightness step', language: 'Language',
    darkAreas: 'Dark areas', light: 'Brightness', delay: 'Input delay', fpsShown: 'FPS counter', tones: 'Tone mapping', lowLatency: 'Low latency'
  },
  help: {
    ambientHost: 'Enter the local IP of your WLED controller. Leave empty to disconnect.', ambientStatus: 'OK checks the controller again.',
    ambientHyperHDR: 'Optional: stop or start LED output on this TV at port 8090.', ambientPower: 'Turn the LED strip on or off.',
    ambientMode: 'Live TV accepts capture; Manual ignores live data until you switch back.', ambientBrightness: 'WLED brightness; live output may use its own brightness.',
    ambientPreset: 'Choose a saved WLED effect or lighting preset.', ambientColor: 'Choose a static color; switches to Manual.',
    pictureMode: 'The starting point for everything below.', brightness: 'Too high turns black grey; too low hides shadow detail.',
    colorTemperature: 'Negative is warmer, positive is cooler.',
    hdrDynamicToneMapping: 'HGIG leaves it to a calibrated console. On adjusts each scene.', energySaving: 'Dims the screen to save power.',
    filmMakerMode: 'Switches by itself when a film asks for it.', peakBrightness: 'Lets small highlights go brighter than the rest.',
    dynamicContrast: 'Changes contrast scene by scene.', gamma: 'Higher values darken the mid-tones.', colorGamut: 'Auto follows what the device sends.',
    truMotionMode: 'Smooths motion. Off keeps films looking like films.', truMotionJudder: 'Smooths slow pans.', truMotionBlur: 'Clears fast motion.',
    motionProOLED: 'Clearer motion, but a dimmer picture that can flicker.', realCinema: 'Plays 24 fps films at an even pace.',
    smoothGradation: 'Hides bands in skies and gradients.', justScan: 'Shows every pixel, without cropping the edges.',
    supportATMOS: 'For the TV speakers.', autoVolume: 'Evens out loud and quiet content.', soundOutputDigital: 'What is sent to a soundbar or receiver.',
    inputAudioFormat: 'Bitstream keeps Dolby and Atmos intact.', avSync: 'Allows the delay below.',
    gameOptimization: 'Follows the frame rate of a console or PC, without tearing.', gameOptimizationPort: 'Cuts the input delay for a console or PC.', inputOptimization: 'Boost cuts the delay further at 60 Hz.',
    enableALLM: 'Goes to game mode when a game starts.', qmsVrr: 'Avoids the black screen when the frame rate changes.', enableQFT: 'Sends each frame sooner, for less delay.',
    freesync: 'For AMD graphics.', gameGenre: 'Each genre keeps its own stabilizers.', blackStabilizer: 'Lifts dark areas to show detail.', whiteStabilizer: 'Holds back bright areas to show detail.',
    darkMode: 'Lowers brightness for playing in the dark.', screenShift: 'Moves the image slightly to protect the panel.', logoLuminanceAdjust: 'Protects the panel from logos that never move.',
    simplinkEnable: 'Devices and TV control each other over HDMI.', simplinkAutoPowerOn: 'The TV and its devices turn on together.', uhdDeepColor: 'Needed for 4K HDR and 120 Hz. The picture blinks once.',
    quickStartMode: 'Wakes at once and keeps this menu loaded.', autoOff15Min: 'Turns off after 15 minutes without signal.',
    whiteBalanceColorTemperature: 'Warm 2 is closest to what films are made for.', whiteBalanceMethod: 'How many levels, from black to white, can be corrected.', wbPoint: 'The level that the rows below change.',
    colorManagementColorSystem: 'The color that the rows below change.', copyAll: 'Replaces the picture settings of the other inputs.', resetPicture: 'Only this picture mode, on this input.',
    bluetooth: 'Speakers and headphones.', btSearch: 'Put the speaker or headphones in pairing mode.', password: 'At least 8 characters.', forget: 'The TV disconnects and forgets the password.',
    fixed: 'The router cannot give the TV another address.', ip: 'Can be changed while the address is kept.', dns: 'AdGuard also blocks ads and trackers.', wolwowlOnOff: 'Lets other devices turn the TV on.',
    cleanPixels: 'Runs with the TV off. Turning it on stops it.', restart: 'Takes about a minute.', shrink: 'Leaves only the row you change, to see the picture.', tvInfo: 'webOS version, root and IP address, below the signal.',
    openLg: 'Updates, accounts and channels.', look_same: 'One look, whatever is on.', look_match: 'The menu takes the color of the device that is on.', look_each: 'Any input, the home and apps can have their own.', lookAll: 'Everything without a look of its own.', lookOwn: '{n} has a look of its own.', lookNone: '{n}: looks like the others until you change it.', lookReset: 'It looks like everything else again.', theme: 'Black is off on an OLED. Glass lets the picture through.', themeStyle: 'How this theme looks.', slowLook: 'May be slow or lag: it draws the video again, live.', blur: 'How soft the picture behind the menu is.', bend: 'How much the edges bend the picture.', themeColor: 'The color of the whole menu.', transparency: 'How much of the picture shows through the menu.', side: 'The side of the screen the menu comes from.', attached: 'The panel touches the edge of the screen.', menuBrightness: 'How bright the white of this menu is.', brightnessStep: 'How far each press moves OLED brightness.'
  },
  // Where the full name does not fit in the quick menu
  short: { autoOff15Min: 'Off if no signal', expressionEnhancer: 'Expression', colorTemperature: 'Color temp.', wolwowlOnOff: 'Wake by phone', gammaLevel: 'Gamma adjust', filmMakerMode: 'Filmmaker auto', qmsVrr: 'Quick switching', enableQFT: 'Fast frames', freesync: 'FreeSync', simplinkAutoPowerOn: 'Power together' },
  hold: 'Hold OK to add to the quick menu', unhold: 'Hold OK to remove from the quick menu',
  values: {
    off: 'Off', on: 'On', auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', min: 'Minimum', med: 'Medium', max: 'Maximum', user: 'User', standard: 'Standard', normal: 'Normal',
    light: 'Light', strong: 'Strong', slow: 'Slow', fast: 'Fast', 'very slow': 'Very slow', small: 'Small', large: 'Large', level1: 'Level 1', level2: 'Level 2', original: 'Original',
    native: 'Native', dynamic: 'Dynamic', detail: 'Detail', highlight: 'Brightness', '16x9': '16:9', '4x3': '4:3', '4k': '4K', pcm: 'PCM', passThrough: 'Pass through', bitstream: 'Bitstream',
    topLeft: 'Top left', topRight: 'Top right', bottomLeft: 'Bottom left', bottomRight: 'Bottom right', stand: 'Stand', wall_mount: 'Wall',
    tv_speaker: 'TV speakers', external_arc: 'HDMI ARC', external_optical: 'Optical', bt_soundbar: 'Bluetooth', headphone: 'Headphones', tv_speaker_headphone: 'TV + headphones', tv_speaker_bluetooth: 'TV + Bluetooth',
    tv_external_speaker: 'TV + optical', tv_speaker_external_arc: 'TV + HDMI ARC', wow_cast: 'WOWCAST', tv_speaker_wow_cast: 'TV + WOWCAST', wisa_speaker: 'WiSA', soundbar: 'LG Sound Sync', lineout: 'Line out', mobile_phone: 'Phone'
  },
  // Where a value means something else for one setting
  by: {
    pictureMode: {
      personalized: 'Personalized', vivid: 'Vivid', standard: 'Standard', normal: 'Standard', eco: 'Eco', cinema: 'Cinema', cinemaBright: 'Cinema Home', cinemaHome: 'Cinema Home',
      sports: 'Sports', game: 'Game Optimizer', photo: 'Photo', filmMaker: 'Filmmaker', creator: 'Creator', expert1: 'ISF Bright', expert2: 'ISF Dark'
    },
    soundMode: {
      personalized: 'Personalized', aiSoundPlus: 'AI Sound Pro+', aiSound: 'AI Sound', aiSound_soundbar: 'AI Sound', movie: 'Cinema', news: 'Clear Voice Pro', newsHigh: 'Clear Voice Pro+',
      sports: 'Sports', music: 'Music', game: 'Game Optimizer', dtsVirtualX: 'DTS Virtual:X', custom: 'Custom', customEq: 'Custom EQ'
    },
    gamma: { low: '1.9', medium: '2.2', high1: '2.4', high2: 'BT.1886', mediumHavingLevel: '2.2' },
    truMotionMode: { cinemaClear: 'Cinematic', natural: 'Natural', smooth: 'Smooth', clear: 'Clear' },
    inputOptimization: { auto: 'Standard', on: 'Boost' }, fpsCounter: {},
    lookMode: { same: 'Same for all', match: 'Match my input', each: 'I choose' }, lookFor: { all: 'Everything else', home: 'Home screen' },
    theme: { black: 'Black', glass: 'Glass', liquid: 'Liquid Glass' }, themeStyle: { clear: 'Clear', smoke: 'Smoke', fade: 'Fade', light: 'Light', solid: 'Solid', frosted: 'Frosted', liquid: 'Liquid' }, themeColor: { none: 'Standard', silver: 'Silver', blue: 'Blue', green: 'Green', red: 'Red', violet: 'Purple' }, side: { left: 'Left', right: 'Right' },
    gameGenre: { Standard: 'Standard', FPS: 'Shooter', RPG: 'Role-playing', RTS: 'Strategy', Sports: 'Sports', USER: 'User' },
    whiteBalanceColorTemperature: { cool: 'Cool', medium: 'Medium', warm1: 'Warm 1', warm2: 'Warm 2', warm3: 'Warm 3' },
    whiteBalanceMethod: { 2: '2 points', 10: '10 points', 20: '20 points', 22: '22 points', 24: '24 points', '10code': '10 points', '22code': '22 points', '24code': '24 points' },
    wbPoint: { low: 'Dark tones', high: 'Bright tones' }, dns: { auto: 'Router', cloudflare: 'Cloudflare', quad9: 'Quad9', adguard: 'AdGuard', google: 'Google' },
    colorManagementColorSystem: { red: 'Red', green: 'Green', blue: 'Blue', cyan: 'Cyan', magenta: 'Magenta', yellow: 'Yellow' },
    language: { auto: 'Automatic' }
  },
  signal: { sdr: 'SDR', hdr: 'HDR', dolbyHdr: 'Dolby Vision', technicolorHdr: 'HDR' }, home: 'Home', min: ' min',
  // The app that installs the menu
  installer: {
    checking: 'Checking…', working: 'One moment…', none: 'Not installed yet', on: 'Installed', version: 'version ', root: 'Homebrew Channel has no root access on this TV. Open Homebrew Channel, check in its settings that "Root status" is ok, and restart the TV.', denied: 'Homebrew Channel did not let this app in. On webOS 26 this happens with versions before 0.8.0, even if "Root status" is ok. Update Homebrew Channel to 0.8.0 or newer, and restart the TV.', failed: 'That did not work',
    full: 'Install with Glasshouse', fullText: 'The quick menu and the full panel, the Glasshouse Home design, black screens with a logo when you change inputs, and no more input banner from LG.', needs: 'Glasshouse is not installed on this TV. Choose the option without it.',
    alone: 'Install without Glasshouse', aloneText: 'The quick menu and the full panel, black screens with a logo when you change inputs, and no more input banner from LG.\n\nGlasshouse is not needed. If you have it, it is not changed.',
    safe: '\n\nYour TV\'s settings stay as they are, and nothing of LG\'s is deleted. Afterwards, press the Settings button of your remote.', done: 'Done. Press the Settings button of your remote.',
    update: 'Update', updateText: 'Installs the version that came with this app. Your logos and the menu\'s settings stay.',
    logos: 'Your logos', logosText: 'Change the name and the logo of each input from your phone or computer. Press OK to open the page.', scan: 'Point your phone\'s camera at the code, or open this address on the same network. The page works while this screen is open.',
    remove: 'Remove', removeText: 'Brings LG\'s menu back and undoes everything else. Do this before you uninstall this app.', sure: 'Press OK again to remove', removed: 'Removed. LG\'s menu is back.',
    report: 'Report a problem', reportText: 'Shows a code for your phone with what we need to fix it: the TV\'s model, the versions and the log of the last installation.', send: 'Point your phone\'s camera at the code. It opens a filled-in report on GitHub, and you check it before you send it. No GitHub? Send a photo of this screen.',
    install: 'Install', olderText: 'The quick menu and the full panel. LG\'s menu stays on the TV, but the Settings button of your remote opens this one instead.',
    button: 'Settings button', buttonText: 'In Glasshouse, the Settings button has another job. Press OK, and it opens this menu again.\n\nYou can change that in Glasshouse at any time.',
    unfit: 'Not possible on this TV', unfitText: 'This app does not know the quick menu of this TV, so it cannot replace it. It needs webOS 4 or newer. Nothing was changed.\n\nPress OK to tell us which TV it is.'
  },
  // The page for the logos, on a phone or computer
  logoPage: {
    title: 'Input logos', intro: 'Choose the name and the logo of each input. To use a picture of your own:',
    save: 'Save to the TV', name: 'Name', logo: 'Logo', size: 'Size', own: 'Upload picture', show: 'Show in the menu', plain: 'No logo', saving: 'Saving…', saved: 'Saved. The menu has the new logos now.',
    bad: 'That picture could not be opened.', fail: 'Not saved: ', gone: 'The TV did not answer. Is it on?', password: 'Open Glasshouse first and sign in with your password, then come back here.', code: 'Open the address exactly as the TV shows it, with the number at the end.',
    tips: [['Format', 'SVG, or PNG with a transparent background. JPG and WebP work, but their background shows as a box.'], ['Size', 'At least 400 × 120 pixels. SVG is sharp at any size. Larger pictures are reduced here, so there is no file limit.'], ['Shape', 'Square, up to 3 times as wide as it is high. Very wide logos get small in the gaming view.'], ['Colors', 'The menu is black: use the white or colored version of a logo, not the black one.'], ['Borders', 'Empty space around it is cut off by itself. Fine-tune the rest with Size.'], ['Black screen', 'When you change inputs, your own pictures show a black screen without a logo.']]
  }
};
