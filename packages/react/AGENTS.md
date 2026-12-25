# OzzyOS React: rules for AI tools

You're building UI with `@ozzyos/react`, perhaps from a Figma design. Follow these rules. The full API is in each component's TypeScript types and in Storybook.

## Always

- Import components from `@ozzyos/react`, and the styles once with `import '@ozzyos/css'`. Set `data-brand` and `data-theme` on `<html>`.
- Use an OzzyOS component whenever one exists. Don't rebuild one from `<div>`s, and don't copy the class names or styles that Figma's design-to-code output gives you.
- For anything else, style with the semantic CSS variables (`--oz-surface-*`, `--oz-fg-*`, `--oz-border-*`, `--oz-space-*`, `--oz-radius-*`, `--oz-focus`). Never use raw colours, raw sizes or the `--oz-color-*` primitives.
- For a block of featured content on the brand colour (hero, date block, cover art), add `className="oz-surface-spotlight"` to its container and use Button, Link and Text as usual inside it. One per view: show any other featured items on page surfaces. Never put fields, Badge, Alert or Tooltip inside one.
- For type, use `<Text>`: `tag` for meaning, `variant` for the look: `<Text variant="heading-md" tag="h2">`. In plain HTML, an `oz-text-*` class does the same.
- Wrap the app once in `<OzProvider>`. Don't pass `closeLabel`, `cancelLabel`, `errorSummaryTitle`, `newTabLabel` or `displayText` just to translate: put the language in the provider (see Language and routing).

## Reading a Figma design

Each Figma component's description starts with the code to use, then maps its properties to props. Read it. In short:

| Figma property | Prop |
|---|---|
| `Label` | `label` on fields and groups, `children` on Button, Link, Checkbox, Radio and Switch |
| `Legend` | `label` on CheckboxGroup and RadioGroup, `legend` on FormSection |
| `Description` (when shown) | `description` |
| `Optional = False` | `isRequired` (fields that aren't required show "(optional)" by themselves) |
| `Value state message` | `valueStateMessage` |
| `Control state = Enabled / Disabled / Read only / Display only` | `controlState="enabled" / "disabled" / "readOnly" / "displayOnly"` |
| `Value state = Neutral / Error` | `valueState="neutral" / "error"` |
| `variant`, `size`, `Size`, `Orientation` | the same prop, lower case |
| Alert `Tone = Error …` / `Show title`, `Show action`, `Dismissible` | `tone="error" …` / `title`, `action`, `onDismiss` |
| Card `Padding = MD …` | `padding="md" …` |
| Post preview `Orientation` / `Surface` / `Show media`, `Show description`, `Show meta`, `Show action` | `orientation` / `surface` / `media`, `description`, `meta`, `action` |
| Badge `Tone = Success …` / `Show icon` | `tone="success" …` / `showIcon` |
| Disclosure `Expanded` / `Control state = Disabled` / `Title` | `defaultExpanded` / `controlState="disabled"` / `title`; add `headingLevel` to fit the page outline |
| Menu item `Tone = Destructive` / `Show icon` / `Show description` / `Control state = Disabled` | `tone="destructive"` / `icon={IconX}` / `description` / `controlState="disabled"` |
| Text `Variant = Heading L …` / `Tag` / `Tone` | `variant="heading-lg" …` / `tag` / `tone` |
| `Visual state`, `Focused` | **No prop.** The browser sets them. Never pass them. |

These Figma components aren't components in code. Don't build them:

| Figma | Code |
|---|---|
| Option | `<SelectOption id>` inside a `<Select>` |
| Select list | rendered by `<Select>` |
| Error summary | `<Form errorSummary errors={…}>` |
| Bottom sheet | a `<Dialog>`; it becomes a sheet below 30rem |
| Dialog close button, Backdrop | added by `<Dialog>` and `<AlertDialog>` |
| Tab list | `<TabList aria-label>` inside `<Tabs>`; each Tab is a `<Tab id>`. Tab `Selected = True` → `defaultSelectedKey` on `Tabs`. Draw the panel as a `<TabPanel id>` with the same id |

## Link or Button

- **It goes somewhere** (another page or URL): `<Link href>`. It renders an `<a>`.
  - In text: `<Link href="/privacy">privacy notice</Link>`.
  - On its own line: `<Link href="/orders" variant="standalone">`.
  - Looks like a button: `<Link href="/start" variant="button" buttonVariant="primary" size="md">`. In Figma this is a Link with a Button drawn inside it. Output one `<Link>`, never a `<Button>` inside a `<Link>`.
- **It does something on this page** (submit, open, save, show more): `<Button onPress>`. It renders a `<button>`.
  - Looks like a link: `<Button variant="link" onPress>Show details</Button>`.
- Button has no `href`. A link that looks like a button is `<Link variant="button">`.

## Choosing a component

| Need | Use |
|---|---|
| A heading | `<Text variant="heading-md" tag="h2">`: pick `tag` from the page outline, `variant` from the design. A heading look always needs an h tag |
| Body copy, captions, small print | `<Text>` (a `<p>` in body-md); `tone="muted"` for secondary text. Don't hand-write `<p className="oz-text-…">` in React |
| Short text | `TextField` |
| Long text | `TextArea` |
| Agree to one thing | `Checkbox` on its own |
| Pick several | `CheckboxGroup` |
| Pick one of 2 to 4 | `RadioGroup` |
| Pick one of 5 to 15 | `Select` with `SelectOption`s; group them with `SelectSection title` |
| A setting that applies straight away | `Switch` |
| A form | `Form`, with `FormSection` for groups and `FormActions` for the buttons |
| A task on top of the page | `Dialog` inside a `DialogTrigger`; `variant="drawer"` for a side panel |
| Confirm one action | `AlertDialog` |
| An icon beside a label | `<Icon icon={IconCheck} />` (decorative). Only an icon that stands alone gets `label` |
| A box that groups content (a summary, a settings group, a player) | `<Card>…</Card>`. Any content inside; Card adds no heading or actions. `padding` `md` (default), `lg` or `none` (media to the edges); `as="section"` with `aria-labelledby` for a page section, `as="li"` in a `<ul>`. Never clickable, and no Card inside a Card |
| A preview of a post, episode or event that links to it (feeds, search results) | Blog set (see Component sets): `<PostPreview href="…" title="…" eyebrow="News · 12 Dec" description="…" meta="4 min read" media={<img src="…" alt="" />} />`. The title is the only link and covers the preview; `headingLevel` (default 3); `orientation="horizontal"` for lists; `surface="plain"` for dense lists; one `action` at most. In a list: a `<ul>` with `as="li"`. Never wrap a Card in a link yourself |
| A short status ("Paid", "Overdue") | `<Badge tone="success">Paid</Badge>`; `showIcon` for the tone's icon. Read-only: never a button, link or filter, and no counters |
| A message about the page or a task ("Payment failed", "Trial ends in 3 days") | `<Alert tone="warning" title="…">Body</Alert>`. `announce` only when it appears after an action. One `action` at most (a Link or ghost Button); `onDismiss` for a dismiss button. Not for field errors (on the field), a failed submit (Form's error summary) or a brief "Saved" |
| An icon-only control | `<Button aria-label="Copy link"><Icon icon={IconCopy} /></Button>`, never an Icon in a clickable div |
| Secondary actions behind a button (Edit, Duplicate, Delete) | `<MenuTrigger><Button aria-label="More actions">…</Button><Menu onAction={…}><MenuItem id="edit">Edit</MenuItem>…</Menu></MenuTrigger>`. `MenuSection title` for groups, `MenuSeparator` between them, `tone="destructive"` for Delete (still confirm with an AlertDialog). Actions only: a saved choice is a `Select`, page navigation is links |
| Content most people can skip (FAQs, advanced settings), or a long page in named sections | `<DisclosureGroup><Disclosure id="refunds" title="How do refunds work?">…</Disclosure>…</DisclosureGroup>`; a single `Disclosure` on its own is fine. `headingLevel` (default 3) to fit the outline. Not for required fields, errors or navigation (Tabs or links) |
| A label on hover or focus (names an icon-only button, or shows a cut-short label in full) | `<TooltipTrigger><Button aria-label="Copy link">…</Button><Tooltip>Copy link</Tooltip></TooltipTrigger>`. Plain text matching the `aria-label`. Never the only place for information (touch has no hover), never on a disabled control, no links or buttons inside |
| Views of one thing on one page (2 to 6) | `Tabs` with a `TabList aria-label` of `Tab id`s and one `TabPanel id` per tab. Not for page navigation (Links) or steps |

## Component sets

Specialist components are in sets, each with its own entry point and stylesheet. Import a set's components from it, never from `@ozzyos/react`, and add its stylesheet once after `@ozzyos/css`.

- **Blog** (posts, podcast episodes, events): `import { PostPreview } from '@ozzyos/react/blog'` and `import '@ozzyos/css/blog'`. `PostPreview` from `@ozzyos/react` is deprecated (removed in 0.24.0).

A set's components build on core ones; use core components inside them as usual.

## Icons

- Import the component and the icon data: `import { Icon, IconChevronDown } from '@ozzyos/react'`. Pass data, never a name string.
- Icons take the colour of the text around them. There's no colour prop; don't set `fill` or `stroke`.
- `size`: `sm` (16), `md` (20, default) or `lg` (24). `animation`: `spin` (loaders), `draw` (once, on success), `rotate` (open and closed) or `pulse`. Don't animate for decoration.
- Figma `Icon / name` → the matching `Icon` export. Don't paste the SVG from Figma's code output.
- The set: `IconAlertCircle`, `IconAlertTriangle`, `IconArrowRight`, `IconCheck`, `IconCheckCircle`, `IconChevronDown`, `IconChevronLeft`, `IconChevronRight`, `IconChevronUp`, `IconClose`, `IconCopy`, `IconExternalLink`, `IconInfo`, `IconLoader`, `IconMenu`, `IconMinus`, `IconMoreHorizontal`, `IconPlus`, `IconSearch`. If none fits, ask for one to be added to `packages/css/icons`; don't draw a new SVG inline.

## Forms

- Pass errors by field name: `<Form errors={{ email: 'Enter an email address' }}>`. Give each field a `name`.
- Switch a whole form between edit and view with `controlState` on the `Form`.
- Don't disable the submit button to show errors. Validate on submit.

## Language and routing

- `<OzProvider locale="fr-FR" messages={fr} navigate={router.push}>` at the root. It renders nothing.
- `messages` translates the components' built-in words: `optional`, `close`, `cancel`, `errorSummaryTitle`, `opensInNewTab`, `on`, `off`. The English list ships as `@ozzyos/react/messages/en.json`; `builtInWords` says where each appears. A missing word falls back to English.
- A component prop wins over the provider, for one-off wording.
- `useOzMessages()` gives your own components the same words, so "(optional)" matches everywhere. `enMessages` is the English list.
- Set `lang` and `dir` on `<html>` yourself, on the server. `navigate` (and `useHref`) connect `Link` to the router.

## Example

```tsx
import { Button, Form, FormActions, FormSection, Link, Select, SelectOption, TextField } from '@ozzyos/react';

<Form errors={errors} errorSummary onSubmit={save}>
  <FormSection legend="Contact">
    <TextField name="email" label="Email address" type="email" isRequired />
    <Select name="country" label="Country">
      <SelectOption id="nz">New Zealand</SelectOption>
      <SelectOption id="au">Australia</SelectOption>
      {/* … 5 to 15 options in all */}
    </Select>
  </FormSection>
  <p>Read our <Link href="https://dowlsoft.com/privacy">privacy notice</Link>.</p>
  <FormActions>
    <Button type="submit">Save</Button>
    <Button variant="secondary" onPress={cancel}>Cancel</Button>
  </FormActions>
</Form>
```
