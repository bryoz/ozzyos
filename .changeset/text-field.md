---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
"@ozzyos/react": minor
---

TextField, and UI element states across components.

- New `TextField` (React) and `.oz-field` (CSS): label and description above the input, value state message below it. Control states `enabled`, `disabled`, `readOnly`, `displayOnly`; value states `neutral`, `error`, `success`, `information`. Fields that aren't `isRequired` show "(optional)".
- New component tokens `--oz-field-*` (`field.{part}.{state}`), each an alias of a semantic token, with contrast checks on page and card surfaces.
- `Button` takes `controlState="disabled"`. **Deprecated:** `isDisabled` still works and will be removed in the next minor release.
- Colour fixes found by the new checks: ozzy light `fg.success` is now green 40 (green 50 was 4.36:1 on the page background); example-client dark `fg.error` and `fg.success` are now step 90 (3.87:1 and 4.20:1 before).
