---
"@ozzyos/tokens": minor
"@ozzyos/css": minor
"@ozzyos/react": minor
---

Add Tabs: views of one thing on one page, one view at a time.

- `@ozzyos/react`: `Tabs`, `TabList`, `Tab` and `TabPanel` (also at `@ozzyos/react/tabs`), on React Aria Tabs. `TabList` requires `aria-label` or `aria-labelledby`. Arrow keys move and select; `keyboardActivation="manual"` for slow panels. `Tab` takes `controlState` (`enabled` | `disabled`). Horizontal only; the list scrolls sideways on narrow screens and keeps the selected tab in view.
- `@ozzyos/css`: `.oz-tabs`, `.oz-tabs__list`, `.oz-tabs__tab` and `.oz-tabs__panel`, which also work in plain HTML with `aria-selected` and `aria-disabled`. The selected tab has a 2px indicator, not a fill; forced colours use Highlight.
- `@ozzyos/tokens`: `tabs/*`, all aliases of existing tokens (no new colours). The divider uses `border/strong`, so it shows in every mode. The contrast check covers tab labels on the page and on cards, on hover, and the indicator and divider at 3:1.
