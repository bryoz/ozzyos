---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
---

Typography tokens and text styles.

- Fonts per brand (`--oz-brand-font-display|heading|body|mono`). The ozzy brand uses Manrope, Inter and JetBrains Mono. Font family primitives are now named by family (`font.family.manrope|inter|jetbrains-mono|serif`); `font.family.sans` and `font.family.mono` are removed.
- Size scale `xs`–`6xl` (12–60px, in rem), with 60px added for hero headlines, and an `extrabold` (800) weight.
- 13 semantic text styles, named by size and role rather than HTML level: `display-lg|md`, `heading-lg|md|sm|xs`, `body-lg|md|sm`, `label-md|sm`, `overline`, `code`. Each is exposed as `--oz-text-<style>-family|size|weight|line-height|tracking|case`. Display and heading sizes are fluid (`clamp()`, 390–1280px).
- `@ozzyos/css` adds `.oz-text-<style>` classes. Body text uses `body-md`, bare headings default to the heading styles, prose body is 16px (use `.oz-text-body-lg` for a preamble), and buttons use `label-md`.
- Tests enforce the type rules: nothing below 12px, 12px only for `label-sm` and `overline`, body text at least 16px with line height of at least 1.5, and fluid sizes stay in rem.
