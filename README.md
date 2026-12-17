# OzzyOS

Multi-brand design system for client marketing sites and SaaS apps.

- **Plan, accessibility strategy, costs and trade-offs:** [`docs/PLAN.md`](docs/PLAN.md)
- **Tokens:** `tokens/` — W3C DTCG JSON (core → semantic → brand), built with Style Dictionary
- **Packages:** `@ozzyos/tokens`, `@ozzyos/css`, `@ozzyos/react`
- **Docs:** [storybook.bryanmcdowall.com](https://storybook.bryanmcdowall.com/) (`apps/storybook`); visual tests run on Chromatic
- **Install:** see [Getting started](#getting-started)

## Develop

```sh
pnpm install
pnpm lint         # ESLint (jsx-a11y strict) + Stylelint (focus-outline guard)
pnpm build        # tokens (+ WCAG contrast gate) → css → react → storybook
pnpm typecheck
pnpm test         # unit + keyboard tests, axe on every story in Chromium
pnpm storybook    # http://localhost:6006 — use the Brand / Mode toolbar
```

First run of story tests locally may need `pnpm --filter @ozzyos/storybook exec playwright install chromium`.

## Getting started

OzzyOS ships as three npm packages. Most apps need `@ozzyos/css`; React apps add `@ozzyos/react`.

| Package | What it is | Use it when |
|---|---|---|
| [`@ozzyos/css`](https://www.npmjs.com/package/@ozzyos/css) | Tokens plus the foundation CSS: reset, typography, `.oz-text-*`, `.oz-prose`, layout, `.oz-button` | Every app and site |
| [`@ozzyos/react`](https://www.npmjs.com/package/@ozzyos/react) | Accessible React components on React Aria, styled by `@ozzyos/css` | React 18+ apps |
| [`@ozzyos/tokens`](https://www.npmjs.com/package/@ozzyos/tokens) | The tokens alone, as CSS variables, JS and JSON | Your own CSS, charts, native apps or other tooling |

The three packages share one version number and release together, so install matching versions (for example all at `0.15.x`).

Docs with every component and state: [storybook.bryanmcdowall.com](https://storybook.bryanmcdowall.com/).

### 1. Install

```sh
npm i @ozzyos/css @ozzyos/react
```

### 2. Load the fonts

`@ozzyos/css` names the fonts but doesn't ship them. The ozzy brand uses Manrope (display, headings), Inter (text) and JetBrains Mono (code). Without them, text falls back to system fonts.

```sh
npm i @fontsource-variable/manrope @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

```ts
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
```

### 3. Import the CSS and set the brand and theme

```tsx
// app entry, e.g. app/layout.tsx or main.tsx
import '@ozzyos/css';
```

```html
<html data-brand="ozzy" data-theme="light">
```

- `data-brand` picks the brand. With no attribute you get `ozzy`.
- `data-theme` is `light` (the default) or `dark`. Both use the same token names; only the values change.
- Attributes can be nested: put `data-theme="dark"` on any element to switch that part of the page.
- `class="oz-surface-strong"` makes a heavy band (hero, footer) that uses the dark values in either theme.
- `class="oz-surface-spotlight"` makes a Spotlight section for featured content (a hero, a date block, cover art) on the brand's spotlight colour. Text, links, edges and focus inside use the spotlight pair, and the primary button inverts. Keep forms, status and long text on page surfaces.

OzzyOS doesn't switch themes on its own. To follow the operating system, set the attribute before first paint:

```html
<script>
  document.documentElement.dataset.theme =
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
</script>
```

### 4. Use components and tokens

```tsx
import { AlertDialog, Button, Checkbox, CheckboxGroup, Dialog, DialogTrigger, Form, FormActions, FormSection, Link, Radio, RadioGroup, Select, SelectOption, Switch, TextArea, TextField } from '@ozzyos/react';

<Button onPress={save}>Save</Button>
<Link variant="button" buttonVariant="secondary" href="/docs">Read the docs</Link>
<p>Read our <Link href="/privacy">privacy notice</Link>.</p>
<TextField label="Email address" isRequired valueState="error" valueStateMessage="Enter a valid email address" />
```

Components describe their state with one model (control, value, visual and additional states) and the same names in Figma, props, `data-*` attributes and tokens: see *Foundations › UI element states* in the docs.

In your own CSS, use the semantic tokens. They are named by job and work in every brand and theme:

```css
.card {
  background: var(--oz-surface-raised);
  color: var(--oz-fg-default);
  border: 1px solid var(--oz-border-default);
}
.card:focus-visible { outline: 2px solid var(--oz-focus); }
```

Don't use the `--oz-color-*` primitives (e.g. `--oz-color-cobalt-30`) in UI code. They are fixed values and won't follow the brand or theme.

For type, choose the HTML element for hierarchy and a class for the look:

```html
<h1 class="oz-text-display-md">Welcome</h1>
<p class="oz-text-body-lg">A preamble, set apart from the body text.</p>
<h3 class="oz-text-heading-xs">Card title</h3>
```

Styles: `display-lg|md`, `heading-lg|md|sm|xs`, `body-lg|md|sm`, `label-md|sm`, `overline`, `code`. Each is also available as tokens (`--oz-text-<style>-size`, `-weight`, `-line-height`, `-family`, `-tracking`, `-case`) for components that can't take a class.

### With AI tools

`@ozzyos/react` ships an [`AGENTS.md`](packages/react/AGENTS.md) with the rules an AI coding tool needs: which component to use, how Figma properties map to props, and Link versus Button. Point your tool at `node_modules/@ozzyos/react/AGENTS.md`, for example from your project's `AGENTS.md` or `CLAUDE.md`.

When a tool reads the OzzyOS Figma library through the Figma MCP server, each component's description tells it which component and props to use.

### Overriding styles

All OzzyOS CSS sits in cascade layers (`oz.tokens`, `oz.reset`, `oz.base`, `oz.layout`, `oz.components`). Any CSS of yours that isn't in a layer wins over OzzyOS, whatever its specificity. That makes overrides easy, but it also means global styles (a CSS reset, a CMS theme, a docs tool) can quietly replace OzzyOS typography or colours. If text or colour looks wrong, check for unlayered global rules first.

### Next.js and other frameworks

- `@ozzyos/react` components are marked `"use client"`, so they work in the Next.js App Router. Import `@ozzyos/css` once in the root layout.
- Requires React 18 or later. Styles have no framework dependency.

### Without a build step

Link the stylesheet from a CDN. Pin a version so a future major release can't change a live site:

```html
<html data-brand="ozzy" data-theme="light">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/manrope@5/index.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5/index.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ozzyos/css@0.17/dist/ozzyos.css" />
  </head>
  <body>
    <article class="oz-prose">…</article>
    <a class="oz-button" href="/contact">Get in touch</a>
  </body>
</html>
```

### Versions

Packages follow semantic versioning, with a changelog per package (see the Releases on GitHub). While a package is below 1.0, a minor version may include breaking changes; they are listed in the changelog.

## Hosted Storybook

The public Storybook is served from Cloudflare Workers at `storybook.bryanmcdowall.com` (`wrangler.jsonc`). A Worker linked to this repo builds and deploys on every push to `main`, and other branches get preview URLs:

- Build command: `pnpm install --frozen-lockfile && pnpm build-storybook`
- Deploy command: `npx wrangler deploy`
- Custom domain: set on the Worker in Cloudflare

Chromatic still runs the visual tests; it isn't the public docs host.

## Add a client brand

1. Copy `tokens/brands/example-client/` → `tokens/brands/<client>/` and change the values in `base.json`, `light.json` and `dark.json`. Keep the token names: every mode must define the same set.
2. `pnpm build && pnpm test`: the contrast gate fails if the brand breaks WCAG AA, and a test fails if light and dark names differ.
3. Add the brand to the Storybook toolbar list in `apps/storybook/.storybook/preview.jsx`.

## Releasing

Add a changeset (`pnpm changeset`) in your PR. Tokens, CSS and React are a fixed group in `.changeset/config.json`: any change bumps all three to the same version. On merge, the Release workflow opens a version PR; merging that publishes to npm via trusted publishing (OIDC, with provenance). The only repository secret needed is `CHROMATIC_PROJECT_TOKEN`.
