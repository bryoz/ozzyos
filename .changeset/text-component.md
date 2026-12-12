---
"@ozzyos/react": minor
"@ozzyos/css": minor
---

Add `Text`: one typography component. `variant` sets the look (the existing text styles, default `body-md`) and `tag` sets the element (`p` default, `span`, `div`, `h1`–`h6`, `label` with a required `htmlFor`, `code`); neither is inferred from the other. `tone` (`default` | `muted` | `error` | `success`) uses the fg colours. An h tag fills a dialog's title slot; `slot="description"` links a description. `lang` and `dir` pass through.

CSS: `.oz-text` (no margins, `text-wrap: pretty` for non-headings), `.oz-text-tone-*`, and letter spacing turns off on `.oz-text-*` for Arabic, Persian, Urdu, Chinese, Japanese and Korean.
