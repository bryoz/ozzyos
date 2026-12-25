# @ozzyos/react

## 0.22.0

### Minor Changes

- 99b4430: Component sets: specialist components now live in sets beside the core components, each with its own entry point and stylesheet. The first is **Blog**: `@ozzyos/react/blog` and `@ozzyos/css/blog`.

  ### Deprecated

  - `PostPreview` from `@ozzyos/react` and `@ozzyos/react/post-preview`. Use `PostPreview` from `@ozzyos/react/blog`, and add `import '@ozzyos/css/blog'`. It works unchanged and warns once in development. Removed in 0.24.0, when its styles also leave the core stylesheet.

## 0.21.0

### Minor Changes

- bb39baf: **Card and PostPreview.**

  - `Card`: a raised surface that holds any content. `padding` (`md` default, `lg`, `none` for media to the edges) and `as` (`div`, `section`, `article`, `li`). Never interactive. New `card/*` tokens (aliases only), `.oz-card` in `@ozzyos/css` and `@ozzyos/react/card`.
  - `PostPreview`: a preview of one post, episode or event that links to it, built on Card. The title is a heading (`headingLevel`, default 3) holding the only link, and the link's overlay makes the whole preview clickable. `eyebrow`, `description`, `meta`, `media` with `mediaRatio`, `orientation` (`horizontal` stacks below 24rem of its own width, by container query), `surface` (`raised` or `plain`) and one `action`. Hover underlines the title and darkens the edge; focus rings the whole preview. New `post-preview/*` tokens (aliases only), checked for contrast on the Card and the page; `.oz-post-preview` in `@ozzyos/css` and `@ozzyos/react/post-preview`.

## 0.20.0

### Patch Changes

- 84a79c9: Fixes for three gaps found by the first site built on OzzyOS:

  - **Stylesheet imports type-check.** `@ozzyos/css` and the `@ozzyos/tokens/css` entry points now have type declarations, so `import '@ozzyos/css'` passes TypeScript 6 and later, which check side-effect imports.
  - **Brand overrides flow through.** Tokens that alias a brand token keep the reference in CSS: the `--oz-text-*-family` tokens are now `var(--oz-brand-font-*)`, and the same holds for radius and primary colours. Overriding `--oz-brand-font-body` in a site now changes every text style that uses it.
  - **Link underline colour.** New `brand.link-underline` and `brand.link-underline-hover` tokens, the same as `fg.action` and `fg.action-hover` in the built-in brands, and `link.underline-color.enabled` and `.hovered` component tokens. Links and bare `<a>` use them, so a brand can put a coloured underline under text-coloured links. The build checks the underline at 3:1 against the page. Error links in the form summary keep an underline in their own colour.

## 0.19.0

### Minor Changes

- 0893d1a: Add `Disclosure` and `DisclosureGroup`: a heading with a button that shows or hides the content under it, and an accordion of several. Several items open at once by default; closed panels stay searchable with find-in-page. New `disclosure/*` tokens, `.oz-disclosure` in `@ozzyos/css` and `@ozzyos/react/disclosure`.
- 01a33e7: Add `Menu`: `MenuTrigger`, `Menu`, `MenuItem`, `MenuSection` and `MenuSeparator`, a list of actions that opens from a button. Items take an icon, a description, a destructive tone, a disabled state or an `href`. Actions only, with no selection or submenus. The popover and items reuse `overlay/*` and `option/*`, so Menu matches Select. New `menu/*` tokens, `.oz-menu` in `@ozzyos/css` and `@ozzyos/react/menu`.

## 0.18.0

### Minor Changes

- ad49b36: Add `Tooltip` and `TooltipTrigger`: a short text label on hover (after 600ms) or keyboard focus (at once), mostly to name an icon-only button. An inverse surface in every mode with a 1px edge, no arrow, top by default. New `tooltip/*` tokens, `.oz-tooltip` in `@ozzyos/css`, and `@ozzyos/react/tooltip`.

## 0.17.0

### Minor Changes

- 8712b12: Add Alert: a message in the page about the page or a task, in four tones (info, success, warning, error) with fixed status icons. A raised card with a decorative status accent; optional title (a heading with `headingLevel`), one action and a dismiss button. Silent by default; `announce` gives `role="status"`, or `role="alert"` for an error. On dismiss, focus moves to the next focusable element. New `alert` component tokens (aliases only) with contrast checks; `.oz-alert` in `@ozzyos/css`; `<Alert>` in `@ozzyos/react`. The `close` message now also names Alert's dismiss button.
- 642473e: Add Badge: a short, read-only status label in five tones (neutral, info, success, warning, error), with an optional tone icon. Neutral has a 1px edge, since its fill matches the page in dark modes. New `badge` component tokens (aliases only) and contrast checks for every tone; `.oz-badge` in `@ozzyos/css`; `<Badge>` in `@ozzyos/react`.
- ba06f0d: ### Removed

  - `Button` `href`, deprecated in 0.13.0 and due for removal in 0.16.0. Use `<Link href variant="button">` for a link that looks like a button. `Button` now always renders a `<button>`, and its ref is an `HTMLButtonElement`.

## 0.16.0

### Minor Changes

- 8a9c96c: Add Icon: a stroke drawing that takes the text colour around it.

  - React: `<Icon icon={IconCheck}>`, with `size` (`sm` | `md` | `lg`), `animation` (`spin` | `draw` | `rotate` | `pulse`) and `label` (only for an icon that stands alone). 19 icons as named exports; unused ones are tree-shaken.
  - CSS: `.oz-icon` classes and a sprite, `@ozzyos/css/icons.svg`, for sites without React.
  - Tokens: `icon/size/*`, `icon/stroke-width`, and CSS-only durations and easing.
  - Reduced motion: icons are still, except the loader, which pulses slowly. `reset.css` leaves `.oz-icon--spin` out of its global rule for this.
  - The first set is placeholder artwork, to be replaced by the sourced set with no API change.
  - Select's chevron and option tick, and Dialog's close button, now use Icon. Markup from before (16-unit SVGs without `.oz-icon`) still renders as it did.

## 0.15.1

## 0.15.0

### Minor Changes

- c43598a: **Removed:** `Button` `isDisabled`, deprecated in 0.6.0. Use `controlState="disabled"`.

  **Deprecated:** `Button` `href` is now removed in 0.16.0 (use `<Link href variant="button">`), and warns once in development.

  A deprecation policy: a deprecated prop names its replacement and the version that removes it, warns once in development, and is removed at least two minor releases later. A test enforces it. Each component's own code is also checked against a 10 kB gzipped budget in CI.

- 6ee40cf: Add Tabs: views of one thing on one page, one view at a time.

  - `@ozzyos/react`: `Tabs`, `TabList`, `Tab` and `TabPanel` (also at `@ozzyos/react/tabs`), on React Aria Tabs. `TabList` requires `aria-label` or `aria-labelledby`. Arrow keys move and select; `keyboardActivation="manual"` for slow panels. `Tab` takes `controlState` (`enabled` | `disabled`). Horizontal only; the list scrolls sideways on narrow screens and keeps the selected tab in view.
  - `@ozzyos/css`: `.oz-tabs`, `.oz-tabs__list`, `.oz-tabs__tab` and `.oz-tabs__panel`, which also work in plain HTML with `aria-selected` and `aria-disabled`. The selected tab has a 2px indicator, not a fill; forced colours use Highlight.
  - `@ozzyos/tokens`: `tabs/*`, all aliases of existing tokens (no new colours). The divider uses `border/strong`, so it shows in every mode. The contrast check covers tab labels on the page and on cards, on hover, and the indicator and divider at 3:1.

## 0.14.0

### Minor Changes

- 123d13f: Add `OzProvider`: wrap your app once to set the `locale` (passed to React Aria), translate the components' built-in words with `messages`, and optionally connect `Link` to your router with `navigate` and `useHref`. Without it everything stays English. Component props such as `closeLabel` still win.

  The built-in words (`optional`, `close`, `cancel`, `errorSummaryTitle`, `opensInNewTab`, `on`, `off`) now live in one list. "(optional)" can be translated for the first time. The English list ships as `@ozzyos/react/messages/en.json`; `builtInWords` says where each appears and `useOzMessages()` gives your own components the same words.

- 27f4c36: Add `Text`: one typography component. `variant` sets the look (the existing text styles, default `body-md`) and `tag` sets the element (`p` default, `span`, `div`, `h1`–`h6`, `label` with a required `htmlFor`, `code`); neither is inferred from the other. `tone` (`default` | `muted` | `error` | `success`) uses the fg colours. An h tag fills a dialog's title slot; `slot="description"` links a description. `lang` and `dir` pass through.

  CSS: `.oz-text` (no margins, `text-wrap: pretty` for non-headings), `.oz-text-tone-*`, and letter spacing turns off on `.oz-text-*` for Arabic, Persian, Urdu, Chinese, Japanese and Korean.

## 0.13.0

### Minor Changes

- efc599e: Add Link, always an `<a>`: `inline` or `standalone` (always underlined, with `link/*` tokens), or `variant="button"` for a link that looks like a Button. Button gets `variant="link"` for an action that looks like a link, still a `<button>`. Button's `href` is deprecated in favour of `<Link variant="button">`. Bare `<a>` and the error summary links now use the `link/*` tokens, so they get a 2px underline on hover and a rounded focus ring.

### Patch Changes

- 451dc52: Ship `AGENTS.md`: rules for AI coding tools, covering which component to use, how Figma properties map to props, and Link versus Button.

## 0.12.0

### Minor Changes

- 9330645: Add Dialog, AlertDialog and DialogTrigger, built on React Aria Modal and Dialog and always modal. A dialog has a required title, an optional description, a body that scrolls and FormActions in the footer. `variant="drawer"` gives a full-height sheet from the inline-end edge; sizes sm, md and lg. Focus moves to the first field and returns to the trigger. Below 30rem a dialog becomes a bottom sheet and a drawer fills the screen. AlertDialog confirms something that can't be undone: no close button, the backdrop doesn't close it, focus starts on Cancel.

  New tokens: `surface/scrim` (per brand and mode), `overlay/backdrop`, `dialog/*` and `drawer/width`. The Figma export leaves motion tokens out, since Figma has no variables for them.

## 0.11.0

### Minor Changes

- fe51515: Add Form, FormSection and FormActions: a thin wrapper on React Aria Form that keeps no values, so it works with your own state or React Hook Form. `controlState` on the Form applies to every field (switch a form between edit and view; a field can be more restrictive, never less). `errors` takes messages by field name. On a failed submit, focus moves to the optional error summary or the first field in error. `FormSection` is a fieldset with a legend; `FormActions` puts the primary button first and stacks the buttons on narrow screens. Every field now sets `data-field-name`.

  New `form/*` tokens (spacing, maximum width and the error summary), all aliases of existing tokens. The Figma export adds `size/container/*` to Base so `form/max-width` can alias it, and the contrast check covers the summary border.

## 0.10.0

### Minor Changes

- 2e2c60c: Add Select: one choice from 5 to 15 options. Closed, it's a field with the same props, states and `field/*` tokens as TextField. Open, it shows our list (React Aria Select) on mouse and keyboard devices and the phone's own picker (a real `<select>`) on touch devices; `presentation` forces either. Options are plain text; `SelectSection` groups them.

  New tokens, shared with Dialog, Menu and ComboBox later: `shadow/overlay` (the first shadow token, per brand and mode), `overlay/*` (surface, border, radius, shadow, padding) and `option/*` (min height, padding, radius, hovered surface, check). The contrast check validates shadow tokens and checks option text and the check on the list. The Figma export writes shadows as effect styles whose colours are Light and Dark variables, and lets component tokens alias other component tokens.

## 0.9.0

### Minor Changes

- ad11ae9: Add Switch: one setting, on or off, that takes effect straight away. New `switch/*` tokens (track size, thumb size, off thumb colour), `.oz-switch` in CSS (works on plain HTML with `role="switch"`), and `<Switch>` in React with enabled, disabled, read only and display only states.

## 0.8.0

### Minor Changes

- b1335d8: Checkbox, CheckboxGroup and RadioGroup.

  - `@ozzyos/react`: `CheckboxGroup` and `Checkbox`, `RadioGroup` and `Radio`, on React Aria. A group is laid out like a field: legend and description above, the value state message below, owned by the group. Same UI element state props as `TextField` (`controlState`, `valueState`, `valueStateMessage`, `isRequired`), plus `orientation`. A standalone `Checkbox` (accept terms) takes its own message. Option descriptions are linked with `aria-describedby`, not read as part of the name.
  - `@ozzyos/css`: `.oz-choice`, `.oz-choice-group` and `.oz-choice-single`. Works on plain HTML too (a visually hidden `input.oz-choice__input` inside the label).
  - `@ozzyos/tokens`: `choice/*` component tokens, shared by Checkbox and Radio (size, gap, border width, radius, selected surface and mark). Everything else reuses `field/*`. Synced to the Figma Component collection.

## 0.7.1

## 0.7.0

### Minor Changes

- 7ed91b7: TextArea: a multi-line text input with the same label, description, value state message and UI element states as TextField. Starts at 3 rows (never fewer than 2) and can be dragged taller while editable. New token `field.padding-block`. Display only keeps line breaks in TextField and TextArea.

## 0.6.0

### Minor Changes

- a8273e3: TextField, and UI element states across components.

  - New `TextField` (React) and `.oz-field` (CSS): label and description above the input, value state message below it. Control states `enabled`, `disabled`, `readOnly`, `displayOnly`; value states `neutral` and `error` (Warning, Success and Information come later). Fields that aren't `isRequired` show "(optional)".
  - New component tokens `--oz-field-*` (`field.{part}.{state}`), each an alias of a semantic token, with contrast checks on page and card surfaces.
  - `Button` takes `controlState="disabled"`. **Deprecated:** `isDisabled` still works and will be removed in the next minor release.
  - Colour fix found by the new checks: example-client dark `fg.error` is now red 90 (red 80 was 3.87:1 on the page background).

## 0.5.0

### Minor Changes

- One version for the whole system. Tokens, CSS and React now release together under a single version number, starting at 0.5.0, so "OzzyOS 0.5.0" means the same thing in every package. React moves from 2.0.1 to 0.5.0: the 1.x and 2.x numbers came from a release-tooling quirk, not from a stable API. No change to the components since 2.0.1. Install `@ozzyos/react@0.5.0` or later; 2.x is deprecated.

## 2.0.1

### Patch Changes

- 5ae83b8: Add a README to each package so the npm pages explain installation, fonts, brand and theme setup, token usage and links to the docs.
- 49ce7b9: Widen the `@ozzyos/css` peer range to `>=0.2.0 <1`, so a minor css release no longer forces a major React release.

## 2.0.0

### Patch Changes

- Updated dependencies [1e3cfc1]
  - @ozzyos/css@0.2.0

## 1.0.0

### Minor Changes

- c0aa4c6: Initial release: DTCG tokens (multi-brand, light/dark) with WCAG contrast gate, CSS foundation, and React `Button` built on React Aria.

### Patch Changes

- Updated dependencies [c0aa4c6]
  - @ozzyos/css@0.1.0
