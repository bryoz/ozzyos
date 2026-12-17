---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': patch
---

Fixes for three gaps found by the first site built on OzzyOS:

- **Stylesheet imports type-check.** `@ozzyos/css` and the `@ozzyos/tokens/css` entry points now have type declarations, so `import '@ozzyos/css'` passes TypeScript 6 and later, which check side-effect imports.
- **Brand overrides flow through.** Tokens that alias a brand token keep the reference in CSS: the `--oz-text-*-family` tokens are now `var(--oz-brand-font-*)`, and the same holds for radius and primary colours. Overriding `--oz-brand-font-body` in a site now changes every text style that uses it.
- **Link underline colour.** New `brand.link-underline` and `brand.link-underline-hover` tokens, the same as `fg.action` and `fg.action-hover` in the built-in brands, and `link.underline-color.enabled` and `.hovered` component tokens. Links and bare `<a>` use them, so a brand can put a coloured underline under text-coloured links. The build checks the underline at 3:1 against the page. Error links in the form summary keep an underline in their own colour.
