---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Select: one choice from 5 to 15 options. Closed, it's a field with the same props, states and `field/*` tokens as TextField. Open, it shows our list (React Aria Select) on mouse and keyboard devices and the phone's own picker (a real `<select>`) on touch devices; `presentation` forces either. Options are plain text; `SelectSection` groups them.

New tokens, shared with Dialog, Menu and ComboBox later: `shadow/overlay` (the first shadow token, per brand and mode), `overlay/*` (surface, border, radius, shadow, padding) and `option/*` (min height, padding, radius, hovered surface, check). The contrast check validates shadow tokens and checks option text and the check on the list. The Figma export writes shadows as effect styles whose colours are Light and Dark variables, and lets component tokens alias other component tokens.
