---
"@ozzyos/react": minor
"@ozzyos/css": minor
---

Component sets: specialist components now live in sets beside the core components, each with its own entry point and stylesheet. The first is **Blog**: `@ozzyos/react/blog` and `@ozzyos/css/blog`.

### Deprecated

- `PostPreview` from `@ozzyos/react` and `@ozzyos/react/post-preview`. Use `PostPreview` from `@ozzyos/react/blog`, and add `import '@ozzyos/css/blog'`. It works unchanged and warns once in development. Removed in 0.24.0, when its styles also leave the core stylesheet.
