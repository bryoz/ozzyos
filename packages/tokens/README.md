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

Brands: `ozzy`, `example-client`, `ozarin` (the first site built on OzzyOS; large-text-only spotlight). Themes: `light`, `dark`.

```ts
import * as ozzy from '@ozzyos/tokens/js/ozzy-light.js';

chart.setColor(ozzy.FgAction);
```

```css
@import '@ozzyos/tokens/css';

.panel { background: var(--oz-surface-raised); color: var(--oz-fg-default); }
```

Use the semantic tokens (`surface`, `fg`, `border`, `brand`, `focus`, `status`, `shadow`, `text`). They have the same names in light and dark and in every brand. The `color.*` primitives are fixed values for building themes, not for UI code.

## Changing brand tokens in a site

Tokens built on a brand token keep the reference: `--oz-text-body-md-family` is `var(--oz-brand-font-body)`, and `--oz-link-underline-color-enabled` is `var(--oz-brand-link-underline)`. Overriding a `--oz-brand-*` token on the same element as the theme changes everything built on it:

```css
:root {
  --oz-brand-font-heading: 'Montserrat', sans-serif;
  --oz-brand-link-underline: #ff5500; /* dark link text with an orange underline */
}
```

Dark scopes (`[data-theme="dark"]`, `.oz-surface-strong`) set their own values, so override them there too. Overrides skip the build's contrast checks: for anything beyond a small change, add a brand instead (`tokens/brands/<name>/`).

## Fonts

A brand sets five font roles in `base.json`: `display`, `heading`, `body`, `label` and `mono`. `body` is for body copy only (paragraphs, prose, Disclosure panels). `label` is for labels and interface text: buttons, field values, checkbox and radio labels, menus, tooltips, badges, alerts and overlines. Fonts are the site's job to load.

## Spotlight sections and large text

`brand.spotlight-text` says what text can sit on a brand's spotlight fill (`.oz-surface-spotlight` in `@ozzyos/css`):

- `any` (the built-in brands): `brand.on-spotlight` on `brand.spotlight` must be 4.5:1, so text of any size is fine.
- `large`: the pair only has to reach 3:1, which WCAG 2 allows for large text. The build then writes a rule that steps every text style smaller than large up to 19px bold inside spotlight sections and gives every button there the large size, and the contrast gate reports the pair's APCA score.

The gate checks the pair against the setting, so a brand can't claim `large` to get a failing pair through.

## Figma

The [OzzyOS Figma file](https://www.figma.com/design/wWcUabM90AW5QOTDJ0pNM3/OzzyOS) mirrors these tokens as variables and text styles. Code is the source of truth: change the JSON in `tokens/`, then sync Figma.

| Figma | Modes | From |
|---|---|---|
| **Base** collection | Value | `color.*` scales, `font.*`, `space.*`, `radius.*` and `size.container.*`, hidden from pickers |
| **Color** collection | Light, Dark | Semantic colours, each an alias of a Base colour |
| **Typography** collection | Desktop, Mobile | `text/<style>/family\|weight\|size\|line-height\|tracking`. Mobile and Desktop are the 390px and 1280px ends of the fluid sizes |
| **Component** collection | Value | Component tokens (`field/*`, `button/*`, `choice/*`, `switch/*`, `overlay/*`, `option/*`, `form/*`, `dialog/*`, `drawer/*`, `link/*`). Colours alias Color variables, so they follow the frame's Light or Dark mode; sizes alias Base, another component token, or hold px |
| Effect styles | | Shadow tokens (`shadow/overlay`). Each layer's colour is a Color variable (`shadow/overlay/1`, `/2`), so the style follows Light and Dark. A shadow's offsets and blur must be the same in both modes; only colours may differ |
| (none) | | Motion tokens (`motion/*`, `dialog/duration`, `dialog/easing`) and em sizes (`link/underline-offset`) are CSS only: Figma has no duration, easing or em variables |
| Text styles | | The 13 text styles, bound to the Typography variables |

Every variable's code syntax is its CSS variable, so Dev Mode shows `var(--oz-…)`. Line height and tracking are in px in Figma (unitless and em in code), because Figma binds text styles to px.

To sync, build the package and run the generated script in Figma:

```sh
pnpm --filter @ozzyos/tokens build   # writes dist/figma/<brand>.json and <brand>.sync.js
```

Run `dist/figma/ozzy.sync.js` in the Figma file, with the Figma MCP `use_figma` tool or a script runner plugin. It creates or updates collections, variables, effect styles and text styles by name and never deletes. The result lists anything in Figma that's no longer in the tokens (`notInTokens`), for a person to remove.

## Links

- Token guide and how to add a brand: [github.com/bryoz/ozzyos](https://github.com/bryoz/ozzyos#getting-started)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

MIT licence.
