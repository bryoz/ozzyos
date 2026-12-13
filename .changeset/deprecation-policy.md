---
"@ozzyos/react": minor
---

**Removed:** `Button` `isDisabled`, deprecated in 0.6.0. Use `controlState="disabled"`.

**Deprecated:** `Button` `href` is now removed in 0.15.0 (use `<Link href variant="button">`), and warns once in development.

A deprecation policy: a deprecated prop names its replacement and the version that removes it, warns once in development, and is removed at least two minor releases later. A test enforces it. Each component's own code is also checked against a 10 kB gzipped budget in CI.
