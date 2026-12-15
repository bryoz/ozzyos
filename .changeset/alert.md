---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Alert: a message in the page about the page or a task, in four tones (info, success, warning, error) with fixed status icons. A raised card with a decorative status accent; optional title (a heading with `headingLevel`), one action and a dismiss button. Silent by default; `announce` gives `role="status"`, or `role="alert"` for an error. On dismiss, focus moves to the next focusable element. New `alert` component tokens (aliases only) with contrast checks; `.oz-alert` in `@ozzyos/css`; `<Alert>` in `@ozzyos/react`. The `close` message now also names Alert's dismiss button.
