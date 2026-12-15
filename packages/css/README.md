# @ozzyos/css

The OzzyOS stylesheet: design tokens as CSS variables, plus a reset, typography (`.oz-text-*`), long-form content (`.oz-prose`), layout helpers, buttons (`.oz-button`), links (`.oz-link`), fields (`.oz-field`) checkboxes and radios (`.oz-choice`) and switches (`.oz-switch`). No framework required.

```sh
npm i @ozzyos/css
```

```ts
import '@ozzyos/css';
```

```html
<html data-brand="ozzy" data-theme="light">
  <h1 class="oz-text-heading-lg">Billing</h1>
  <p>Invoices go to the address below.</p>
  <a class="oz-button" href="/settings">Update billing</a>
</html>
```

Links: a bare `<a>` already gets the link look. Add `.oz-link--standalone` for a link on its own line, `.oz-button` to make a link look like a button, or `.oz-link` to make a `<button>` look like a link. The element follows what it does: `<a>` goes somewhere, `<button>` does something, whatever it looks like.

```html
<p>Read our <a href="/privacy">privacy notice</a>. <button class="oz-link" type="button">Show details</button></p>
<a class="oz-link oz-link--standalone" href="/orders">View all orders</a>
<a class="oz-button" href="/start">Get started</a>
```

- `data-brand` picks the brand (default `ozzy`); `data-theme` is `light` (default) or `dark`.
- Use the semantic tokens in your own CSS: `var(--oz-surface-raised)`, `var(--oz-fg-muted)`, `var(--oz-focus)` and so on. Avoid `--oz-color-*` primitives.
- Everything sits in cascade layers (`oz.*`), so your unlayered CSS overrides it without specificity fights.

Without a build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ozzyos/css@0.17/dist/ozzyos.css" />
```

Individual layers are available too, e.g. `@ozzyos/css/button.css`.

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

Checkbox in plain HTML (radios add `.oz-choice--radio` and draw `<circle class="oz-choice__dot" cx="10" cy="10" r="4"/>`):

```html
<label class="oz-choice">
  <input class="oz-choice__input" type="checkbox" name="terms">
  <span class="oz-choice__control" aria-hidden="true">
    <svg class="oz-choice__mark" viewBox="0 0 20 20"><path class="oz-choice__check" d="M5 10.5 8.5 14 15 6.5"/><path class="oz-choice__dash" d="M5 10h10"/></svg>
  </span>
  <span class="oz-choice__text"><span class="oz-choice__label">I accept the terms</span></span>
</label>
```

Switch in plain HTML:

```html
<label class="oz-choice oz-switch">
  <input class="oz-choice__input" type="checkbox" role="switch" name="emails">
  <span class="oz-switch__track" aria-hidden="true">
    <span class="oz-switch__thumb"><svg class="oz-switch__check" viewBox="0 0 16 16"><path d="M4.5 8 7 10.5 11.5 5.5"/></svg></span>
  </span>
  <span class="oz-choice__text"><span class="oz-choice__label">Email notifications</span></span>
</label>
```

Select in plain HTML is the native version: a real `<select>` styled as a field. (The React `<Select>` adds our list for mouse and keyboard, styled by `.oz-select__popover` and `.oz-option`.)

```html
<div class="oz-field oz-select" data-presentation="native">
  <label class="oz-field__label" for="speed">Delivery speed</label>
  <span class="oz-select__control">
    <select class="oz-field__input oz-select__trigger" id="speed" name="speed">
      <option value="standard">Standard</option>
      <option value="express">Express</option>
    </select>
    <svg class="oz-icon oz-icon--sm oz-select__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </span>
</div>
```

Form in plain HTML:

```html
<form class="oz-form" novalidate>
  <div class="oz-form-summary" tabindex="-1" role="group" aria-labelledby="summary-title">
    <h2 class="oz-form-summary__title" id="summary-title">There’s a problem</h2>
    <ul class="oz-form-summary__list"><li><a class="oz-form-summary__link" href="#email">Enter an email address</a></li></ul>
  </div>
  <fieldset class="oz-form-section">
    <legend class="oz-form-section__legend">Contact details</legend>
    <!-- fields -->
  </fieldset>
  <div class="oz-form-actions">
    <button class="oz-button" type="submit">Continue</button>
    <button class="oz-button oz-button--secondary" type="button">Back</button>
  </div>
</form>
```

Moving focus to the summary after a failed submit is up to your script.

Dialog in plain HTML: the classes style a native `<dialog>` opened with `showModal()`, which makes the page inert and handles Escape. Focus, the backdrop click and motion are up to your script; the React `Dialog` does them for you.

```html
<dialog class="oz-dialog" aria-labelledby="rename-title" aria-describedby="rename-desc">
  <div class="oz-dialog__header">
    <div class="oz-dialog__heading">
      <h2 class="oz-dialog__title" id="rename-title">Rename project</h2>
      <p class="oz-dialog__description" id="rename-desc">The new name shows everywhere straight away.</p>
    </div>
    <button class="oz-dialog__close" aria-label="Close"><svg class="oz-icon oz-icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg></button>
  </div>
  <div class="oz-dialog__body"><!-- fields --></div>
  <div class="oz-form-actions">
    <button class="oz-button">Save</button>
    <button class="oz-button oz-button--secondary">Cancel</button>
  </div>
</dialog>
```
