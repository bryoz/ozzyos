# OzzyOS: rules for AI agents

OzzyOS is a design system. Code and `tokens/` are the source of truth. The Figma file (`wWcUabM90AW5QOTDJ0pNM3`) is reference and documentation.

- **Using the components** (building an app or turning a Figma design into code): follow [`packages/react/AGENTS.md`](packages/react/AGENTS.md). It ships in the npm package, so apps that install `@ozzyos/react` have it too.
- **Changing this repo:** follow [`CONTRIBUTING.md`](CONTRIBUTING.md), including the process for a new component.

## Repo

- `tokens/`: DTCG tokens. `@ozzyos/tokens` builds them with Style Dictionary, checks contrast (`src/contrast.js`) and exports Figma variables (`src/figma.js`).
- `packages/css`: CSS layers, listed in `scripts/build.js`.
- `packages/react`: components on React Aria Components.
- `apps/storybook`: docs and browser tests.

Run `pnpm -s build`, `pnpm -s lint` and `pnpm -s test` before opening a PR. Every change to a published package needs a changeset.
