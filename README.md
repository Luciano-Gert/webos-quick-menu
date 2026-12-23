# webOS Quick Menu

A fast, pure black replacement for the quick menu and the settings of rooted LG TVs. It opens with the **Settings button** of your remote, exactly where LG's menu used to.

**Works on webOS 26** (the TV shows it as 11.x) and, with [fewer features](#older-tvs), on older TVs. [Will it work on my TV?](#will-it-work-on-my-tv)

![The menu on an Apple TV, the full panel, a change to a PlayStation 5 with its gaming view, and Glasshouse Home](docs/tour.gif)

One take on the real TV, at real speed. It was only retouched to hide personal details and LG's HDR notice on the home, to lighten the PlayStation's HDR picture, and to put back the logo between the inputs, which the TV's recorder sees as black.

**[Why](#why) · [What it does](#what-it-does) · [Using it](#using-it) · [Speed](#speed) · [Extras](#extras) · [Will it work on my TV?](#will-it-work-on-my-tv) · [Install](#install) · [After installing](#after-installing) · [Update or remove](#update-or-remove)**

## Why

- **LG's quick menu is slow.** It takes about 1.6 seconds. This one stays loaded and is there in about 0.3. See [Speed](#speed).
- **It opens complete.** Nothing loads piece by piece, also right after changing inputs.
- **Everything on one page.** Inputs, brightness, picture mode, sound and sleep timer: change them right there, without going through submenus.
- **You see everything.** Resolution, refresh rate, HDR format, Dolby, VRR and low latency are always at the bottom of the menu.
- **Better design.** One consistent look, made to be read from the couch.
- **Black, made for OLED.** The background is real black: those pixels are off.

### I already have Glasshouse. Why would I need this?

[Glasshouse](https://github.com/rorygallagher2024/glasshouse) is great, and this is made to live next to it. But its page is something you open on your phone or computer. This menu is for the moment you are on the couch, in a film or a game, with the remote in your hand: one button, change it, gone, and the picture never leaves the screen.

## What it does

| Quick menu | Gaming view | Full panel |
|---|---|---|
| ![Opening the quick menu](docs/menu.gif) | ![Opening the gaming view](docs/gaming.gif) | ![Going through the full panel](docs/panel.gif) |

### Quick menu

Inputs with their logos, OLED brightness, picture mode, sound, screen off and sleep timer, plus up to three settings [you choose](#add-your-own-settings). It remembers each input and opens with the right view at once. A dot on an input means that its device is on and sending a picture.

![The quick menu on an Apple TV, and the gaming view on a PlayStation 5 and a Switch 2](docs/quick-menu.png)

### Gaming view

It appears by itself when the TV is in a game mode: real FPS and Hz with VRR, tone mapping, dark areas, brightness, game genre, input delay and FPS counter.

### Full panel

One click away, at the gear: picture, sound, network, gaming, tone and color, motion, calibration, TV, the menu itself and info. Most settings have a line below that says what they do. LG's own settings are still there for updates, accounts and channels, under *Info > Open LG settings*.

![The full panel: picture, gaming and calibration](docs/full-panel.png)

- **Picture settings belong to the input you are watching.** Its name and format are at the top right. *Calibration > Copy to all inputs* gives the others the same ones.
- **A greyed out setting** does not apply right now, for example tone mapping without HDR.

### Network, without leaving the picture

LG's network settings are a separate app: it covers the whole screen, and what you were watching is gone. Here the network is one more page of the menu, beside the picture.

<img src="docs/network.png" width="364" alt="The network page, with example networks">

- Turn Wi-Fi on and off, see the networks around you with their signal, and connect, with the password typed right there. Hidden networks too.
- Keep the same IP address, change the address, choose the DNS, and let your phone or computer wake the TV.
- The Wi-Fi icon at the top of the quick menu shows the signal, and opens this page.

## Using it

### The remote

| Button | What it does |
|---|---|
| **Settings** | opens the menu, and closes it from anywhere |
| **Up, down** | move between the rows, and from the last one on to the first. The gear is one press up from the top inputs |
| **Left, right** | change the selected setting. Hold to go through long sliders faster |
| **OK** | turns a switch on or off, or opens the list of all the choices |
| **Hold OK** | adds a setting to the quick menu, or takes it out |
| **Back** | one step back, then closes |

The Magic Remote's pointer works too: click the arrows or any point of a slider, and click outside the menu to close it. Left alone, the menu closes by itself after about two minutes.

### Add your own settings

Put the settings you change most in the quick menu, one press away:

1. Open the full panel with the gear and go to a setting.
2. Hold OK until a dot shows next to its name. It is now in the quick menu.
3. To take it out, hold OK on it again, in the panel or in the quick menu.

There is room for three. A fourth one takes the place of the oldest.

![Contrast with its dot in the full panel, and in the quick menu below two other added settings](docs/add-settings.png)

### Menu options

The panel has a page for the menu itself. Too much white in a dark room? Turn it down: the text, the icons and the selection border all dim together, and the picture is not touched.

![The menu's own page, with the white at 100 and at 50](docs/menu-options.png)

| Option | What it does |
|---|---|
| **Menu brightness** | how bright the white of the menu is, from 30 to 100 |
| **Shrink while adjusting** | leaves only the row you are changing on the screen, so you can see the picture |
| **Brightness step** | how far each press moves OLED brightness: 1, 2, 5 or 10 |
| **Language** | the TV's own by default, or English, German or Brazilian Portuguese |

## Speed

### Compared with LG's menu

From the press of the button until everything is on the screen, on an LG C5 with an Apple TV in 4K 60 Hz. 75 openings in all, and "typical" is the middle one:

| Quick menu | This menu | LG's menu |
|---|---|---|
| Openings measured | 26 | 18 |
| Something on the screen, typical | 0.19 s | 0.6 s in half of them, 1.6 s in the others |
| **Complete, typical** | **0.31 s** | 1.64 s |
| Complete, fastest | 0.27 s | 1.58 s |
| Complete, slowest | 0.37 s | 1.74 s |

| From the quick menu to the full settings | This menu | LG's menu |
|---|---|---|
| Openings measured | 20 | 11 |
| Something on the screen, typical | 0.05 s | 0.18 s |
| **Complete, typical** | **0.05 s** | 1.71 s |
| Complete, fastest | 0.05 s | 0.61 s |
| Complete, slowest | 0.12 s | 1.80 s |

Both were measured the same way, with `tools/speed.js`: it presses the button and photographs the screen about 50 times a second until the menu is complete. LG's quick menu was also checked with a single photo per opening, 12 times, in case the photos slow it down: not there yet at 1.2 seconds, partly at 1.4 and complete at 1.6.

<details>
<summary>Every opening, in milliseconds until complete</summary>

Each line is one round, in the order they were measured.

| | This menu | LG's menu |
|---|---|---|
| Quick menu | 363, 319, 283, 303, 287, 327, 340, 364, 296, 309<br>307, 313, 319, 306, 302, 327, 373, 282<br>310, 302, 288, 316, 273, 291, 299, 311 | 1641, 1579, 1697, 1602, 1695, 1722, 1636, 1632, 1740, 1617<br>1613, 1607, 1642, 1603, 1634, 1641, 1635, 1700 |
| Full settings | 115, 75, 50, 50, 51, 51, 56<br>76, 82, 50, 47, 51, 53, 50<br>84, 83, 49, 54, 54, 62 | 783, 1705, 1793, 1798, 1716, 1741, 1702<br>697, 611, 624, 1790 |

The first opening after restarting the TV was measured once, only for this menu, and is not counted above: 367 ms.

</details>

To measure your own TV, close everything on the screen and run this as root, from the unpacked project:

```sh
node tools/speed.js 10          # the quick menu, 10 times
node tools/speed.js 10 up ok    # this menu's full panel
sh /var/lib/webos-quick-menu/quick-menu.sh off    # LG's menu is back
node tools/speed.js 10          # LG's quick menu
node tools/speed.js 10 ok       # LG's full settings
sh /var/lib/webos-quick-menu/quick-menu.sh on     # this menu again
```

### By device

This is only the menu's own part: from the moment the TV passes on your button press until the menu starts to show.

| What is playing | Typical | Slowest | Openings measured |
|---|---|---|---|
| Apple TV, 4K 60 Hz | 70 ms | 103 ms | 14 |
| Nintendo Switch 2, 4K 60 Hz, HDR and VRR | 80 ms | 196 ms | 14 |
| PlayStation 5 in a game, 4K 120 Hz, HDR and VRR | 169 ms | 276 ms | 14 |

| Inside the menu | |
|---|---|
| Our own code when opening | under 1 ms |
| Opening the full panel | 24 ms |
| Changing pages in the panel | 14 ms |
| Memory used by the page's code | 9.5 MB |

| Size on the TV | This menu | LG's quick settings |
|---|---|---|
| App | **0.4 MB** | 32.2 MB |
| Files | 26 | 443 |

That is about 80 times smaller. LG's number is its quick settings app on the tested TV, without the separate apps it opens for the full settings and the network. The whole project, with the black screens and the tools, takes 5 MB.

After a longer time closed, the first opening takes a little longer: the TV clears the picture of the menu meanwhile. While closed, the menu asks the TV for nothing.

## Extras

These come with the menu, and all of them are optional.

- **Black screens between inputs**, with the device's logo, instead of LG's grey one.
- **No input banner.** LG's "HDMI 1" banner is hidden when you change inputs. After a full restart, the input the TV starts on can still show it until about 30 seconds after you first leave that input.
- **A cleaner Glasshouse Home**, if you use Glasshouse. All the changes are listed below.

### What changes in Glasshouse Home

![Glasshouse Home with this design](docs/home.png)

| | |
|---|---|
| **Inputs** | the logo and name of each device, the same ones as in the menu, lined up in one column. No more "Connected" line |
| **Selection** | only the border moves. No grey boxes |
| **Preview** | the live picture inside an input fades in once it plays, instead of showing a black box first |
| **Apps** | full names instead of "...", closer to their icons |
| **Settings tile** | new, and it opens this menu's full panel instead of LG's settings |
| **Signal and picture mode** | in two lines, so nothing runs under the weather. The "Last watched" block and the weather credit are hidden |

Glasshouse keeps working as before, and `remove` takes all of this out again. The white app icons in the picture are not part of it: you can upload your own in Glasshouse. Leave Glasshouse's *Last watched* option on, because the signal info needs it.

## Will it work on my TV?

| | |
|---|---|
| **Tested** | LG C5 (OLED), webOS 26 (11.2), rooted, with Homebrew Channel and Glasshouse 0.190 |
| **Tested, reduced** | LG B9 (OLED), webOS 4.10, firmware 05.50.00, rooted, with Homebrew Channel and lginputhook. See [Older TVs](#older-tvs) |
| **Not tested** | other TVs with webOS 26, and the versions in between, which get the same reduced menu |

That Glasshouse runs on your TV does **not** mean this will: it replaces one of LG's own apps and reads settings that differ between models and webOS versions. If you try it, please open a *TV report* issue, also when everything works. Rooting is required.

### Older TVs

On TVs before webOS 26 LG's quick menu is part of the system, not an app, so it cannot be replaced. This menu is added next to it as an app of its own, and the Settings button of the remote opens it.

1. In **Homebrew Channel**, install [lginputhook](https://github.com/webosbrew/lginputhook). It is what gives the Settings button its new job.
2. Install the menu over SSH, as root. The installer app is only for webOS 26.

```sh
cd /tmp && curl -L https://github.com/Luciano-Gert/webos-quick-menu/archive/refs/heads/main.tar.gz | tar xz
cd webos-quick-menu-main && sh install.sh
```

To update, run the same again. `sh /var/lib/webos-quick-menu/install.sh remove` takes the menu out, and `status` instead of `remove` shows how it is doing.

[theobch](https://github.com/theobch) made this version, on an LG B9 from 2019. If you try it on another TV, please send a report, also when everything works: `sh install.sh report`, from the unpacked project.

#### What you get on each

| | webOS 26 | Older TVs |
|---|---|---|
| **Settings button** | opens this menu, in the place of LG's | opens this menu, installed next to LG's |
| **Quick menu** | inputs, brightness, picture, sound, screen off, sleep timer | the same |
| **Full panel** | all the pages | all the pages, with the settings your TV has |
| **Gaming page** | VRR, game genre, input delay, FPS counter and more | game optimization and HDMI Deep Color, for each HDMI input |
| **Real FPS and Hz in games** | yes | no, the TV does not give them |
| **Resolution, HDR and VRR at the bottom** | yes | no |
| **Opening** | stays loaded, see [Speed](#speed) | loads each time, so it takes longer |
| **Your own logos** | yes | no, only the ones that come with the menu |
| **[Extras](#extras):** black screens, no banner, Glasshouse Home | yes | no |
| **Install** | with the remote or SSH | SSH |

LG refuses its settings to an app that is not part of the system. So on older TVs a small service of this project, started at every boot, passes the menu's calls to LG's services: only from the TV itself, and only to the services the menu uses (`webos5/bridge.js`).

### Is it safe?

None of LG's files are changed. Everything is laid over LG's files while the TV runs, and `install.sh remove` brings LG's menu back. With the Glasshouse option, Glasshouse's files get a few marked lines, which `remove` takes out again; after a Glasshouse update they are put back by themselves. If something does not fit your TV when it starts, LG's menu is restored by itself. It is still a rooted TV and you do this at your own risk.

## Install

You need a rooted TV with [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel). There are two ways on webOS 26. For a TV before that, see [Older TVs](#older-tvs).

### With the remote, no SSH

1. On the TV, open **Homebrew Channel**, go to its settings (the gear) and choose **Add repository**.
2. Type this address: `https://luciano-gert.github.io/webos-quick-menu/tv.json`
3. Go back to the list, open **Quick Menu** and install it. It is at the very top or the very bottom, not in alphabetical order.
4. Open the new **Quick Menu** app and choose:
   - **Install without Glasshouse:** the menu, the black screens and no input banner. Glasshouse is not needed, and not touched if you have it.
   - **Install with Glasshouse:** the same, plus the Glasshouse Home design.
5. Press the Settings button of your remote.

The app is only the installer: the menu works without it.

- **With Glasshouse** you can uninstall the app right away, so it takes no place on your home. Your logos are on Glasshouse's page.
- **Without Glasshouse** keep it: that is where you change your logos.

### With SSH

On the TV, as root:

```sh
cd /tmp && curl -L https://github.com/Luciano-Gert/webos-quick-menu/archive/refs/heads/main.tar.gz | tar xz
cd webos-quick-menu-main && sh install.sh all
```

| Instead of `all` | |
|---|---|
| nothing | only the menu |
| `no-glasshouse` | everything except the home; Glasshouse is left alone |
| `menu home splash banner` | only the parts you name |

| Part | What it is | Needs |
|---|---|---|
| `menu` | the quick menu and the full panel | |
| `home` | the Glasshouse Home design | Glasshouse |
| `splash` | black screen with a logo when changing inputs | |
| `banner` | hides LG's input banner | the same version of LG's file as the tested TV, otherwise it is skipped |

## After installing

Your TV's settings are read, never reset, your devices are recognised by the name the TV gives them (some only while they are turned on, and a computer often not at all: choose its logo yourself, see below), and an update keeps your logos and the menu's settings.

### Recommended setup

Only what makes the menu look and feel right. Picture settings are up to you.

- **Leave the input banner hidden.** LG's banner appears right where the menu opens. It is hidden unless you install only the menu.
- **Quick Start+ on**, so the menu is still loaded when you turn the TV on.
- **Set the white to your room**, under *This menu > Menu brightness*.

### Your own logos

- **Without Glasshouse:** open the **Quick Menu** app on the TV, choose **Your logos** and point your phone's camera at the code. With SSH, `sh /var/lib/webos-quick-menu/install.sh page` prints the address. The page only runs while you need it, and only opens with the number the TV shows.
- **With Glasshouse:** open its address on your phone or computer with `/quick-menu` at the end, for example `http://192.168.1.50:8080/quick-menu`. It uses Glasshouse's password if you have set one.

Pick a logo or upload one, set the name and the size, and save. The menu changes right away, and the home gets the new logo after a few seconds (its names are the ones set in Glasshouse).

![The page to change names and logos](docs/logo-page.png)

- **Format:** SVG, or PNG with a transparent background. JPG and WebP work, but their background shows as a box.
- **Size:** at least 400 × 120 pixels. SVG is sharp at any size. Larger pictures are reduced in your browser.
- **Shape:** square, up to 3 times as wide as it is high.
- **Colors:** the menu is black, so use the white or colored version of a logo.
- Empty borders are cut off by themselves.

When changing inputs, your own pictures show a black screen without a logo.

## Report a bug

Reports go to this project's [Issues](https://github.com/Luciano-Gert/webos-quick-menu/issues) on GitHub.

1. Open the **Quick Menu** app on the TV and choose **Report a problem**.
2. Point your phone's camera at the code. GitHub opens with the report already filled in: the TV's model, the versions and the log of the last installation.
3. Write what went wrong, check the text and send it. You need a GitHub account, and nothing is sent before that.

The report has no addresses, serial numbers or network names in it.

- **The app does not install or open:** [open an issue](https://github.com/Luciano-Gert/webos-quick-menu/issues/new/choose) by hand, with a photo of the message.
- **With SSH:** `sh install.sh report` prints the same report, from the unpacked project or from `/var/lib/webos-quick-menu`.

## Update or remove

- **With the remote:** install the **Quick Menu** app again if you took it off, open it, and choose **Update** or **Remove**. Uninstalling the app alone does not remove the menu.
- **With SSH:** to update, run the install command again. `sh /var/lib/webos-quick-menu/install.sh status` shows how it is doing, and `remove` instead of `status` takes everything out.

## Notes

This is an independent, unofficial project, not affiliated with LG or with any of the brands shown. All logos and names belong to their owners and are only used to tell your devices apart. The Dolby and ISF logos are not included: the installer draws them from the font on your own TV. Fonts: Outfit and Manrope, SIL Open Font License 1.1. Code: MIT.
