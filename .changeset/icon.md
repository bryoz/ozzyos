---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Icon: a stroke drawing that takes the text colour around it.

- React: `<Icon icon={IconCheck}>`, with `size` (`sm` | `md` | `lg`), `animation` (`spin` | `draw` | `rotate` | `pulse`) and `label` (only for an icon that stands alone). 19 icons as named exports; unused ones are tree-shaken.
- CSS: `.oz-icon` classes and a sprite, `@ozzyos/css/icons.svg`, for sites without React.
- Tokens: `icon/size/*`, `icon/stroke-width`, and CSS-only durations and easing.
- Reduced motion: icons are still, except the loader, which pulses slowly. `reset.css` leaves `.oz-icon--spin` out of its global rule for this.
- The first set is placeholder artwork, to be replaced by the sourced set with no API change.
- Select's chevron and option tick, and Dialog's close button, now use Icon. Markup from before (16-unit SVGs without `.oz-icon`) still renders as it did.
