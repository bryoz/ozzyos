# @ozzyos/css

## 0.22.0

### Minor Changes

- 99b4430: Component sets: specialist components now live in sets beside the core components, each with its own entry point and stylesheet. The first is **Blog**: `@ozzyos/react/blog` and `@ozzyos/css/blog`.

  ### Deprecated

  - `PostPreview` from `@ozzyos/react` and `@ozzyos/react/post-preview`. Use `PostPreview` from `@ozzyos/react/blog`, and add `import '@ozzyos/css/blog'`. It works unchanged and warns once in development. Removed in 0.24.0, when its styles also leave the core stylesheet.

### Patch Changes

- @ozzyos/tokens@0.22.0

## 0.21.0

### Minor Changes

- bb39baf: **Card and PostPreview.**

  - `Card`: a raised surface that holds any content. `padding` (`md` default, `lg`, `none` for media to the edges) and `as` (`div`, `section`, `article`, `li`). Never interactive. New `card/*` tokens (aliases only), `.oz-card` in `@ozzyos/css` and `@ozzyos/react/card`.
  - `PostPreview`: a preview of one post, episode or event that links to it, built on Card. The title is a heading (`headingLevel`, default 3) holding the only link, and the link's overlay makes the whole preview clickable. `eyebrow`, `description`, `meta`, `media` with `mediaRatio`, `orientation` (`horizontal` stacks below 24rem of its own width, by container query), `surface` (`raised` or `plain`) and one `action`. Hover underlines the title and darkens the edge; focus rings the whole preview. New `post-preview/*` tokens (aliases only), checked for contrast on the Card and the page; `.oz-post-preview` in `@ozzyos/css` and `@ozzyos/react/post-preview`.

### Patch Changes

- Updated dependencies [bb39baf]
  - @ozzyos/tokens@0.21.0

## 0.20.0

### Minor Changes

- 84a79c9: Fixes for three gaps found by the first site built on OzzyOS:

  - **Stylesheet imports type-check.** `@ozzyos/css` and the `@ozzyos/tokens/css` entry points now have type declarations, so `import '@ozzyos/css'` passes TypeScript 6 and later, which check side-effect imports.
  - **Brand overrides flow through.** Tokens that alias a brand token keep the reference in CSS: the `--oz-text-*-family` tokens are now `var(--oz-brand-font-*)`, and the same holds for radius and primary colours. Overriding `--oz-brand-font-body` in a site now changes every text style that uses it.
  - **Link underline colour.** New `brand.link-underline` and `brand.link-underline-hover` tokens, the same as `fg.action` and `fg.action-hover` in the built-in brands, and `link.underline-color.enabled` and `.hovered` component tokens. Links and bare `<a>` use them, so a brand can put a coloured underline under text-coloured links. The build checks the underline at 3:1 against the page. Error links in the form summary keep an underline in their own colour.

- 4a20c5c: **Label font.** New `brand.font.label` for labels and interface text. The `label-md`, `label-sm` and `overline` text styles use it, and so does the interface text in fields, checkboxes and radios, Select, Menu, Tooltip, Alert and the form error summary (at the body sizes they used before). The body font is left for body copy. Ozzy and Example client set it to their body font, so nothing changes there; OZARIN uses Montserrat, with Figtree for body copy.
- 0860ef5: **Spotlight section.** Add `.oz-surface-spotlight` to a block of featured content (a hero, a date block, cover art). It fills with `--oz-brand-spotlight`; text, links, edges and focus inside switch to `--oz-brand-on-spotlight`, and the primary button inverts. Hover swaps between the two spotlight colours.

  - New brand setting `brand.spotlight-text`: `any` (4.5:1, the built-in brands) or `large` (3:1, large text only). The contrast gate checks the spotlight pair against it. For `large` brands the build steps every smaller text style up to 19px bold inside spotlight sections, gives every button there the large size, and reports the pair's APCA score.
  - New component tokens `spotlight.action.surface`, `spotlight.action.text`, `spotlight.border` and `spotlight.focus`, checked at 3:1 on the fill.
  - New `button.size.{sm,md,lg}` tokens (`min-height`, `padding-block`, `padding-inline`); Button reads its sizes from them, with no visual change.
  - `brand.spotlight` is now for featured content, no longer "one per view".

### Patch Changes

- b6563ce: **Decoration colour.** New `brand.decoration` token for decorative marks in the brand colour: quote bars, progress bars, rules. Never text. The build checks it at 3:1 against the page and cards. It matches `brand.primary` in Ozzy and Example client, so nothing changes there; OZARIN sets it to its orange. Prose blockquotes use it (with a logical `border-inline-start`), and inside a Spotlight section it switches to the spotlight text colour.
- Updated dependencies [84a79c9]
- Updated dependencies [b6563ce]
- Updated dependencies [4a20c5c]
- Updated dependencies [bb93171]
- Updated dependencies [0860ef5]
  - @ozzyos/tokens@0.20.0

## 0.19.0

### Minor Changes

- 0893d1a: Add `Disclosure` and `DisclosureGroup`: a heading with a button that shows or hides the content under it, and an accordion of several. Several items open at once by default; closed panels stay searchable with find-in-page. New `disclosure/*` tokens, `.oz-disclosure` in `@ozzyos/css` and `@ozzyos/react/disclosure`.
- 01a33e7: Add `Menu`: `MenuTrigger`, `Menu`, `MenuItem`, `MenuSection` and `MenuSeparator`, a list of actions that opens from a button. Items take an icon, a description, a destructive tone, a disabled state or an `href`. Actions only, with no selection or submenus. The popover and items reuse `overlay/*` and `option/*`, so Menu matches Select. New `menu/*` tokens, `.oz-menu` in `@ozzyos/css` and `@ozzyos/react/menu`.

### Patch Changes

- Updated dependencies [0893d1a]
- Updated dependencies [01a33e7]
  - @ozzyos/tokens@0.19.0

## 0.18.0

### Minor Changes

- ad49b36: Add `Tooltip` and `TooltipTrigger`: a short text label on hover (after 600ms) or keyboard focus (at once), mostly to name an icon-only button. An inverse surface in every mode with a 1px edge, no arrow, top by default. New `tooltip/*` tokens, `.oz-tooltip` in `@ozzyos/css`, and `@ozzyos/react/tooltip`.

### Patch Changes

- c221e04: Figma export: `accent` tokens are scoped as fills, `glyph` tokens as strokes and fills, Badge `text` tokens also as strokes and fills (they colour its icon), and `icon-size`, `dismiss-size` and `accent-width` as width and height.

  The CDN examples in the READMEs pin `@ozzyos/css@0.17`.

- Updated dependencies [c221e04]
- Updated dependencies [ad49b36]
  - @ozzyos/tokens@0.18.0

## 0.17.0

### Minor Changes

- 8712b12: Add Alert: a message in the page about the page or a task, in four tones (info, success, warning, error) with fixed status icons. A raised card with a decorative status accent; optional title (a heading with `headingLevel`), one action and a dismiss button. Silent by default; `announce` gives `role="status"`, or `role="alert"` for an error. On dismiss, focus moves to the next focusable element. New `alert` component tokens (aliases only) with contrast checks; `.oz-alert` in `@ozzyos/css`; `<Alert>` in `@ozzyos/react`. The `close` message now also names Alert's dismiss button.
- 642473e: Add Badge: a short, read-only status label in five tones (neutral, info, success, warning, error), with an optional tone icon. Neutral has a 1px edge, since its fill matches the page in dark modes. New `badge` component tokens (aliases only) and contrast checks for every tone; `.oz-badge` in `@ozzyos/css`; `<Badge>` in `@ozzyos/react`.

### Patch Changes

- Updated dependencies [8712b12]
- Updated dependencies [642473e]
  - @ozzyos/tokens@0.17.0

## 0.16.0

### Minor Changes

- 8a9c96c: Add Icon: a stroke drawing that takes the text colour around it.

  - React: `<Icon icon={IconCheck}>`, with `size` (`sm` | `md` | `lg`), `animation` (`spin` | `draw` | `rotate` | `pulse`) and `label` (only for an icon that stands alone). 19 icons as named exports; unused ones are tree-shaken.
  - CSS: `.oz-icon` classes and a sprite, `@ozzyos/css/icons.svg`, for sites without React.
  - Tokens: `icon/size/*`, `icon/stroke-width`, and CSS-only durations and easing.
  - Reduced motion: icons are still, except the loader, which pulses slowly. `reset.css` leaves `.oz-icon--spin` out of its global rule for this.
  - The first set is placeholder artwork, to be replaced by the sourced set with no API change.
  - Select's chevron and option tick, and Dialog's close button, now use Icon. Markup from before (16-unit SVGs without `.oz-icon`) still renders as it did.

### Patch Changes

- Updated dependencies [8a9c96c]
  - @ozzyos/tokens@0.16.0

## 0.15.1

### Patch Changes

- 6dac556: README: the CDN example pins `@ozzyos/css@0.15` instead of the out-of-date `0.5`.
  - @ozzyos/tokens@0.15.1

## 0.15.0

### Minor Changes

- 6ee40cf: Add Tabs: views of one thing on one page, one view at a time.

  - `@ozzyos/react`: `Tabs`, `TabList`, `Tab` and `TabPanel` (also at `@ozzyos/react/tabs`), on React Aria Tabs. `TabList` requires `aria-label` or `aria-labelledby`. Arrow keys move and select; `keyboardActivation="manual"` for slow panels. `Tab` takes `controlState` (`enabled` | `disabled`). Horizontal only; the list scrolls sideways on narrow screens and keeps the selected tab in view.
  - `@ozzyos/css`: `.oz-tabs`, `.oz-tabs__list`, `.oz-tabs__tab` and `.oz-tabs__panel`, which also work in plain HTML with `aria-selected` and `aria-disabled`. The selected tab has a 2px indicator, not a fill; forced colours use Highlight.
  - `@ozzyos/tokens`: `tabs/*`, all aliases of existing tokens (no new colours). The divider uses `border/strong`, so it shows in every mode. The contrast check covers tab labels on the page and on cards, on hover, and the indicator and divider at 3:1.

### Patch Changes

- Updated dependencies [6ee40cf]
  - @ozzyos/tokens@0.15.0

## 0.14.0

### Minor Changes

- 27f4c36: Add `Text`: one typography component. `variant` sets the look (the existing text styles, default `body-md`) and `tag` sets the element (`p` default, `span`, `div`, `h1`–`h6`, `label` with a required `htmlFor`, `code`); neither is inferred from the other. `tone` (`default` | `muted` | `error` | `success`) uses the fg colours. An h tag fills a dialog's title slot; `slot="description"` links a description. `lang` and `dir` pass through.

  CSS: `.oz-text` (no margins, `text-wrap: pretty` for non-headings), `.oz-text-tone-*`, and letter spacing turns off on `.oz-text-*` for Arabic, Persian, Urdu, Chinese, Japanese and Korean.

### Patch Changes

- Updated dependencies [27f4c36]
  - @ozzyos/tokens@0.14.0

## 0.13.0

### Minor Changes

- efc599e: Add Link, always an `<a>`: `inline` or `standalone` (always underlined, with `link/*` tokens), or `variant="button"` for a link that looks like a Button. Button gets `variant="link"` for an action that looks like a link, still a `<button>`. Button's `href` is deprecated in favour of `<Link variant="button">`. Bare `<a>` and the error summary links now use the `link/*` tokens, so they get a 2px underline on hover and a rounded focus ring.

### Patch Changes

- Updated dependencies [efc599e]
  - @ozzyos/tokens@0.13.0

## 0.12.0

### Minor Changes

- 9330645: Add Dialog, AlertDialog and DialogTrigger, built on React Aria Modal and Dialog and always modal. A dialog has a required title, an optional description, a body that scrolls and FormActions in the footer. `variant="drawer"` gives a full-height sheet from the inline-end edge; sizes sm, md and lg. Focus moves to the first field and returns to the trigger. Below 30rem a dialog becomes a bottom sheet and a drawer fills the screen. AlertDialog confirms something that can't be undone: no close button, the backdrop doesn't close it, focus starts on Cancel.

  New tokens: `surface/scrim` (per brand and mode), `overlay/backdrop`, `dialog/*` and `drawer/width`. The Figma export leaves motion tokens out, since Figma has no variables for them.

### Patch Changes

- f40d738: Checkbox ticks and radio dots are centred in their box again. The reset's `svg { max-width: 100% }` squeezed the mark to the box's content width, so it sat up and to the left.
- Updated dependencies [9330645]
  - @ozzyos/tokens@0.12.0

## 0.11.0

### Minor Changes

- fe51515: Add Form, FormSection and FormActions: a thin wrapper on React Aria Form that keeps no values, so it works with your own state or React Hook Form. `controlState` on the Form applies to every field (switch a form between edit and view; a field can be more restrictive, never less). `errors` takes messages by field name. On a failed submit, focus moves to the optional error summary or the first field in error. `FormSection` is a fieldset with a legend; `FormActions` puts the primary button first and stacks the buttons on narrow screens. Every field now sets `data-field-name`.

  New `form/*` tokens (spacing, maximum width and the error summary), all aliases of existing tokens. The Figma export adds `size/container/*` to Base so `form/max-width` can alias it, and the contrast check covers the summary border.

### Patch Changes

- 528c500: Disabled fields and options dim their description too. The label, input and description of a disabled TextField, TextArea, Select, CheckboxGroup or RadioGroup, and the description of a disabled Checkbox or Switch, now use the disabled text colour. Disable an element only when it's obvious how to enable it, and explain why in the control that enables it or in text outside the element, not in its description: a disabled input can't be focused, so its description isn't announced.
- Updated dependencies [fe51515]
  - @ozzyos/tokens@0.11.0

## 0.10.0

### Minor Changes

- 2e2c60c: Add Select: one choice from 5 to 15 options. Closed, it's a field with the same props, states and `field/*` tokens as TextField. Open, it shows our list (React Aria Select) on mouse and keyboard devices and the phone's own picker (a real `<select>`) on touch devices; `presentation` forces either. Options are plain text; `SelectSection` groups them.

  New tokens, shared with Dialog, Menu and ComboBox later: `shadow/overlay` (the first shadow token, per brand and mode), `overlay/*` (surface, border, radius, shadow, padding) and `option/*` (min height, padding, radius, hovered surface, check). The contrast check validates shadow tokens and checks option text and the check on the list. The Figma export writes shadows as effect styles whose colours are Light and Dark variables, and lets component tokens alias other component tokens.

### Patch Changes

- Updated dependencies [2e2c60c]
  - @ozzyos/tokens@0.10.0

## 0.9.0

### Minor Changes

- ad11ae9: Add Switch: one setting, on or off, that takes effect straight away. New `switch/*` tokens (track size, thumb size, off thumb colour), `.oz-switch` in CSS (works on plain HTML with `role="switch"`), and `<Switch>` in React with enabled, disabled, read only and display only states.

### Patch Changes

- Updated dependencies [ad11ae9]
  - @ozzyos/tokens@0.9.0

## 0.8.0

### Minor Changes

- b1335d8: Checkbox, CheckboxGroup and RadioGroup.

  - `@ozzyos/react`: `CheckboxGroup` and `Checkbox`, `RadioGroup` and `Radio`, on React Aria. A group is laid out like a field: legend and description above, the value state message below, owned by the group. Same UI element state props as `TextField` (`controlState`, `valueState`, `valueStateMessage`, `isRequired`), plus `orientation`. A standalone `Checkbox` (accept terms) takes its own message. Option descriptions are linked with `aria-describedby`, not read as part of the name.
  - `@ozzyos/css`: `.oz-choice`, `.oz-choice-group` and `.oz-choice-single`. Works on plain HTML too (a visually hidden `input.oz-choice__input` inside the label).
  - `@ozzyos/tokens`: `choice/*` component tokens, shared by Checkbox and Radio (size, gap, border width, radius, selected surface and mark). Everything else reuses `field/*`. Synced to the Figma Component collection.

### Patch Changes

- Updated dependencies [b1335d8]
  - @ozzyos/tokens@0.8.0

## 0.7.1

### Patch Changes

- 3881018: Secondary and ghost buttons show their hover on cards. The hover background was `surface.raised`, the same colour as a card; it's now `button.surface.hovered`, a translucent layer (new semantic token `surface.hover`) that shows on any surface. The contrast gate checks button labels on that layer over the page and over cards.
- Updated dependencies [3881018]
  - @ozzyos/tokens@0.7.1

## 0.7.0

### Minor Changes

- 7ed91b7: TextArea: a multi-line text input with the same label, description, value state message and UI element states as TextField. Starts at 3 rows (never fewer than 2) and can be dragged taller while editable. New token `field.padding-block`. Display only keeps line breaks in TextField and TextArea.

### Patch Changes

- Updated dependencies [932efe1]
- Updated dependencies [7ed91b7]
  - @ozzyos/tokens@0.7.0

## 0.6.0

### Minor Changes

- a8273e3: TextField, and UI element states across components.

  - New `TextField` (React) and `.oz-field` (CSS): label and description above the input, value state message below it. Control states `enabled`, `disabled`, `readOnly`, `displayOnly`; value states `neutral` and `error` (Warning, Success and Information come later). Fields that aren't `isRequired` show "(optional)".
  - New component tokens `--oz-field-*` (`field.{part}.{state}`), each an alias of a semantic token, with contrast checks on page and card surfaces.
  - `Button` takes `controlState="disabled"`. **Deprecated:** `isDisabled` still works and will be removed in the next minor release.
  - Colour fix found by the new checks: example-client dark `fg.error` is now red 90 (red 80 was 3.87:1 on the page background).

### Patch Changes

- Updated dependencies [a8273e3]
  - @ozzyos/tokens@0.6.0

## 0.5.0

### Minor Changes

- One version for the whole system. Tokens, CSS and React now release together under a single version number, starting at 0.5.0, so "OzzyOS 0.5.0" means the same thing in every package. No change to the CSS since 0.3.1.

## 0.3.1

### Patch Changes

- Updated dependencies [e696794]
  - @ozzyos/tokens@0.5.0

## 0.3.0

### Minor Changes

- 7628260: Typography tokens and text styles.

  - Fonts per brand (`--oz-brand-font-display|heading|body|mono`). The ozzy brand uses Manrope, Inter and JetBrains Mono. Font family primitives are now named by family (`font.family.manrope|inter|jetbrains-mono|serif`); `font.family.sans` and `font.family.mono` are removed.
  - Size scale `xs`–`6xl` (12–60px, in rem), with 60px added for hero headlines, and an `extrabold` (800) weight.
  - 13 semantic text styles, named by size and role rather than HTML level: `display-lg|md`, `heading-lg|md|sm|xs`, `body-lg|md|sm`, `label-md|sm`, `overline`, `code`. Each is exposed as `--oz-text-<style>-family|size|weight|line-height|tracking|case`. Display and heading sizes are fluid (`clamp()`, 390–1280px).
  - `@ozzyos/css` adds `.oz-text-<style>` classes. Body text uses `body-md`, bare headings default to the heading styles, prose body is 16px (use `.oz-text-body-lg` for a preamble), and buttons use `label-md`.
  - Tests enforce the type rules: nothing below 12px, 12px only for `label-sm` and `overline`, body text at least 16px with line height of at least 1.5, and fluid sizes stay in rem.

### Patch Changes

- 5ae83b8: Add a README to each package so the npm pages explain installation, fonts, brand and theme setup, token usage and links to the docs.
- Updated dependencies [5ae83b8]
- Updated dependencies [7628260]
  - @ozzyos/tokens@0.4.0

## 0.2.1

### Patch Changes

- 636907a: Swap page and card surfaces so content sits on the highest-contrast surface: in light, `--oz-surface-bg` is paper and `--oz-surface-raised` is cream; in dark, `--oz-surface-bg` is cobalt and `--oz-surface-raised` is midnight. Status text (`--oz-fg-error|success|info`) is now checked against `--oz-surface-raised`. `.oz-surface-strong` paints `--oz-surface-strong`, so heavy bands stay midnight.
- Updated dependencies [88b6ef0]
- Updated dependencies [c9d23c5]
- Updated dependencies [636907a]
  - @ozzyos/tokens@0.3.0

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
