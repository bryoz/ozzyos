# @ozzyos/react

Accessible React components for OzzyOS, built on [React Aria Components](https://react-spectrum.adobe.com/react-aria/). Styling comes from [`@ozzyos/css`](https://www.npmjs.com/package/@ozzyos/css), which is a peer dependency.

```sh
npm i @ozzyos/react @ozzyos/css
```

```tsx
import '@ozzyos/css';
import { Button } from '@ozzyos/react';

export function Actions() {
  return (
    <>
      <Button onPress={save}>Save</Button>
      <Button variant="secondary" href="/docs">Read the docs</Button>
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

- `Button`: `variant` (`primary` | `secondary` | `ghost`), `size` (`sm` | `md` | `lg`), `fullWidth`, `controlState` (`enabled` | `disabled`), or `href` to render a link. `isDisabled` is deprecated; use `controlState="disabled"`.
- `TextField`: `label`, `description`, `controlState` (`enabled` | `disabled` | `readOnly` | `displayOnly`), `valueState` (`neutral` | `error`) with `valueStateMessage`, and `isRequired`. Fields that aren't required show "(optional)".
- `TextArea`: the same props as `TextField`, plus `rows` (default 3, minimum 2). Drag to resize vertically while editable. State a length limit in `description` and check it on submit.
- `CheckboxGroup` with `Checkbox` options, and `RadioGroup` with `Radio` options: the same group props as `TextField` (`label` is the legend), plus `orientation` (`vertical` default, `horizontal` for two or three short options). The group owns the value state message. Options take `value`, a label as children, an optional `description`, and `controlState="disabled"` to disable one option. Display only shows the selected labels as text.
- `Checkbox` on its own is a single yes/no (accept terms) with its own `valueState` and `valueStateMessage`. `isIndeterminate` is only for a "select all" parent.
- `Switch`: one setting that takes effect straight away. A label naming the setting as children, an optional `description`, `isSelected`/`defaultSelected`/`onChange`, and `controlState` (`enabled` | `disabled` | `readOnly` | `displayOnly`). No value states and no group: if the choice is saved on submit, use a `Checkbox`. Display only shows "On" or "Off" (change with `displayText`).
- `Select` with `SelectOption` (and `SelectSection` for groups): one choice from 5 to 15 options (2 to 4: `RadioGroup`). The same field props as `TextField`, plus `value`/`defaultValue`/`onChange` (the option's `id`, or `null`), `name` and `placeholder` (only when there's no safe default). Options are plain text. `presentation`: `auto` (default) opens the phone's own picker when the main input is touch, `(hover: none) and (pointer: coarse)`, and our list otherwise; `native` and `custom` force one. The server renders our list; touch devices switch after hydration. An optional Select should offer a "No preference" option. Read only shows the value in a read-only field that never opens; display only shows it as text.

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
