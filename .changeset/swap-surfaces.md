---
"@ozzyos/tokens": minor
"@ozzyos/css": patch
---

Swap page and card surfaces so content sits on the highest-contrast surface: in light, `--oz-surface-bg` is paper and `--oz-surface-raised` is cream; in dark, `--oz-surface-bg` is cobalt and `--oz-surface-raised` is midnight. Status text (`--oz-fg-error|success|info`) is now checked against `--oz-surface-raised`. `.oz-surface-strong` paints `--oz-surface-strong`, so heavy bands stay midnight.
