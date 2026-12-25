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
   - Stories: Default, AllStates (with `allModes`), ForcedColors and Reflow (`{ ...Default, ...reflow }`: 320 px, fails on sideways overflow). A component that animates also has ReducedMotion (`...reducedMotion`). Both helpers are in `apps/storybook/.storybook/preferences.jsx`.
   - README updates and a changeset.
   - Run `pnpm -s build`, `pnpm -s lint` and `pnpm -s test` before the PR. `test` includes the Storybook browser tests (every story's play function and axe), which CI and Chromatic run too.
   - **Built-in words:** any word the component shows on its own (not one the app passes in) goes in `packages/react/src/provider/messages.ts`, its English in `packages/react/messages/en.json` and its entry in `builtInWords`. Read it with `useOzMessages()`; never type the word into the component. A test fails if a word is missing, unused or typed in.
   - **`packages/react/AGENTS.md`:** add the component, and any Figma component that isn't a component in code. A test fails if an export is missing.
   - **Screen reader checks:** add the component to `docs/screen-reader/checks.json`: at least two checks, each naming a story, what to do and what you should hear. They show at the end of its Storybook docs page. A test fails if a component page has none.
4. **A pull request.** The owner merges.
5. **Figma:**
   - Variables in the Component collection.
   - A "↳ Name" library page from "Template · Library page": the library header, then the component sets in rows, then Preview · Light and Preview · Dark side by side. Every colour and size in its component sets uses a variable, and property names match the props (see the table in `packages/react/AGENTS.md`).
   - **A code-first description on every component** (see below).
6. **Screen reader results:** before the release that ships it, the owner runs the checks with each target on Accessibility / Screen readers and records them (Accessibility / Record results) in `docs/screen-reader/results.json`. Do the same for a component whose behaviour, markup or wording changes. From 1.0.0 a test fails without them.
7. **Rename the doc page** to "Name" and set its status to Agreed ("AGREED · REVISION n · IN CODE").
8. **Update `docs/PLAN.md`:** move the component out of "Next up" and into "Shipped".
9. **A Lab summary** in the PR description, for the Portfolio Lab: what the component is for, its key decisions in one line each, the Storybook and Figma page names, and the release it ships in. Paste it into the portfolio session as it is.
10. **A workflow log entry** in the Lab summary, and copied into `docs/WORKFLOW-LOG.md` once the PR merges: the PR's commits and lines changed, the fixes after the first commit, the owner's hours, what the owner changed (design, API, words), and one thing that went wrong and how it was fixed. Record only what happened: write "–" rather than an estimate.

## Core or a component set

Before the proposal, decide where the component goes. **Core** is for components any two unrelated products would both use; it's grouped by job (Actions, Forms, Feedback, Overlays, Navigation and disclosure, Content) and covered by the 1.0 promise. **A component set** (Blog, later Data viz) is for one kind of product:

- Code in `packages/react/src/<set>/<component>/`, exported from `src/<set>/index.ts` (the `@ozzyos/react/<set>` entry in `tsup.config.ts` and `package.json`), never from `src/index.ts`.
- CSS in `packages/css/src/`, listed under the set in `sets` in `packages/css/scripts/build.js`, which writes `@ozzyos/css/<set>`.
- Storybook title `Sets/<Set>/<Component>`; core titles are `Components/<Group>/<Component>`. Either way, set `id: 'components-<name>'` in the meta so links survive regrouping.
- A set builds on core and tokens only: never core on a set, or one set on another. A dependency only the set needs (a charting library) is an optional peer dependency.
- Figma: the component's pages go in the set's section.

## Deprecating and removing

Retire a prop in two steps, never one:

1. **Deprecate it in a minor release.** Keep it working. Add JSDoc in exactly this form: `@deprecated Use X. Removed in 0.N.0.`, where 0.N.0 is at least two minor releases after this one. Call `warnDeprecated(key, message)` (from `src/deprecated.ts`) where the prop is used, so it warns once in development. Update the README's Deprecations list, `AGENTS.md` and the changeset (under "Deprecated").
2. **Remove it in that release, or later.** Delete the prop, its warning and its tests, and say so in the changeset under "Removed", with the replacement.

A test (`packages/react/test/deprecations.test.tsx`) fails if a `@deprecated` lacks "Use … Removed in x.y.z.", if a deprecated prop doesn't warn, or if the package version has reached a removal version that's still in the code. While we're on 0.x, a minor release may remove things; from 1.0, removals wait for a major.

## Bundle budget

Each component's own code must stay under 10 kB minified and gzipped, with React and React Aria excluded (apps share those). `pnpm --filter @ozzyos/react size` checks it after a build, and CI fails over budget. CI also reports each component's size with React Aria in the job summary, so a jump is visible in review.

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
