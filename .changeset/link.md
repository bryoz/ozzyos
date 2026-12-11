---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

Add Link, always an `<a>`: `inline` or `standalone` (always underlined, with `link/*` tokens), or `variant="button"` for a link that looks like a Button. Button gets `variant="link"` for an action that looks like a link, still a `<button>`. Button's `href` is deprecated in favour of `<Link variant="button">`. Bare `<a>` and the error summary links now use the `link/*` tokens, so they get a 2px underline on hover and a rounded focus ring.
