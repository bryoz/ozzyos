---
'@ozzyos/tokens': minor
'@ozzyos/css': patch
---

**Decoration colour.** New `brand.decoration` token for decorative marks in the brand colour: quote bars, progress bars, rules. Never text. The build checks it at 3:1 against the page and cards. It matches `brand.primary` in Ozzy and Example client, so nothing changes there; OZARIN sets it to its orange. Prose blockquotes use it (with a logical `border-inline-start`), and inside a Spotlight section it switches to the spotlight text colour.
