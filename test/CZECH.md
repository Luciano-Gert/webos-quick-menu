# Updating Czech (Čeština)

Open [English](../app/languages/en.js) and [Czech](../app/languages/cs.js) side by side. Review the English diff in **Files changed**. A change to a warning or a device requirement can matter even when the key stays the same.

## Follow one setting through the menu

For `crosshair`, the full panel, help line and list of choices all need text.

| Where | English | Czech |
|---|---|---|
| `names.crosshair` | Crosshair | Zaměřovač |
| `help.crosshair` | A mark in the middle of the screen, for shooters. | Značka uprostřed obrazovky pro střílečky. |
| `by.crosshair.redCross` | Red cross | Červený křížek |
| `by.crosshair.redDot` | Red dot | Červená tečka |

Use the full name if it fits beside the value in the quick menu. Otherwise add a Czech `short` entry, e.g. **Doladění stínů** → **Jas stínů**. An omitted short name uses the full Czech name.

Use `values` for shared choices. Use `by` when the setting changes the meaning or the grammatical gender. For “low”, use **Nízký** for *jas*, **Nízká** for *rychlost* and **Nízké** for *stmívání*. Check every choice, including the ones hidden on your TV.

## Wording

| English | Czech | Where it matters |
|---|---|---|
| Quick menu / input | Rychlé menu / Vstup | Use the same words on the logo page. |
| Picture mode / sound mode | Režim obrazu / Režim zvuku | Cinema Home is **Kino doma**. |
| OLED brightness / peak brightness | Jas OLED / Maximální jas | The separate `brightness` control is **Úroveň černé**. |
| Pixel cleaning / standby light | Čištění pixelů / Kontrolka pohotovosti | Match the labels on Czech LG TVs. |
| On / off / auto | Zapnuto / Vypnuto / Automaticky | Use for states. For actions use **Zapnout** or **Vypnout**. |
| Save / cancel / remove | Uložit / Zrušit / Odebrat | Use the infinitive on buttons. |

- Keep labels in sentence case. For instructions use polite plural verbs, e.g. **Stiskněte OK**. Describe the effect in one short sentence. Keep warnings, conditions, numbers and units.
- Keep identifiers, brand names, diacritics and placeholders such as `{n}`, `{info}` and `{updates}`. Preserve intentional spaces, line breaks and the order of the title/text pairs in `logoPage.tips`.
- HDMI and Dolby Vision PC use their English names. Their help still needs translation. For a new shared choice, check the exact display text in `shared.cs` in [languages.mjs](languages.mjs). Only add it there if Czech should keep that spelling.

## Prompt for a translation assistant

> Review the English changes in this patch against app/languages/cs.js and test/CZECH.md. Update only the affected Czech strings, including changed meanings under existing keys, help, every choice and any necessary short labels. Keep JavaScript keys, placeholders and formatting intact. Match the glossary and existing Czech LG terminology. Preserve warnings and hardware requirements. Flag uncertain terms for a Czech speaker. Return a minimal diff and list any checks you could not run.

## Check the result

Open `app/index.html` in a browser. Choose **This menu → Language → Čeština**, visit the changed page and try the longest choice. Hold OK to pin a setting and check it again. The demo uses a simulated TV.

The pull request's **Tests** workflow runs these checks. To run them locally after [test setup](README.md), use the following commands from the project root.

```sh
node test/languages.mjs
node test/browser.mjs cs
node test/views.mjs cs
```

The first checks keys, value coverage, placeholders and fonts. The others measure the full panel, help lines and pinned rows. For changes to the installer or logo page, also run `node test/app.mjs` or `node test/form.mjs`. Ask a Czech speaker to review ambiguous text. The tests cannot tell whether a sentence still means the same thing.
