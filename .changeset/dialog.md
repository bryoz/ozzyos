---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Dialog, AlertDialog and DialogTrigger, built on React Aria Modal and Dialog and always modal. A dialog has a required title, an optional description, a body that scrolls and FormActions in the footer. `variant="drawer"` gives a full-height sheet from the inline-end edge; sizes sm, md and lg. Focus moves to the first field and returns to the trigger. Below 30rem a dialog becomes a bottom sheet and a drawer fills the screen. AlertDialog confirms something that can't be undone: no close button, the backdrop doesn't close it, focus starts on Cancel.

New tokens: `surface/scrim` (per brand and mode), `overlay/backdrop`, `dialog/*` and `drawer/width`. The Figma export leaves motion tokens out, since Figma has no variables for them.
