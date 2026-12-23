# @ozzyos/react

Accessible React components for OzzyOS, built on [React Aria Components](https://react-spectrum.adobe.com/react-aria/). Styling comes from [`@ozzyos/css`](https://www.npmjs.com/package/@ozzyos/css), which is a peer dependency.

```sh
npm i @ozzyos/react @ozzyos/css
```

```tsx
import '@ozzyos/css';
import { Button, Link } from '@ozzyos/react';

export function Actions() {
  return (
    <>
      <Button onPress={save}>Save</Button>
      <Link variant="button" buttonVariant="secondary" href="/docs">Read the docs</Link>
      <Button variant="ghost" size="sm" aria-label="Close">×</Button>
    </>
  );
}
```

- Requires React 18 or later.
- Components are marked `"use client"` for the Next.js App Router.
- Every component requires an accessible name; TypeScript enforces it (an icon-only button must have `aria-label`).
- Set the brand and theme on `<html>`: `data-brand="ozzy" data-theme="light"`.

Components:

- `OzProvider`: wrap your app once. `locale` (passed to React Aria, so its own words, formats and keyboard direction follow it), `messages` (the components' built-in words in your language; any word left out stays English) and optionally `navigate` and `useHref` (connect `Link` to your router). It renders nothing; without it everything is English. A component's own prop, such as `closeLabel`, still wins. Set `lang` and `dir` on `<html>` yourself. `useOzMessages()` gives your own components the same words.
  - The built-in words: `optional`, `close`, `cancel`, `errorSummaryTitle`, `opensInNewTab`, `on`, `off`. The English list ships as `@ozzyos/react/messages/en.json`, ready for a translation tool; Storybook's Foundations › Built-in words says where each appears.

- `Button`: an action, always a `<button>`. `variant` (`primary` | `secondary` | `ghost` | `link`), `size` (`sm` | `md` | `lg`), `fullWidth`, `controlState` (`enabled` | `disabled`). `variant="link"` looks like an inline link, for an action inside text such as "Show details". For navigation, use `<Link variant="button">`.
- `Link`: navigation, always an `<a>` with a required `href`. `variant` `inline` (default, takes the size of the text around it), `standalone` (a link on its own line) or `button` (looks like a Button, with `buttonVariant`, `size` and `fullWidth`). Text links are always underlined; links have no disabled state. `target="_blank"` adds an arrow, "(opens in new tab)" for screen readers (change with `newTabLabel`) and `rel="noopener noreferrer"`. Client-side routing works through React Aria's `RouterProvider`.
- `Text`: headings, body copy, labels and small print. `variant` sets the look (`display-lg`, `display-md`, `heading-lg` … `heading-xs`, `body-lg`, `body-md`, `body-sm`, `label-md`, `label-sm`, `overline`, `code`; default `body-md`). `tag` sets the element for the page outline and SEO (`p` default, `span`, `div`, `h1`–`h6`, `label`, `code`); neither is inferred from the other. A heading look needs an h tag. `tag="label"` requires `htmlFor`. `tone` (`default` | `muted` | `error` | `success`) uses the fg colours; with none, text inherits its colour. No margins, no truncation. `lang` and `dir` pass through. An h tag fills a React Aria `title` slot (a dialog's title); `slot="description"` links a description.
- `TextField`: `label`, `description`, `controlState` (`enabled` | `disabled` | `readOnly` | `displayOnly`), `valueState` (`neutral` | `error`) with `valueStateMessage`, and `isRequired`. Fields that aren't required show "(optional)".
- `TextArea`: the same props as `TextField`, plus `rows` (default 3, minimum 2). Drag to resize vertically while editable. State a length limit in `description` and check it on submit.
- `CheckboxGroup` with `Checkbox` options, and `RadioGroup` with `Radio` options: the same group props as `TextField` (`label` is the legend), plus `orientation` (`vertical` default, `horizontal` for two or three short options). The group owns the value state message. Options take `value`, a label as children, an optional `description`, and `controlState="disabled"` to disable one option. Display only shows the selected labels as text.
- `Checkbox` on its own is a single yes/no (accept terms) with its own `valueState` and `valueStateMessage`. `isIndeterminate` is only for a "select all" parent.
- `Switch`: one setting that takes effect straight away. A label naming the setting as children, an optional `description`, `isSelected`/`defaultSelected`/`onChange`, and `controlState` (`enabled` | `disabled` | `readOnly` | `displayOnly`). No value states and no group: if the choice is saved on submit, use a `Checkbox`. Display only shows "On" or "Off" (change with `displayText`).
- `Select` with `SelectOption` (and `SelectSection` for groups): one choice from 5 to 15 options (2 to 4: `RadioGroup`). The same field props as `TextField`, plus `value`/`defaultValue`/`onChange` (the option's `id`, or `null`), `name` and `placeholder` (only when there's no safe default). Options are plain text. `presentation`: `auto` (default) opens the phone's own picker when the main input is touch, `(hover: none) and (pointer: coarse)`, and our list otherwise; `native` and `custom` force one. The server renders our list; touch devices switch after hydration. An optional Select should offer a "No preference" option. Read only shows the value in a read-only field that never opens; display only shows it as text.
- `Icon` with the `Icon*` data exports (`IconCheck`, `IconChevronDown`, …): a stroke drawing that takes the text colour around it. `icon` (required), `size` (`sm` 16 | `md` 20 default | `lg` 24), `animation` (`spin` | `draw` | `rotate` | `pulse`; still under reduced motion, except `spin`, which pulses slowly) and `label` (only for an icon that stands alone: gives it `role="img"`; otherwise it's `aria-hidden`). No colour prop. Without React, use the sprite `@ozzyos/css/icons.svg` with `.oz-icon` classes.
- `Badge`: a short, read-only status label ("Paid", "Overdue"). `tone` (`neutral` default | `info` | `success` | `warning` | `error`) and `showIcon` (the tone's icon; ignored for neutral). A `<span>`: never interactive and no counters. The word carries the meaning, so colour is never the only signal.
- `Card`: a raised surface that holds any content. `padding` (`md` default | `lg` | `none`, for media that runs to the edges; the corners clip it) and `as` (`div` default | `section`, named with `aria-labelledby` | `article` | `li` inside a `<ul>`). Other HTML attributes pass through. Never interactive: no href, onPress or hover. Don't put a Card inside a Card.
- `Alert`: a message in the page about the page or a task. `tone` (`info` default | `success` | `warning` | `error`, each with a fixed icon), `title` (with `headingLevel` 2–6 to make it a heading), `children` (the body), `action` (one Link or ghost Button), `onDismiss` (shows a dismiss button named by `closeLabel`; the app removes the Alert, and focus moves to the next focusable element) and `announce` (`role="status"`, or `role="alert"` for an error; leave it off for an Alert present on load). Not for field errors, Form's error summary or toasts.
- `TooltipTrigger` and `Tooltip`: a short text label on hover (after 600ms) or keyboard focus (at once), mostly to name an icon-only button. Put one focusable trigger and one `Tooltip` inside `TooltipTrigger`. `Tooltip` takes plain text and `placement` (`top` default; it flips to stay on screen). Escape, blur or the pointer leaving closes it, and the pointer can move onto it. Never the only place for information, because touch has no hover; never on a disabled control. `TooltipTrigger` passes `delay`, `isDisabled`, `isOpen`/`defaultOpen` and `onOpenChange` to React Aria.
- `MenuTrigger`, `Menu`, `MenuItem`, `MenuSection` and `MenuSeparator`: a list of actions that opens from a `Button`. `Menu` takes `onAction` (the item's `id`) and `placement` (`bottom start` default). `MenuItem` takes a plain-text label as children, `id`, an optional `description`, `icon` (16px; all items in a group or none), `tone` (`default` | `destructive`), `controlState` (`enabled` | `disabled`) and `href` (renders a link). `MenuSection` takes a `title`. Arrow keys and type-ahead move, Enter runs the item and closes the menu, Escape closes it; focus returns to the button. Actions only: no selection and no submenus. The popover and items match Select's list.
- `Disclosure` and `DisclosureGroup`: a heading with a button that shows or hides the content under it; several in a `DisclosureGroup` make an accordion. `Disclosure` takes `title` (the trigger label), `headingLevel` (2–6, default 3), `children` (the panel), `defaultExpanded` or `isExpanded`/`onExpandedChange`, `controlState` (`enabled` | `disabled`) and an `id` inside a group. `DisclosureGroup` allows several open items unless `allowsMultipleExpanded={false}`, and takes `defaultExpandedKeys` or `expandedKeys`/`onExpandedChange`. Closed panels use `hidden="until-found"`, so find-in-page opens them. Only the chevron turns; panels don't animate their height. Not for required fields, errors or navigation.
- `Tabs` with `TabList`, `Tab` and `TabPanel`: views of one thing on one page, 2 to 6 tabs. `TabList` needs `aria-label` or `aria-labelledby`; each `Tab id` matches a `TabPanel id`. The first tab is selected by default; use `defaultSelectedKey`, or `selectedKey` and `onSelectionChange` to keep it in the URL. Arrow keys move and select (`keyboardActivation="manual"` when a panel is slow to load). A `Tab` takes `controlState` (`enabled` | `disabled`); prefer leaving a tab out. Horizontal only; on narrow screens the list scrolls sideways and keeps the selected tab in view. Labels are plain text.

- `Form`: a thin wrapper on React Aria `Form` that keeps no values; use your own state or React Hook Form. One column, at most `form/max-width` (40rem).
  - `controlState` applies to every field inside, to switch a whole form between edit (`enabled`) and view (`displayOnly`). A field can be more restrictive than its form, never less. A lone `Checkbox` has no text form, so it shows as read only.
  - `errors`: messages by field `name` (`{ email: 'Enter an email address' }`). That field shows the error state and message. Errors only show on enabled fields; a field's own `valueState` still works.
  - On a submit that ends with errors, focus moves to the error summary, or to the first field in error in page order. It never moves on blur or while typing. Errors that arrive later (from a server) still move focus, unless the person has started typing.
  - `errorSummary`: "There’s a problem" (change with `errorSummaryTitle`) above the form after a failed submit, one link per error in page order. Recommended for forms with more than one section or more than five fields.
- `FormSection`: a fieldset with a `legend` and an optional `description` (linked with `aria-describedby`).
- `FormActions`: the buttons, primary first. Below 30rem they stack full width, primary on top.

```tsx
const [errors, setErrors] = useState<FormErrors>({});

<Form errors={errors} errorSummary onSubmit={(e) => { e.preventDefault(); setErrors(validate(new FormData(e.currentTarget))); }}>
  <FormSection legend="Contact details">
    <TextField label="Email address" name="email" type="email" isRequired />
  </FormSection>
  <FormActions>
    <Button type="submit">Continue</Button>
    <Button variant="secondary">Back</Button>
  </FormActions>
</Form>
```

With React Hook Form, pass its errors through and let the Form move focus: `useForm({ shouldFocusError: false })`, then `errors={Object.fromEntries(Object.entries(formState.errors).map(([name, e]) => [name, e?.message]))}`. Register each field with `name` so the Form can find it.

- `Dialog` inside `DialogTrigger` (after the button that opens it), or controlled with `isOpen`/`onOpenChange`. Always modal: the page behind is inert and doesn't scroll.
  - `title` (required; names it) and an optional `description` (linked with `aria-describedby`). `children` is the body, which scrolls while the header and footer stay put. `actions` are the footer buttons, primary first; `<Button slot="close">` closes the dialog. Either can be a function of `{ close }`.
  - `variant`: `dialog` (centred; a bottom sheet below 30rem) or `drawer` (a full-height sheet from the inline-end edge; full screen below 30rem). `size` for a dialog: `sm` 25rem, `md` 35rem (default), `lg` 50rem.
  - Closes with the close button (`closeLabel`, default "Close"), Escape, or a backdrop click; `isDismissable={false}` turns the backdrop off.
  - Focus moves to the first field, or to the dialog when there's none, stays inside, and returns to the trigger. A `Form` inside works as on a page. One dialog at a time; only an `AlertDialog` may open on top of one.
- `AlertDialog`: confirms something that can't be undone. `title` asks the question, `description` says what happens, `confirmLabel` names the action ("Delete project", not "OK"), `onConfirm`. No close button and the backdrop doesn't close it; Escape cancels; focus starts on Cancel (`cancelLabel`).

```tsx
<DialogTrigger>
  <Button>Rename project</Button>
  <Dialog
    title="Rename project"
    description="The new name shows everywhere straight away."
    actions={<><Button slot="close" onPress={save}>Save</Button><Button variant="secondary" slot="close">Cancel</Button></>}
  >
    <TextField label="Project name" name="name" isRequired />
  </Dialog>
</DialogTrigger>

<DialogTrigger>
  <Button variant="secondary">Delete project</Button>
  <AlertDialog title="Delete “dowlsoft.com relaunch”?" description="You can’t undo this." confirmLabel="Delete project" onConfirm={remove} />
</DialogTrigger>
```

```tsx
<Select label="Delivery speed" isRequired defaultValue="standard" onChange={setSpeed}>
  <SelectOption id="economy">Economy</SelectOption>
  <SelectOption id="standard">Standard</SelectOption>
  <SelectOption id="express">Express</SelectOption>
  <SelectOption id="next-day">Next day</SelectOption>
  <SelectOption id="collect">Collect in store</SelectOption>
</Select>

<TextField
  label="Email address"
  description="We'll only use this to send your receipt."
  isRequired
  valueState={error ? 'error' : 'neutral'}
  valueStateMessage={error}
/>
```

```tsx
<RadioGroup label="Delivery speed" isRequired>
  <Radio value="standard" description="3–5 working days. Free.">Standard</Radio>
  <Radio value="express">Express</Radio>
</RadioGroup>
```

States follow one model in every component: control, value, visual and additional states, with the same names in Figma, props, `data-*` attributes and tokens. See *Foundations › UI element states* in the docs.

## Component sets

Specialist components live in component sets, beside the core components. Each set has its own entry point and stylesheet, so an app only takes the sets it uses. Sets build on core and are versioned apart from it: the 1.0 promise covers core only.

```tsx
import '@ozzyos/css';
import '@ozzyos/css/blog';
import { PostPreview } from '@ozzyos/react/blog';
```

**Blog** (`@ozzyos/react/blog`, `@ozzyos/css/blog`): posts, podcast episodes and events.

- `PostPreview`: a preview of one post, episode or event that links to it, built on Card. `href` and `title` (required; the title is a heading at `headingLevel`, default 3, holding the only link, whose overlay makes the whole preview clickable), `eyebrow`, `description`, `meta`, `media` (an `<img alt="">`, cover art or a Spotlight date block) with `mediaRatio` (`16/9` default | `1/1` | `3/4`), `orientation` (`vertical` default | `horizontal`, which stacks below 24rem of its own width), `surface` (`raised` default | `plain`), one `action` at most (it stays its own target) and `as` (`article` default | `div` | `li`). Hover underlines the title and darkens the edge; nothing moves. Focus rings the whole preview.

## Fonts

The CSS names the brand fonts but doesn't include them. For the ozzy brand:

```sh
npm i @fontsource-variable/manrope @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

```ts
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
```

## Links

- Getting started, theming and token guide: [github.com/bryoz/ozzyos](https://github.com/bryoz/ozzyos#getting-started)
- Component docs: [storybook.bryanmcdowall.com](https://storybook.bryanmcdowall.com/)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

MIT licence.

## Deprecations

When a prop is retired, it's deprecated first and removed later, never in the same release:

- A deprecated prop keeps working. Your editor strikes it through and says what to use instead and the version that removes it ("Removed in 0.16.0"). In development, the console warns once.
- It's removed at least two minor releases after it was deprecated, in a release whose changelog lists it under **Removed**, with the replacement.
- Currently deprecated: `PostPreview` from `@ozzyos/react` and `@ozzyos/react/post-preview`. It moved to the Blog set: import it from `@ozzyos/react/blog`, with `@ozzyos/css/blog`. Removed in 0.24.0. Until then its styles are in both stylesheets. Removed in 0.17.0: `Button` `href` (use `<Link href variant="button">`).
