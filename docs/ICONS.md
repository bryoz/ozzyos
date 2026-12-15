# Icon requirements

These are the rules each icon must meet before it joins OzzyOS. They're written for whoever sources or draws the set. Code builds React components and a CSS sprite from the SVG files, so an icon that breaks a rule breaks the build or the animations.

## Files

- One SVG per icon, named in kebab case: `chevron-down.svg`, `alert-circle.svg`.
- Put them in `packages/css/icons/`: one source for the CSS sprite and the React `Icon*` exports. Record each icon's source and licence in `packages/css/icons/SOURCES.md`.
- After adding or changing one, run `pnpm build`. The build checks every rule below and fails with the file name. Then list a new icon in `packages/react/AGENTS.md` (a test checks).
- **Licence:** MIT, ISC or our own work. Nothing that needs attribution on the page, and nothing under a non-commercial licence.

## Grid and drawing

- `viewBox="0 0 24 24"`, with the drawing inside 2 px of padding (a 20 × 20 live area).
- **Stroke only:** `fill="none"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, and `stroke-width="1.75"` on every icon.
- **Filled shapes:** only small deliberate dots, such as the dot in "info", with `fill="currentColor"` and no stroke.
- **Reads at 16 px and 20 px.** Check both sizes before adding an icon. Avoid details closer than 2 units apart.
- **Optical balance:** a circle icon uses the full live area, and a square one sits about 1 unit inside it, so the set looks one size.

## Built so it can move

Animation lives in CSS (`.oz-icon--spin`, `--draw`, `--rotate`, `--pulse`), not in the SVG. CSS can only move what it can select, so:

- **One element per part.** Each stroke a person would see as a separate line is its own `<path>`, `<line>`, `<circle>` or `<polyline>`. Don't merge them into one compound path. Example: alert-circle is a `<circle>`, a `<line>` for the bar and a `<circle>` for the dot.
- **In drawing order.** Elements appear in the order they should draw on: the circle before the tick in "success".
- **Each path drawn in one direction from start to end,** with no restarts inside it (`M` commands after the first). The build adds `pathLength="1"`, so a draw-on effect uses `stroke-dasharray: 1` and needs no per-icon numbers.
- **Moving parts are separate.** The loader's arc is one element apart from its track. A chevron is one path, so it can rotate about the icon's centre.
- **Nothing that breaks the build:** no `transform` attributes, `<g>` wrappers, `<style>`, `class`, `id`, `<defs>`, masks, clip paths, gradients or `<use>`. Run the SVG through SVGO with these settings: keep the separate elements, and convert shapes to paths only where it doesn't merge them.

## Animations

| Name | Used on | What it does | Under reduced motion |
|---|---|---|---|
| `spin` | loader | The arc turns, steady and linear | A slow opacity pulse. A stopped spinner looks broken, so this needs an exemption from the global rule in `packages/css/src/reset.css` (rules there are layered `!important`, so the exemption must live in that file) |
| `draw` | check, success | Strokes draw on in element order | Shows the final icon at once |
| `rotate` | chevron-down | Turns 180° for open and closed | Snaps |
| `pulse` | any | Opacity breathes, for "working" or "live" | Stays at full opacity |

Durations and easings come from the `motion.*` tokens (`tokens/core/typography.json`). An icon never animates on its own: the component or app chooses when.

## First set (19)

| Icon | Replaces or used by |
|---|---|
| check | Select option check, Switch thumb, Checkbox tick (now inline SVGs) |
| minus | Checkbox indeterminate dash |
| close | Dialog close button; Alert dismiss |
| chevron-down | Select trigger; Disclosure (week 3) |
| chevron-up, chevron-left, chevron-right | Disclosure, pagination, Menu submenus |
| alert-circle | Field error message; Alert and Badge error |
| info | Alert and Badge info |
| check-circle | Alert and Badge success |
| alert-triangle | Alert and Badge warning |
| external-link | Link that opens a new tab |
| arrow-right | Call-to-action links |
| plus | Add actions |
| search | Search fields |
| menu | Navigation on small screens |
| more-horizontal | Menu trigger (week 3) |
| copy | Copy-to-clipboard actions |
| loader | Button pending state; loading regions |

The radio dot stays in CSS (`choice.css`): it's a shape, not an icon.

The existing inline icons use a 16-unit grid with different stroke widths. The new set replaces them, so there's one style. Expect Chromatic diffs on Checkbox, Switch, Select, Dialog and the fields, and review each one.

## Checklist for each icon

- [ ] 24 × 24, 2 px padding, stroke 1.75, round caps and joins, `currentColor`
- [ ] One element per visible stroke, in drawing order, no transforms or groups
- [ ] Readable at 16 px and 20 px
- [ ] Licence recorded in `SOURCES.md`
