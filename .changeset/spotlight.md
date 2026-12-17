---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
---

**Spotlight section.** Add `.oz-surface-spotlight` to a block of featured content (a hero, a date block, cover art). It fills with `--oz-brand-spotlight`; text, links, edges and focus inside switch to `--oz-brand-on-spotlight`, and the primary button inverts. Hover swaps between the two spotlight colours.

- New brand setting `brand.spotlight-text`: `any` (4.5:1, the built-in brands) or `large` (3:1, large text only). The contrast gate checks the spotlight pair against it. For `large` brands the build steps every smaller text style up to 19px bold inside spotlight sections, gives every button there the large size, and reports the pair's APCA score.
- New component tokens `spotlight.action.surface`, `spotlight.action.text`, `spotlight.border` and `spotlight.focus`, checked at 3:1 on the fill.
- New `button.size.{sm,md,lg}` tokens (`min-height`, `padding-block`, `padding-inline`); Button reads its sizes from them, with no visual change.
- `brand.spotlight` is now for featured content, no longer "one per view".
