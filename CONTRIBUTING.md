# Contributing to OzzyOS

## Conventions

- **States** follow one model everywhere:
  - Control state: `enabled | disabled | readOnly | displayOnly`.
  - Value state: `neutral | error`.
  - Visual state: `hovered` (set by the browser). Additional states: `focused`, `required`.
  - The names line up: prop `controlState="readOnly"` → `data-control-state="read-only"` → token `field/surface/read-only` → Figma `Control state=Read only`.
- Fields that aren't required show "(optional)".
- Components stay generic: no brand-specific variants.
- Descriptions are linked with `aria-describedby` and kept out of the accessible name.
- Reuse: `field/*` tokens for anything that looks like a field, `choice/*` for selected colours, `packages/react/src/field/field.tsx` and `src/choice/choice.tsx`.
- Examples use dowlsoft.com.

## Adding a component

1. **Proposal:** duplicate "Template · Component doc" from the Figma **Templates** page to a new page, "Name (proposal)", with the status set to Proposal. Every doc page has the same sections, in this order:
   - 01 Usage: Do and Don't cards, naming the alternative.
   - 02 Anatomy: a light mode anatomy card.
   - 03 States: a Light mode panel and a Dark mode panel.
   - Topics specific to the component, if any (variants, layout, touch devices). Add a Dark mode panel only when the point depends on the mode.
   - Tokens, then Decisions: numbered Decision cards.

   Build headers, section headers and cards from the doc components on the **Doc components** page; don't restyle them on the page.
2. **Approval** from the owner before any code.
3. **Code:**
   - Tokens, CSS, React and tests (keyboard, every state, axe).
   - Stories: Default, AllStates (with `allModes`) and ForcedColors.
   - README updates and a changeset.
   - **Built-in words:** any word the component shows on its own (not one the app passes in) goes in `packages/react/src/provider/messages.ts`, its English in `packages/react/messages/en.json` and its entry in `builtInWords`. Read it with `useOzMessages()`; never type the word into the component. A test fails if a word is missing, unused or typed in.
   - **`packages/react/AGENTS.md`:** add the component, and any Figma component that isn't a component in code. A test fails if an export is missing.
4. **A pull request.** The owner merges.
5. **Figma:**
   - Variables in the Component collection.
   - A "↳ Name" library page from "Template · Library page": the library header, then the component sets in rows, then Preview · Light and Preview · Dark side by side. Every colour and size in its component sets uses a variable, and property names match the props (see the table in `packages/react/AGENTS.md`).
   - **A code-first description on every component** (see below).
6. **Rename the doc page** to "Name" and set its status to Agreed ("AGREED · REVISION n · IN CODE").

## Figma component descriptions

AI tools read a component's description when they turn a design into code. Figma's design-to-code output includes it and tells the tool to follow it. Write every description in this order:

1. `Name — code: <Component requiredProp> from @ozzyos/react.` What it renders and what it's for.
2. `Figma → code:` each property and its prop, with every value mapping (for example `Read only = readOnly`).
3. Anything the tool might get wrong, such as a nested instance that isn't a separate component.
4. `Design only, never pass as props: Visual state and Focused (the browser sets them).`
5. When not to use it, and what to use instead.

A Figma component with no component in code (such as Select list or Backdrop) says so, and names the code that renders it.

Describe only the component itself. Don't document a sibling component's variant on this page: Button's link variant lives with Button, and Link's button variant with Link.

**Code Connect** would map components to code directly, but it needs a Figma Organization or Enterprise plan. Until then, the descriptions and `packages/react/AGENTS.md` do that job.
