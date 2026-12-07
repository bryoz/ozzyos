# @ozzyos/tokens

The OzzyOS design tokens, built from W3C DTCG JSON with Style Dictionary: colour (base scales and semantic tokens for every brand and theme), typography and spacing. Every brand and theme passes WCAG AA contrast checks at build time.

Most apps should use [`@ozzyos/css`](https://www.npmjs.com/package/@ozzyos/css), which includes these tokens. Use this package for your own CSS pipeline, charts, native apps or tooling.

```sh
npm i @ozzyos/tokens
```

| Import | What you get |
|---|---|
| `@ozzyos/tokens/css` | Every brand and theme as CSS variables, scoped by `[data-brand]` and `[data-theme]` |
| `@ozzyos/tokens/css/themes/ozzy-light.css` | One brand and theme |
| `@ozzyos/tokens/js/ozzy-light.js` | ES module constants, with TypeScript types |
| `@ozzyos/tokens/json/ozzy-light.json` | Nested JSON |

Brands: `ozzy`, `example-client`. Themes: `light`, `dark`.

```ts
import * as ozzy from '@ozzyos/tokens/js/ozzy-light.js';

chart.setColor(ozzy.FgAction);
```

```css
@import '@ozzyos/tokens/css';

.panel { background: var(--oz-surface-raised); color: var(--oz-fg-default); }
```

Use the semantic tokens (`surface`, `fg`, `border`, `brand`, `focus`, `status`, `text`). They have the same names in light and dark and in every brand. The `color.*` primitives are fixed values for building themes, not for UI code.

## Links

- Token guide and how to add a brand: [github.com/bryoz/ozzyos](https://github.com/bryoz/ozzyos#getting-started)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

MIT licence.
