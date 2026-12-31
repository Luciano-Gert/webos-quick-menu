# Making a theme

A theme changes how the menu looks, never where things are. Every theme has the size, the spacing and the order of the original, so all of them work with every setting, language, side of the screen and view.

1. Add an entry to the list in [`../themes.js`](../themes.js). The comment above it explains each field.
2. Add `<id>.css` here. It is loaded after `style.css`, and only while the theme is in use. Start every rule with `.theme-<id>`, or with a `.style-…` or `.color-…` of your theme.
3. Add its name to the files in `languages/`, under `theme` (and `themeStyle`, `themeColor`).
4. Run `node test/themes.mjs`. It compares every combination with the original.

**A theme may set** colors, backgrounds, gradients, the color of borders, round corners and shadows.

**A theme may not:**

- move or resize anything. (Level fills whole rows, named `filled` in the list: its rows are where they are, and only what is in them lies otherwise.) To set rows apart, use a transparent border with `background-clip: padding-box`, as `glass.css` does
- bring a script (those in `live/`, which Liquid Glass and UiUi Glass use, belong to the menu and are loaded only with them), load anything from the internet, or ask the TV for something. The menu runs with the rights of the TV's own settings
- animate, blur or filter. The menu has to open as fast with your theme as without it, also on older TVs

The menu runs at 60 pictures a second, or the most the TV can do, and a theme has to keep that. If one of your styles does not on a real TV, name it in `slow`, and the menu warns about it where it is chosen.

The logos of picture modes are white pictures. Where your writing is dark, set `--mark:invert(1)`.

Older TVs have a browser from 2016 (Chrome 53): no grid, no `inset`, no `:is()`.
