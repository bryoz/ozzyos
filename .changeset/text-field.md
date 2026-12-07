---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
"@ozzyos/react": minor
---

TextField, and UI element states across components.

- New `TextField` (React) and `.oz-field` (CSS): label and description above the input, value state message below it. Control states `enabled`, `disabled`, `readOnly`, `displayOnly`; value states `neutral` and `error` (Warning, Success and Information come later). Fields that aren't `isRequired` show "(optional)".
- New component tokens `--oz-field-*` (`field.{part}.{state}`), each an alias of a semantic token, with contrast checks on page and card surfaces.
- `Button` takes `controlState="disabled"`. **Deprecated:** `isDisabled` still works and will be removed in the next minor release.
- Colour fix found by the new checks: example-client dark `fg.error` is now red 90 (red 80 was 3.87:1 on the page background).
