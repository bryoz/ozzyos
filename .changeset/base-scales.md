---
"@ozzyos/tokens": minor
---

Base colours are now full tonal scales (5–95) for cobalt, sand, gold, yellow, red and green. Every original colour keeps its exact value as an anchor step; the other steps are generated between them. Single-colour primitives moved into their scale: cream → `sand.98`, paper → `sand.95`, sand → `sand.90`, gold → `gold.70`, yellow → `yellow.80`, red → `red.40`, red-light → `red.80`, green → `green.50`, green-light → `green.80` (so `--oz-color-cream` is now `--oz-color-sand-98`, etc.). Semantic tokens and their values are unchanged.
