---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
---

Make colour token names brand-neutral so any brand can fill them. Renamed `--oz-surface-paper` → `--oz-surface-raised`, `--oz-surface-sand` → `--oz-surface-highlight`, `--oz-surface-dark` → `--oz-surface-strong`. Brand files now set a `role` group (`background`, `background-raised`, `background-highlight`, `foreground`, `foreground-muted`, `foreground-muted-inverse`, `foreground-disabled`, `foreground-disabled-inverse`, `primary`, `interactive`, `tertiary`, `accent`, `warning`, `error`, `success`, `on-status`) instead of `palette`; the semantic layer no longer references any primitive directly.
