# webOS Quick Menu

A fast, pure black replacement for the quick menu and the settings of rooted LG TVs. It opens with the **Settings button** of your remote, exactly where LG's menu used to.

![The quick menu on an Apple TV, and the gaming view on a PlayStation 5 and a Switch 2](docs/quick-menu.png)

## Why

- **LG's quick menu is slow.** This one stays loaded. On an LG C5 it is on screen about 0.1 seconds after the TV passes on your button press, and usually about 0.2 seconds in a 4K 120 Hz game, sometimes 0.3. After a while without opening it, or right after changing inputs, it can take a little longer.
- **Everything on one page.** Inputs, brightness, picture mode, sound and sleep timer: change them right there, without going through submenus.
- **You see everything.** Resolution, refresh rate, HDR format, Dolby, VRR and low latency are always at the bottom of the menu.
- **Better design.** One consistent look, made to be read from the couch.
- **Black, made for OLED.** The background is real black: those pixels are off.

### I already have Glasshouse. Why would I need this?

[Glasshouse](https://github.com/rorygallagher2024/glasshouse) is great, and this is made to live next to it. But its page is something you open on your phone or computer. This menu is for the moment you are on the couch, in a film or a game, with the remote in your hand: one button, change it, gone, and the picture never leaves the screen.

## What it does

- **Quick menu:** inputs with their logos, OLED brightness, picture mode, sound, screen off, sleep timer. Hold OK on any setting of the full panel to pin it here (up to three).
- **Gaming view:** appears by itself when the TV is in a game mode. Real FPS and Hz with VRR, tone mapping, dark areas, brightness, game genre, input delay, FPS counter.
- **Full panel:** picture, sound, network, gaming, tone and color, motion, calibration, TV and info.

![The full panel: picture, gaming and calibration](docs/full-panel.png)

- **Remembers each input** and opens with the right view at once.
- English and Brazilian Portuguese. LG's own settings are still one click away, under Info.

## Also in the bundle, all optional

- A design for Glasshouse Home: brand logos on the inputs, cleaner tiles, signal info in two lines, and a Settings tile that opens this menu.
- A black screen with the device's logo when you change inputs, instead of LG's grey one.
- LG's input banner ("HDMI 1") hidden when you change inputs. After a full restart, the input the TV starts on can still show it until about 30 seconds after you first leave that input.

## Install

You need a rooted TV with [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel) and SSH. On the TV, as root:

```sh
cd /tmp && curl -L https://github.com/Luciano-Gert/webos-quick-menu/archive/refs/heads/main.tar.gz | tar xz
cd webos-quick-menu-main && sh install.sh
```

That installs the menu. For the extras, name them, or take everything:

```sh
sh install.sh menu splash      # only these
sh install.sh all              # menu, home, splash and banner
```

| Part | What it is | Needs |
|---|---|---|
| `menu` | the quick menu and the full panel | |
| `home` | the Glasshouse Home design | Glasshouse |
| `splash` | black screen with a logo when changing inputs | |
| `banner` | hides LG's input banner | the same version of LG's file as the tested TV, otherwise it is skipped |

Your TV's settings are read, never reset, and devices are recognised by the name the TV gives them. To update, run it again: your logos and the menu's settings stay. `sh /var/lib/webos-quick-menu/install.sh status` shows how it is doing, and `remove` instead of `status` takes everything out.

## Will it work on my TV?

| | |
|---|---|
| **Tested** | LG C5 (OLED), webOS 11.2, rooted, with Homebrew Channel and Glasshouse 0.190 |
| **Not tested** | everything else |

That Glasshouse runs on your TV does **not** mean this will: it replaces one of LG's own apps and reads settings that differ between models and webOS versions. If you try it, please open a *TV report* issue, also when everything works. Rooting is required.

## Is it safe?

None of LG's files are changed. Everything is laid over LG's files while the TV runs, and `install.sh remove` brings LG's menu back. Glasshouse's files do get a few marked lines, which `remove` takes out again; after a Glasshouse update they are put back by themselves. If something does not fit your TV when it starts, LG's menu is restored by itself. It is still a rooted TV and you do this at your own risk.

## Recommended setup

- **Hide the input banner.** LG's banner appears right where the menu opens.
- **Quick Start+ on**, so the menu is still loaded when you turn the TV on.
- **Bright room or dark room:** *This menu > Menu brightness* sets how bright the white of the menu is.
- **HGIG tone mapping** for consoles, after running the console's own HDR setup.

## Your own logos

With Glasshouse installed, open its address on your phone or computer with `/quick-menu` at the end, for example `http://192.168.1.50:8080/quick-menu`. Pick a logo or upload one, set the name and the size, and save. The menu changes right away, and the home gets the new logo after a few seconds (its names are the ones set in Glasshouse).

![The page to change names and logos](docs/logo-page.png)

- **Format:** SVG, or PNG with a transparent background. JPG and WebP work, but their background shows as a box.
- **Size:** at least 400 × 120 pixels. SVG is sharp at any size. Larger pictures are reduced in your browser.
- **Shape:** square, up to 3 times as wide as it is high.
- **Colors:** the menu is black, so use the white or colored version of a logo.
- Empty borders are cut off by themselves.

The page uses Glasshouse's password if you have set one. Without Glasshouse, edit `app/config.js` before installing. When changing inputs, your own pictures show a black screen without a logo.

## Notes

This is an independent, unofficial project, not affiliated with LG or with any of the brands shown. All logos and names belong to their owners and are only used to tell your devices apart. The Dolby and ISF logos are not included: the installer draws them from the font on your own TV. Fonts: Outfit and Manrope, SIL Open Font License 1.1. Code: MIT.
