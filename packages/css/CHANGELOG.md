# @ozzyos/css

## 0.2.0

### Minor Changes

- 1e3cfc1: Adopt the OzzyOS palette (v0.3, from the OZARIN tokens).

  - Colour tokens are renamed by job, identical in light and dark: `--oz-surface-{bg,raised,highlight,tertiary,strong}`, `--oz-fg-*`, `--oz-border-*`, `--oz-brand-{primary,spotlight,…}`, `--oz-focus`, `--oz-status-*`. The old `--oz-color-{bg,text,action,focus,border,status}-*` names are removed.
  - Brands are folders: `tokens/brands/<brand>/{base,light,dark}.json`. `tokens/semantic/` is removed.
  - `--oz-brand-primary-vendor` (cobalt in both modes) is the colour to give third-party themes as their primary.
  - `.oz-surface-strong` switches a region (hero, footer) to the dark token values.
  - Status: warning is functional yellow `#F5C518`. Each status has a fill (`--oz-status-<s>`), text on the fill (`--oz-status-on-<s>`, replaces `--oz-fg-on-status`) and, for error/success/info, text on the page (`--oz-fg-<s>`). Warning is fill-only.
  - Tertiary surface is `#56718B` (was `#5A7792`) so cream text passes AA at any size.

### Patch Changes

- Updated dependencies [1e3cfc1]
  - @ozzyos/tokens@0.2.0

## 0.1.0

### Minor Changes

- c0aa4c6: Initial release: DTCG tokens (multi-brand, light/dark) with WCAG contrast gate, CSS foundation, and React `Button` built on React Aria.

### Patch Changes

- Updated dependencies [c0aa4c6]
  - @ozzyos/tokens@0.1.0
