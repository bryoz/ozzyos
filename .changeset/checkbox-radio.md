---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
"@ozzyos/react": minor
---

Checkbox, CheckboxGroup and RadioGroup.

- `@ozzyos/react`: `CheckboxGroup` and `Checkbox`, `RadioGroup` and `Radio`, on React Aria. A group is laid out like a field: legend and description above, the value state message below, owned by the group. Same UI element state props as `TextField` (`controlState`, `valueState`, `valueStateMessage`, `isRequired`), plus `orientation`. A standalone `Checkbox` (accept terms) takes its own message. Option descriptions are linked with `aria-describedby`, not read as part of the name.
- `@ozzyos/css`: `.oz-choice`, `.oz-choice-group` and `.oz-choice-single`. Works on plain HTML too (a visually hidden `input.oz-choice__input` inside the label).
- `@ozzyos/tokens`: `choice/*` component tokens, shared by Checkbox and Radio (size, gap, border width, radius, selected surface and mark). Everything else reuses `field/*`. Synced to the Figma Component collection.
