# webOS Quick Menu

[![Available on Awesome webOS](https://img.shields.io/badge/Available_on-Awesome_webOS-fc60a8?style=flat-square&logo=awesomelists&logoColor=white)](https://tolgakurtuluss.github.io/awesome-webos/)

A fast replacement for the quick menu and the settings of rooted LG TVs, in pure black or in glass. It opens with the **Settings button** of your remote, exactly where LG's menu used to.

**[Try it in your browser](https://luciano-gert.github.io/webos-quick-menu/)**: the project's page runs the real menu, and shows everything it does.

**All you need is the remote.** You [install it](#install) on the TV itself, through Homebrew Channel, and later versions are one press away in the menu.

> [!IMPORTANT]
> **Keep Quick Start+ on**, so that the menu opens fast from the first press. The menu turns it on once, and tells you. To change it: the gear, *TV*, **Quick Start+**. [Why it matters](#turn-on-quick-start)

**It runs on webOS 26** (the TV shows it as 11.x) **and on older TVs**, down to an LG B9 from 2019 with webOS 4.10. [Will it work on my TV?](#will-it-work-on-my-tv) has the list, and what each version gets. Pictures and times here are from webOS 26, unless they say otherwise.

![The menu on an Apple TV, the full panel, and a change to a PlayStation 5 with its gaming view](docs/tour.gif)

One take on the real TV, at real speed. Only retouched to hide personal details and LG's HDR notice, to lighten the PlayStation's HDR picture, and to put back the logo between the inputs, which the TV's recorder sees as black.

**[Why](#why) · [What it does](#what-it-does) · [Will it work on my TV?](#will-it-work-on-my-tv) · [The Settings button](#the-settings-button) · [Install](#install) · [Quick Start+](#turn-on-quick-start) · [webOS 25 and below](#older-tvs) · [Using it](#using-it) · [Your own logos](#your-own-logos) · [Update or remove](#update-or-remove) · [Report a bug](#report-a-bug) · [Extras](#extras) · [Speed](#speed)**

## Why

- **Fast.** LG's quick menu takes about 1.6 seconds. This one is there in about 0.3, and complete: nothing loads piece by piece. See [Speed](#speed).
- **Everything on one page.** Inputs, brightness, picture mode, sound and sleep timer, without submenus.
- **You see what is playing.** Resolution, refresh rate, HDR format, Dolby, VRR and low latency are at the bottom.
- **Black, made for OLED.** The background is real black: those pixels are off. There are also [themes](#themes).
- **Updates from the menu.** It looks for a new version once a day, tells you when there is one, and installs it in place when you say so. See [Update or remove](#update-or-remove).
- **One job: your TV.** The menu controls the TV and what belongs to it, such as the LED strip behind it. It is not a remote for the rest of your home. What not everyone needs, such as those lights, is off until you turn it on, and nothing is added to the quick menu unless you pin it.

**I already have Glasshouse. Why would I need this?** [Glasshouse](https://github.com/rorygallagher2024/glasshouse) is great, and this is made to live next to it. It has a menu on the TV too, Glasshouse Settings, so it comes down to which one you like more. This one has its own look, with [themes](#themes), [your own logos](#your-own-logos) for each input, and [ambient lighting](#ambient-lighting). You can keep both: this one on the Settings button, and Glasshouse's on another button.

## What it does

| Quick menu | Gaming view | Full panel |
|---|---|---|
| ![Opening the quick menu](docs/menu.gif) | ![Opening the gaming view](docs/gaming.gif) | ![Going through the full panel](docs/panel.gif) |

### Quick menu

Inputs with their logos, OLED brightness, picture mode, sound, screen off and a sleep timer that counts down next to the clock, and you can [move, remove and add](#make-it-yours) all of it. It opens with the right view for each input at once. A dot on an input means that its device is on.

![The quick menu on an Apple TV, and the gaming view on a PlayStation 5 at 119 FPS](docs/quick-menu.png)

### Gaming view

It appears by itself when the TV is in a game mode: real FPS and Hz with VRR, picture mode, tone mapping, dark areas, brightness, game genre, input delay and FPS counter, as far as your TV has them. *Screen off* is on the *TV* page of the full panel, and [can be added](#make-it-yours).

### Full panel

One click away, at the gear: picture, sound, network, gaming, tone and color, motion, calibration, HDMI, TV, the menu itself and info, and [ambient lighting](#ambient-lighting) once you turn it on. Up and down change the page, right or OK goes into it. Most settings have a line below that says what they do. LG's own settings are still there, under *Info > Open LG settings*.

![The full panel: picture, gaming and calibration](docs/full-panel.png)

- **Picture settings belong to the input you are watching.** Its name and format are at the top right. *Calibration > Copy to all inputs* gives the others the same ones.
- **A greyed out setting** does not apply right now, for example tone mapping without HDR.

### Input menu

The Input button can show your inputs in the look of your menu, with your logos and names, along the bottom of the picture.

![The input menu over a picture: Apple TV, PlayStation 5, Nintendo Switch and Mac](docs/input-menu.jpg)

- **Turn it on** at the gear, *This menu*, **Input menu**. It is off unless you do. It needs webOS 26.
- Left and right choose an input, and so does the Input button itself. The TV changes to it a second later, or at once with OK. Back leaves everything as it is.
- It shows the HDMI inputs.
- **If Glasshouse has the Input button,** this menu takes it when you turn this on. The screen goes dark for a moment then. Glasshouse can have it again at any time, on its *Inputs* page.

<details>
<summary>In every theme</summary>

![The input menu in Black, UiUi Glass dark and light, Glass, Liquid Glass and Level](docs/input-menu-themes.jpg)

</details>

### Network, without leaving the picture

LG's network settings cover the whole screen. Here the network is one more page of the menu, beside the picture.

<img src="docs/network.png" width="376" alt="The network page after a search, with example networks">

- See the networks around you with their signal and connect, with the password typed right there. Hidden networks too.
- **Choose the band:** a network with several bands (2.4, 5 or 6 GHz) has a row for each. The TV asks for the password once per band.
- **It leaves your connection alone.** Searching interrupts the Wi-Fi for a moment, which can break up a live channel or Dolby Atmos FlexConnect speakers. So while Wi-Fi is in use, the page shows the network you are on, and searches only when you press **Search for networks**.
- Keep the same IP address, change it, choose the DNS, and let your phone or computer wake the TV.
- The Wi-Fi icon in the quick menu shows the signal, and opens this page.

### Themes

<p align="center"><img src="docs/themes.gif" alt="The menu in Black, UiUi Glass, Glass, Liquid Glass and Level"></p>

- **Black** is the original, and what you get if you change nothing.
- **UiUi Glass** is dark or light glass. What is selected is a clear lens that glides through the menu and bends what is under it. The design follows [UiUi](https://github.com/ktiays/UiUi) by ktiays. Like Liquid Glass it draws the video again, live.
- **Glass** lets the picture through: Clear, Smoke, Fade, Light or Solid, in six colors, as see-through as you like. By [picu555](https://github.com/picu555).
- **Liquid Glass** is made of pieces that bend the picture at their edges. Its Liquid and Frosted styles draw the video again, live, and need much more of the TV. Its Clear style does without that.
- **Level** is solid graphite. A setting with a level is filled up to it over its whole row, and what is selected is white.

<p align="center"><img src="docs/uiui-glass.gif" alt="UiUi Glass, dark and light: a clear lens glides through the menu and bends what is under it"></p>

> **In games,** and with any 4K picture above 60 Hz, UiUi Glass and the Liquid and Frosted styles give way to Black: the game leaves too little of the TV for them. They are back afterwards by themselves. With *Look for each input* you can give the console another look, for example Glass or Level.

Themes, the position of the menu and a look for each input are under *This menu*, see [Menu options](#menu-options). To make a theme of your own, see [Making a theme](app/themes/README.md).

## Will it work on my TV?

Your TV has to be rooted, with [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel).

### TVs it works on

| TV | webOS |
|---|---|
| **LG G6** (OLED65G6WUA) | 26 (11.2) |
| **LG C6** | 26 |
| **LG B6** | 26 |
| **LG C5** (OLED55C5PSA) | 26 (11.2) |
| **LG C2** (OLED65C21LA) | 26 (11.2) |
| **LG G5** | 25 |
| **LG B2** | 8.3 |
| **LG C1** (OLED55C1PUB, OLED65C11LB) | 6.5, 6.4 |
| **LG NANO79** (55NANO796PC) | 6.5 |
| **LG BX** (OLED55BX6LB) | 5.6 |
| **LG B9** (OLED55B9SLA) | 4.10 |

**Is yours not here?** It may still work, nobody has told us yet. [Send a report](#report-a-bug), also when everything works, and it goes on the list.

### What your TV gets

This depends on the webOS version, not on the year of the TV: the C2 is from 2022 and has webOS 26. The version is in LG's settings, under *Support > TV Information*.

The menu has the settings people change most, not everything LG has. One that your TV does not have is not shown. For the rest, *Info > Open LG settings* opens LG's own menu. **Is one missing that you use?** [Send a report](#report-a-bug): it lists the settings your TV has and this menu does not, so it can be added.

| | webOS 26 (11.x) | webOS 25 and below (10.x and below) |
|---|---|---|
| **How to install** | [with the remote](#with-the-remote) or [with SSH](#with-ssh) | the same |
| **[Settings button](#the-settings-button)** | opens this menu, in the place of LG's | opens this menu, before LG's is asked |
| **Quick menu** | inputs, brightness, picture, sound, screen off, sleep timer | the same |
| **Full panel** | all the pages | all the pages |
| **Your own logos** | yes | yes |
| **[Themes](#themes)** | yes | not tested yet |
| **[Input menu](#input-menu)** | yes | no |
| **Gaming page** | VRR, game genre, input delay, FPS counter and more | game optimization, for each HDMI input |
| **Real FPS and Hz in games,** and resolution, HDR and VRR at the bottom | yes | from webOS 5, with *Signal and FPS* turned on in [This menu](#menu-options) |
| **[Ambient lighting](#ambient-lighting)** | yes, once you turn it on | the same |
| **Opening** | stays loaded, see [Speed](#speed) | loaded again out of sight after each use, ready for the next one |
| **[Extras](#extras):** black screens, no banner | yes | no |

The settings differ between TVs, so a TV that is not on the list can miss some, also if Glasshouse runs on it.

### The Settings button

Only one menu can answer the Settings button. This one comes before LG's. If you also have Glasshouse and gave the button a job there, that job stays until you change it.

**On webOS 26,** LG's menu is an app. This menu lies in its place, so the TV opens it as if it were LG's. The gear on LG's home screen opens it too.

![webOS 26. Without Glasshouse: the TV opens LG's quick settings, and this menu is laid on top of them. With Glasshouse: this menu opens, unless Glasshouse changed what the button opens; the Quick Menu app undoes that](docs/settings-button-26.png)

**On webOS 25 and below,** LG's menu is built into the system. The TV asks its button scripts one after the other, and this menu's comes before LG's. After you close the menu, it is loaded again out of sight, ready for the next press. Holding the button still opens LG's settings.

![webOS 25 and below. Without Glasshouse: this menu takes the press, and LG's is never asked. With Glasshouse: Glasshouse is asked first, and passes the press on when it has no job for the button](docs/settings-button-older.png)

**To take the button back from Glasshouse,** open the **Quick Menu** app on the TV. Its first choice is then **Settings button**: press OK there. Glasshouse can change it again at any time.

### Is it safe?

- **None of LG's files are changed.** On webOS 26 the menu is laid over LG's while the TV runs. On webOS 25 and below it is an app of its own. [Removing it](#update-or-remove) brings LG's menu back.
- **Your TV's settings are read, never reset.** The menu changes only one by itself, and only once: it turns on [Quick Start+](#turn-on-quick-start), and tells you. If something does not fit your TV when it starts, LG's menu comes back by itself (webOS 26).
- **None of Glasshouse's files are changed.** Up to version 1.5.2 there was an option for that, the Glasshouse Home design. If you have it, it stays, but it is no longer updated. A Glasshouse update can change it or take it away: then set the names and pictures of your inputs [in Glasshouse itself](https://rorygallagher2024.github.io/glasshouse/dashboard/inputs/).

It is still a rooted TV and you do this at your own risk.

## Install

Your TV has to be rooted, with Homebrew Channel. Then all you need is the remote, on every webOS version.

### With the remote

On webOS 26 this needs Homebrew Channel 0.8.0 or newer: older versions refuse the app there, with `Denied method call "exec"`, even if their *Root status* is ok. Update it first and restart the TV.

**Do you already have the [Awesome webOS](https://github.com/tolgakurtuluss/awesome-webos) repository in Homebrew Channel?** Quick Menu is in it: open Homebrew Channel, find **Quick Menu** in the list, install it and go on with step 4. That list can be a day behind. **Check for updates** in the menu always finds the newest version.

1. On the TV, open **Homebrew Channel**, go to its settings (the gear) and choose **Add repository**.
2. Type this address: `https://luciano-gert.github.io/webos-quick-menu/tv.json`
3. Go back to the list, open **Quick Menu** and install it. It is at the very top or the very bottom, not in alphabetical order.
4. Open the new **Quick Menu** app and choose **Install**. On webOS 26 you get the menu, the black screens and no input banner, on webOS 25 and below the menu ([more about these TVs](#older-tvs)).
5. Press the Settings button of your remote.
6. The menu turns on [**Quick Start+**](#turn-on-quick-start) and tells you. Leave it on if you want the menu to open fast from the first press.

The app is only the installer, the menu works without it. But keep it: that is where you change your logos.

**The button opens something else?** See [The Settings button](#the-settings-button).

### Turn on Quick Start+

This LG setting decides what happens when you turn the TV off, and with it how fast the menu opens after you turn the TV on again.

| Quick Start+ | When you turn the TV off | When you turn it on again |
|---|---|---|
| **On** | it goes to standby and keeps its apps | the menu is still loaded, and opens at once |
| **Off** | it shuts down completely | the TV starts from nothing, and has to load the menu again. Until that is done, the menu takes longer to open |

**The menu turns it on for you,** once, and a note beside the menu says so. If you turn it off again, it stays off: no update changes it back.

**Where it is:** in this menu, press the gear, then *TV* and **Quick Start+**. It is the same on every webOS version. If the row is not there, your TV does not have it.

In LG's own settings it is under *General > Devices > TV Management* since webOS 6. Before that it is in *General*, on some TVs under *Additional Settings*.

With it on, the TV uses a little more power in standby. After a power cut or a restart, the TV starts from nothing once, also with Quick Start+.

**Still slow with it on?** [Measure this TV](#report-a-bug) and send the log.

### Connect over SSH

SSH lets you type commands on the TV from a computer on the same network. You do not need it for this menu, it is another way to install it.

1. In Homebrew Channel's settings (the gear), turn on the **SSH server**, and restart the TV.
2. Find the TV's IP address, in LG's settings under the network connection.
3. On the computer, open Terminal (Mac, Linux) or PowerShell (Windows) and connect, with your TV's address instead of this one:

   ```sh
   ssh root@192.168.1.50
   ```

   If you never set up a key, the password is `alpine`. Nothing shows while you type it.

You can turn the SSH server off again when you are done. The menu does not need it.

### With SSH

[Connect](#connect-over-ssh), then paste this:

```sh
cd /tmp && curl -L https://github.com/Luciano-Gert/webos-quick-menu/archive/refs/heads/main.tar.gz | tar xz
cd webos-quick-menu-main && sh install.sh all
```

On webOS 25 and below this installs the menu, and the rest of this part is only for webOS 26.

| Instead of `all` | |
|---|---|
| nothing | only the menu |
| `menu splash banner` | only the parts you name |

| Part | What it is | Needs |
|---|---|---|
| `menu` | the quick menu and the full panel | |
| `splash` | black screen with a logo when changing inputs | |
| `banner` | hides LG's input banner | the same version of LG's file as the tested TV, otherwise it is skipped |

<a id="older-tvs"></a>

### Older TVs (webOS 25 and below)

LG's quick menu is part of the system there and not an app, so it cannot be replaced. Here this menu is an app of its own, next to LG's, and [gets the Settings button first](#the-settings-button).

![The quick menu, the picture page and the gaming page on an LG B9 from 2019](docs/older-tvs.png)

| What you see | What to do |
|---|---|
| **The Settings button still opens LG's menu** | open the **Quick Menu** app. If its first choice is **Settings button**, [Glasshouse has it](#the-settings-button): press OK there. If not, restart the TV |
| **"The Settings button needs LG Input Hook"** | this TV does not let the menu have the button by itself, or Home Chooser is installed, which would stop working. Install **LG Input Hook** ([lginputhook](https://github.com/Simon34545/lginputhook)) from Homebrew Channel and open it once. You do not have to set anything in it |
| **"logos from the TV: none"** | this is normal on some TVs. Dolby and ISF are shown as words instead of logos |
| **"Not possible on this TV"** | the installer does not know this TV, and changed nothing. Please [send a report](#report-a-bug) |

**How it works:** LG refuses its settings to an app that is not part of the system. So a small service (`webos5/bridge.js`), started with the TV, passes the menu's calls on: only from the TV itself, and only to the services the menu uses. Its key is in a file of the menu, so it does not protect against a harmful app that is already on your TV. The same service keeps the menu loaded, and a small script in the TV's own list of button scripts (`webos5/key.js`) opens it. Both ways were found by [Glasshouse](https://github.com/rorygallagher2024/glasshouse), thank you!

If you installed LG Input Hook only for this menu, you can take it off after updating.

[theobch](https://github.com/theobch) made this version and tests it on the B9.

## Using it

### The remote

| Button | What it does |
|---|---|
| **Settings** | opens the menu, and closes it from anywhere |
| **Up, down** | move between the rows, and from the last one on to the first. The gear is one press up from the top inputs |
| **Left, right** | change the selected setting. Hold to go through long sliders faster |
| **OK** | turns a switch on or off, or opens the list of all the choices |
| **Hold OK** | in the quick menu: [move, remove and add](#make-it-yours) settings and inputs. In the full panel: adds a setting to the quick menu, or takes it out |
| **Back** | one step back, then closes |

The Magic Remote's pointer works too: click the arrows or any point of a slider, and click outside the menu to close it. Left alone, the menu closes by itself after about two minutes.

### Make it yours

Hold OK on a setting in the quick menu, and everything starts to wobble. Now each setting and input can be moved, removed or added:

- **Move:** press OK to pick one up, the arrows to carry it, and OK to put it down.
- **Remove:** hold OK on it. It disappears, and a plus sign shows where there is room for another one.
- **Add:** press OK on the plus sign and choose from all the settings your TV has.
- **Done:** press Back.

![The quick menu while it is arranged: Sleep timer is picked up, everything has a minus, and a plus sign shows the free place. Next to it, the settings of the Picture page to choose from](docs/arrange.png)

With the Magic Remote, drag them, and click the minus to remove one. The gaming view has its own settings, so what you change there stays there. The inputs are the same in both.

You can also hold OK on a setting in the full panel. A dot next to its name shows that it is now in the quick menu. To take it out, hold OK on it again. When the quick menu is full, remove something first: it has room for eight settings, and for eleven in the gaming view.

**On your phone or computer:** the page for [your own logos](#your-own-logos) has a second tab, *Quick menu*. Drag things where you want them, then save. The menu shows it the next time you open it.

<img src="docs/arrange-phone.png" width="320" alt="The tab Quick menu on a phone: the inputs and settings, each with a minus, and a plus sign below them">

To go back to how it was, choose *Original quick menu* in that tab.

### Ambient lighting

For LED strips behind the TV that run on [WLED](https://kno.wled.ge). Added by [PaRaN01a-hash](https://github.com/PaRaN01a-hash).

<img src="docs/ambient.png" width="376" alt="The ambient lighting page: LED strip, brightness, lighting mode, preset, color and the address of the controller">

It is off unless you want it: turn on **Ambient lighting** in *This menu*, and it gets a page of its own. Type the IP address of your WLED controller there. While it is off, nothing on your network is asked.

| Setting | What it does |
|---|---|
| **LED strip** | turns the strip on or off |
| **LED brightness** | the brightness of the strip. A capture can use one of its own |
| **Lighting mode** | *Live TV*: the strip follows the picture, if something on your TV sends it, such as HyperHDR. *Manual*: it ignores that, for an effect or a color |
| **WLED preset** | the effects and presets saved in WLED |
| **Static color** | one color for the whole strip |
| **Manage HyperHDR** | for HyperHDR on this TV: stops its LED output for *Manual* and when the strip is off, and starts it again for *Live TV* |

The quick menu stays as it is. To have one of these there, hold OK on it, as with [any other setting](#make-it-yours). LED brightness then sits right below OLED brightness.

### Menu options

The full panel has a page for the menu itself, *This menu*:

<img src="docs/menu-options.png" width="376" alt="The menu's own page">

| Option | What it does |
|---|---|
| **Menu brightness** | how bright the white of the menu is, from 30 to 100. For dark rooms: the picture is not touched |
| **Shrink while adjusting** | leaves only the row you are changing on the screen |
| **TV info in the quick menu** | the webOS version, root status and IP address in one line below the signal. Off unless you turn it on |
| **Signal and FPS** | only on webOS 5 to 25: resolution, HDR and VRR below the settings, and the real FPS in the gaming view. Off unless you turn it on. webOS 26 always has them |
| **FPS and Hz in games** | the large numbers in the gaming view, shown with VRR. On unless you turn it off: the Hz then stand next to the resolution. On webOS 5 to 25 it appears with *Signal and FPS* turned on |
| **Brightness step** | how far each press moves OLED brightness: 1, 2, 5 or 10 |
| **Language** | the TV's own by default, or English, Czech, German, Greek, Spanish, French, Italian, Dutch, Polish, Brazilian Portuguese, Russian or Turkish |
| **Ambient lighting** | a page for [the LED strip behind the TV](#ambient-lighting). Off unless you turn it on |
| **Pointer in this menu** | turned off, the Magic Remote's pointer stays out of sight while the menu is open, and only the buttons move the selection. On webOS 25 and older it goes away as soon as you press the Settings button |
| **Input menu** | [your inputs in this look](#input-menu) for the Input button. Off unless you turn it on. webOS 26 |
| **Arrange the quick menu** | [move, remove and add](#make-it-yours) settings and inputs |
| **Start on** | what is already selected when the menu opens: the input that is on, or your first setting |
| **Look for new versions** | once a day, and tells you when there is one. Nothing is installed by itself |
| **Look for each input** | *Same for all*, *Match my input* (Glass takes the color of the device that is on), or *I choose*: a look of its own for any input, the home screen and apps |
| **Theme** and what belongs to it | style, color, transparency, blur and bending, where the [theme](#themes) has them |
| **Menu position** | left or right |
| **Against the edge** | the menu touches the edge of the screen |

### Recommended setup

On webOS 26, leave the input banner hidden, because LG's banner appears right where the menu opens. On every TV, [turn on **Quick Start+**](#turn-on-quick-start).

## Your own logos

Your devices are recognised by the name you gave them in Glasshouse, or else by the one the TV gives them. Some are only recognised while they are turned on, and a computer often not at all. You can choose the logo and name of each one yourself, on a page you open on your phone or computer:

| | How to open the page |
|---|---|
| **With the remote** | open the **Quick Menu** app on the TV, choose **Your logos** and point your phone's camera at the code |
| **With SSH** | run `sh /var/lib/webos-quick-menu/install.sh page`. It prints the address |

Pick a logo or upload one, set the name and the size, and save. The menu shows it the next time you open it. The page also says which pictures work best. A new name is given to the TV as well, so LG's home screen shows it too. Remove the name, and the TV has its own back.

The page only runs while you need it, and only opens with the number in its address.

![The page to change names and logos](docs/logo-page.png)

## Update or remove

An update keeps your logos and all of the menu's settings, and a new option is off until you turn it on, except for the look for new versions below. A red dot shows you where it is, until you have been there.

Once a day, after you open the menu, it looks whether there is a new version, and a note beside the menu tells you once. Nothing is installed by itself. For this it reads one small file of this project on GitHub, and sends nothing about you or your TV. To turn it off: the gear, *This menu*, **Look for new versions**.

<img src="docs/updates.png" width="376" alt="The Info page with Check for updates">

| | With the remote | With SSH |
|---|---|---|
| **Update** | in the menu: the gear, *Info*, **Check for updates**. From a version without it: install the **Quick Menu** app again, open it and choose **Update** | run the same install command again |
| **Remove** | open the **Quick Menu** app and choose **Remove**. Install it again first if you took it off | `sh /var/lib/webos-quick-menu/install.sh remove` |
| **See how it is doing** | open the **Quick Menu** app | `sh /var/lib/webos-quick-menu/install.sh status` |

Uninstalling the Quick Menu app alone does not remove the menu. If the TV is turned off or loses power during an update, nothing is lost: on webOS 26 it goes back to the version before, and on webOS 25 and below it finishes the update after the next start.

## Report a bug

Reports go to this project's [Issues](https://github.com/Luciano-Gert/webos-quick-menu/issues), for which you need a GitHub account. A report has the TV's model, the versions, the names of the settings this menu does not have yet and the log of the last installation, and no addresses, serial numbers or network names.

- **With the remote:** open the **Quick Menu** app on the TV, choose **Report a problem** and point your phone's camera at the code. GitHub opens with the report filled in. Add what went wrong and send it: nothing is sent before that.
- **Slow, or something is missing:** if it is slow, first [turn on Quick Start+](#turn-on-quick-start). Then, in the menu, press the gear, then *Info* and **Measure this TV**. It takes about ten seconds and shows a code: your phone opens the log, and you can save it and attach it to your issue. It has the processor, memory, storage, processes, installed apps, whether Quick Start+ is on, what the TV says about the picture mode, how long the last ten openings took, and what went wrong in the menu. It has no addresses, serial numbers or network names, and nothing is sent by itself. *Opening time*, on the same page, is the time from the button to the first picture.
- **With SSH, on any TV:** `sh /var/lib/webos-quick-menu/install.sh report` prints the report. If the installation failed, run `sh install.sh report` in the unpacked project. [Open an issue](https://github.com/Luciano-Gert/webos-quick-menu/issues/new/choose) and paste it.
- **The app does not install or open:** [open an issue](https://github.com/Luciano-Gert/webos-quick-menu/issues/new/choose) by hand, with a photo of the message.

## Extras

These come with the menu on webOS 26, and all of them are optional.

- **Black screens between inputs**, with the device's logo, instead of LG's grey one. With a picture of your own as the logo, the screen stays black.
- **No input banner.** LG's "HDMI 1" banner is hidden when you change inputs. After a full restart, the input the TV starts on can still show it until about 30 seconds after you first leave that input.

## Speed

### Compared with LG's menu

From the press of the button until everything is on the screen, on an LG C5 with an Apple TV in 4K 60 Hz. "Typical" is the middle one of all openings:

| | This menu | LG's menu |
|---|---|---|
| **Quick menu, typical** | **0.31 s** | 1.64 s |
| Fastest and slowest | 0.27 to 0.37 s | 1.58 to 1.74 s |
| Openings measured | 26 | 18 |
| **From there to the full settings, typical** | **0.05 s** | 1.71 s |
| Fastest and slowest | 0.05 to 0.12 s | 0.61 to 1.80 s |
| Openings measured | 20 | 11 |

### By theme

Opening is the menu's own part: from the moment the TV passes on your button press until the menu stands complete, typical. Smoothness is how many pictures a second the menu shows while you move through it; 60 is all there is.

| | Opening, Apple TV<br>4K 60 Hz | Opening, PS5 game<br>4K 120 Hz, HDR, VRR | Smoothness<br>Apple TV | Smoothness<br>PS5 game |
|---|---|---|---|---|
| **Black** | 131 ms | 191 ms | 60 | 60 |
| **UiUi Glass**, Dark | 139 ms | as Black | 60 | as Black |
| **UiUi Glass**, Light | 141 ms | as Black | 60 | as Black |
| **Glass**, Clear | 127 ms | 215 ms | 60 | 60 |
| **Glass**, Fade | 136 ms | 258 ms | 60 | 60 |
| **Glass**, Smoke, Light, Solid | 133 to 136 ms | | 60 | |
| **Liquid Glass**, Clear | 132 ms | 281 ms | 60 | 60 |
| **Liquid Glass**, Frosted | 140 ms | as Black | 60 | as Black |
| **Liquid Glass**, Liquid | 138 ms | as Black | 60 | as Black |
| **Level** | 136 ms | | 60 | |

UiUi Glass, Liquid and Frosted [give way to Black](#themes) over such a game. With the Apple TV, the TV's processor is at about 45 to 55% while one of them is open. With every other theme it is at 5 to 12%. Closed, the menu asks the TV for nothing, whatever the theme.

### Size

| On the TV | This menu | LG's quick settings |
|---|---|---|
| App | **0.9 MB**, 52 files | 32.2 MB, 443 files |

LG's number is without the separate apps it opens for the full settings and the network. The whole project, with the black screens and the tools, takes 4 MB.

<details>
<summary>How it was measured, and every opening</summary>

The comparison with LG was made with `tools/speed.js`, the same way for both, on the version in Black: it presses the button and photographs the screen about 50 times a second until the menu is complete. Milliseconds until complete, each line one round, in the order they were measured:

| | This menu | LG's menu |
|---|---|---|
| Quick menu | 363, 319, 283, 303, 287, 327, 340, 364, 296, 309<br>307, 313, 319, 306, 302, 327, 373, 282<br>310, 302, 288, 316, 273, 291, 299, 311 | 1641, 1579, 1697, 1602, 1695, 1722, 1636, 1632, 1740, 1617<br>1613, 1607, 1642, 1603, 1634, 1641, 1635, 1700 |
| Full settings | 115, 75, 50, 50, 51, 51, 56<br>76, 82, 50, 47, 51, 53, 50<br>84, 83, 49, 54, 54, 62 | 783, 1705, 1793, 1798, 1716, 1741, 1702<br>697, 611, 624, 1790 |

The first opening after restarting the TV was measured once, only for this menu, and is not counted above: 367 ms. After a longer time closed, the first opening also takes a little longer.

The themes were timed by the menu itself: with the Apple TV on 1.8.0, ten openings of each, and with the PS5 on 1.3.0.

To measure your own TV with webOS 26, close everything on the screen and run this as root, from the unpacked project. Not during a game: the frame rate in the menu keeps changing, and would count as still loading.

```sh
node tools/speed.js 10          # the quick menu, 10 times
node tools/speed.js 10 up ok    # this menu's full panel
sh /var/lib/webos-quick-menu/quick-menu.sh off    # LG's menu is back
node tools/speed.js 10          # LG's quick menu
node tools/speed.js 10 ok       # LG's full settings
sh /var/lib/webos-quick-menu/quick-menu.sh on     # this menu again
```

</details>

## Thanks

- [picu555](https://github.com/picu555): the Glass theme
- [ktiays](https://github.com/ktiays): [UiUi](https://github.com/ktiays/UiUi), the design UiUi Glass follows
- [theobch](https://github.com/theobch): the version for webOS 25 and below, tested on the B9
- [PaRaN01a-hash](https://github.com/PaRaN01a-hash): ambient lighting with WLED
- [ArdaDaMarda](https://github.com/ArdaDaMarda): the gear on LG's home screen, and the cause of the interrupted Wi-Fi
- [byertsy](https://github.com/byertsy): the guide of Glasshouse IPTV
- [rorygallagher2024](https://github.com/rorygallagher2024): [Glasshouse](https://github.com/rorygallagher2024/glasshouse), and the way to the Settings button on older TVs

And everybody who sent a report from their TV.

## Notes

This is an independent, unofficial project, not affiliated with LG or with any of the brands shown. All logos and names belong to their owners and are only used to tell your devices apart. The Dolby and ISF logos are not included: the installer draws them from the font on your own TV. Fonts: Outfit and Manrope, SIL Open Font License 1.1. Code: MIT.
