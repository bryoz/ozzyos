# @ozzyos/tokens

## 0.3.0

### Minor Changes

- 88b6ef0: Base colours are now full tonal scales (5–95) for cobalt, sand, gold, yellow, red and green. Every original colour keeps its exact value as an anchor step; the other steps are generated between them. Single-colour primitives moved into their scale: cream → `sand.98`, paper → `sand.95`, sand → `sand.90`, gold → `gold.70`, yellow → `yellow.80`, red → `red.40`, red-light → `red.80`, green → `green.50`, green-light → `green.80` (so `--oz-color-cream` is now `--oz-color-sand-98`, etc.). Semantic tokens and their values are unchanged.
- c9d23c5: Light mode moves to stone and white: cards and articles (`--oz-surface-raised`) are white, the page (`--oz-surface-bg`) is stone 95 `#F2EFEC`, and highlight/dividers are stone 90 `#DED8D1`. The sand scale is replaced by a near-neutral stone scale; cream's roles (text on cobalt, dark-mode text) move to stone 98 `#FBF9F7`. The spotlight (`--oz-brand-spotlight`) is a darker gold, `gold.50` `#976906`, with white text (`--oz-brand-on-spotlight`, 4.84:1) in both modes. The lighter gold (`gold.70`) stays the dark-mode focus ring.
- 636907a: Swap page and card surfaces so content sits on the highest-contrast surface: in light, `--oz-surface-bg` is paper and `--oz-surface-raised` is cream; in dark, `--oz-surface-bg` is cobalt and `--oz-surface-raised` is midnight. Status text (`--oz-fg-error|success|info`) is now checked against `--oz-surface-raised`. `.oz-surface-strong` paints `--oz-surface-strong`, so heavy bands stay midnight.

## 0.2.0

### Minor Changes

- 1e3cfc1: Adopt the OzzyOS palette (v0.3, from the OZARIN tokens).

  - Colour tokens are renamed by job, identical in light and dark: `--oz-surface-{bg,raised,highlight,tertiary,strong}`, `--oz-fg-*`, `--oz-border-*`, `--oz-brand-{primary,spotlight,…}`, `--oz-focus`, `--oz-status-*`. The old `--oz-color-{bg,text,action,focus,border,status}-*` names are removed.
  - Brands are folders: `tokens/brands/<brand>/{base,light,dark}.json`. `tokens/semantic/` is removed.
  - `--oz-brand-primary-vendor` (cobalt in both modes) is the colour to give third-party themes as their primary.
  - `.oz-surface-strong` switches a region (hero, footer) to the dark token values.
  - Status: warning is functional yellow `#F5C518`. Each status has a fill (`--oz-status-<s>`), text on the fill (`--oz-status-on-<s>`, replaces `--oz-fg-on-status`) and, for error/success/info, text on the page (`--oz-fg-<s>`). Warning is fill-only.
  - Tertiary surface is `#56718B` (was `#5A7792`) so cream text passes AA at any size.

## 0.1.0

### Minor Changes

- c0aa4c6: Initial release: DTCG tokens (multi-brand, light/dark) with WCAG contrast gate, CSS foundation, and React `Button` built on React Aria.
