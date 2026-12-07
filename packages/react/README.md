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

Components: `Button` (`variant`: `primary` | `secondary` | `ghost`, `size`: `sm` | `md` | `lg`, `fullWidth`, or `href` to render a link). More are on the way; see the docs for every state.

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
