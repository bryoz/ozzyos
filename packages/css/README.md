# @ozzyos/css

The OzzyOS stylesheet: design tokens as CSS variables, plus a reset, typography (`.oz-text-*`), long-form content (`.oz-prose`), layout helpers and buttons (`.oz-button`). No framework required.

```sh
npm i @ozzyos/css
```

```ts
import '@ozzyos/css';
```

```html
<html data-brand="ozzy" data-theme="light">
  <h1 class="oz-text-heading-lg">Billing</h1>
  <p>Invoices go to the address below.</p>
  <a class="oz-button" href="/settings">Update billing</a>
</html>
```

- `data-brand` picks the brand (default `ozzy`); `data-theme` is `light` (default) or `dark`.
- Use the semantic tokens in your own CSS: `var(--oz-surface-raised)`, `var(--oz-fg-muted)`, `var(--oz-focus)` and so on. Avoid `--oz-color-*` primitives.
- Everything sits in cascade layers (`oz.*`), so your unlayered CSS overrides it without specificity fights.

Without a build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ozzyos/css@0.5/dist/ozzyos.css" />
```

Individual layers are available too, e.g. `@ozzyos/css/button.css`.

## Fonts

The CSS names the brand fonts but doesn't include them. For the ozzy brand:

```sh
npm i @fontsource-variable/manrope @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

```ts
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
```

## Links

- Getting started, theming and token guide: [github.com/bryoz/ozzyos](https://github.com/bryoz/ozzyos#getting-started)
- Component docs: [storybook.bryanmcdowall.com](https://storybook.bryanmcdowall.com/)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

MIT licence.
