---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Form, FormSection and FormActions: a thin wrapper on React Aria Form that keeps no values, so it works with your own state or React Hook Form. `controlState` on the Form applies to every field (switch a form between edit and view; a field can be more restrictive, never less). `errors` takes messages by field name. On a failed submit, focus moves to the optional error summary or the first field in error. `FormSection` is a fieldset with a legend; `FormActions` puts the primary button first and stacks the buttons on narrow screens. Every field now sets `data-field-name`.

New `form/*` tokens (spacing, maximum width and the error summary), all aliases of existing tokens. The Figma export adds `size/container/*` to Base so `form/max-width` can alias it, and the contrast check covers the summary border.
