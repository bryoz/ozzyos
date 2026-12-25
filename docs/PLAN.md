# OzzyOS Design System — Plan (v2: React)

## Context
One design system for (a) client marketing/blog sites and (b) **SaaS apps**, with per-client branding. WordPress integration is **out of scope** for this spec (to be addressed later). Requirements: Storybook + Chromatic, Style Dictionary with Figma Variables generated from the tokens, Figma components, npm distribution. Repo `bryoz/ozzyos` is **public**.

Built so far (0.18.0): pnpm/Turborepo monorepo, DTCG tokens (2 brands × light/dark), Style Dictionary → CSS/JS/JSON, WCAG contrast gate, Figma variables and text styles generated from the tokens, `@ozzyos/css` foundation, 16 React components (see Phases) and an icon pipeline (`packages/css/icons`, rules in [`ICONS.md`](ICONS.md)), Storybook 10 (react-vite) with axe on every story, CI/Chromatic/Changesets workflows with npm trusted publishing, bundle budget and deprecation policy. How each part was made: [`WORKFLOW-LOG.md`](WORKFLOW-LOG.md).

**Changes in v2:** React replaces Lit as the component framework (SaaS developer experience: accessible primitives, form libraries, SSR). WordPress theme work and the `theme.json` token output are removed from scope.

Decisions:
- **React components** on React Aria Components; framework-free tokens + CSS remain usable by any site.
- **Figma Professional**, no Code Connect. Tokens → Figma Variables only (`packages/tokens/figma/sync.js`, run through the Figma MCP server). The Figma → DTCG direction is dropped: code and `tokens/` are the source of truth, so a token change starts in a PR and Figma follows. A two-way plugin would add a second place to edit values and a merge problem, for no gain with one owner.
- **Multi-brand themes** via `data-brand` / `data-theme` attributes.
- **Public npm + jsDelivr CDN**, Changesets, npm trusted publishing (OIDC).

## Core principle: CSS is the shared contract
Tokens and `@ozzyos/css` are framework-free. React components render documented class names (`.oz-button`, `.oz-accordion`…) and add behaviour; all visual styling lives in `@ozzyos/css`, one file per component. No CSS-in-JS. This keeps a future non-React integration (e.g. a CMS theme) possible without restyling anything.

## Architecture
```
ozzyos/
  tokens/                 DTCG JSON: core/ primitives, brands/<brand>/{base,light,dark}.json
  packages/
    tokens/     @ozzyos/tokens   Style Dictionary build (CSS vars, JS, JSON)                   [done]
    css/        @ozzyos/css      reset, base, layout, prose, + per-component CSS             [partly done]
    react/      @ozzyos/react    React components on React Aria Components [Button done]
  apps/storybook/                Storybook 10 (react-vite)
```

### React components (`@ozzyos/react`)
- Built on **React Aria Components** (unstyled, accessible, keyboard/focus/ARIA handled; exposes state as `data-*` attributes that plain CSS can target, e.g. `.oz-button[data-pressed]`).
- `react`/`react-dom` as **peerDependencies** (>=18); ESM build with `tsup`, per-component entry points, `"use client"` banners for Next.js App Router.
- API conventions: `variant`, `size`, `className` passthrough, `ref` forwarding; names match Figma variant names 1:1.
- Server-rendering friendly by default (no window access at render).

### Token pipeline (unchanged, built)
Core → semantic → brand; CSS scopes `[data-brand][data-theme]`; contrast gate in build; Style Dictionary outputs CSS/JS/JSON. Figma: `pnpm --filter @ozzyos/tokens figma` writes a script per brand that creates or updates collections, modes and text styles by name and never deletes. Pro mode-count limits may require one Figma file per brand.

### Storybook + Chromatic
- Switch to `@storybook/react-vite`; keep brand/mode toolbar decorator, a11y addon (`test: 'error'`), Chromatic modes (house brand light+dark default; full matrix opt-in via `allModes`).
- Add `@storybook/addon-vitest` for interaction tests; `@storybook/addon-designs` for Figma frame embeds.
- Chromatic workflow stays path-filtered with TurboSnap to stay within 5,000 free snapshots/month.

### Figma components
Library built from tokens (Variables) + components with variant props mirroring React props; generated via Figma MCP from Storybook/source, refined by hand. Code Connect deferred (needs Organization plan); until then, code-first component descriptions and `packages/react/AGENTS.md` tell AI tools which component and props to use. Limit Figma to foundations + core components.

### Inventory
| Tier | Marketing/blog | SaaS |
|---|---|---|
| CSS foundation | typography, prose, layout, button | same |
| Core | button, badge, card, alert, accordion, tabs, nav, dialog, disclosure | input, textarea, select, checkbox, radio, switch, field, tooltip, toast, menu |
| Patterns | hero, feature grid, CTA, testimonial, pricing, footer, post list, TOC | data table, pagination, combobox, app shell, empty state, skeleton |

## Accessibility testing
Target: **WCAG 2.2 AA** for every component and pattern. Automated tools catch roughly a third of issues, so the strategy layers automated gates (block merges) with a short manual checklist (blocks releases). All tooling is free.

### Layer 1 — Design time (tokens & Figma)
- **Contrast gate** (built: `packages/tokens/src/contrast.js`): every brand × mode fails the build below 4.5:1 text / 3:1 UI. Extend pairs as semantic tokens grow (status-on-subtle backgrounds, disabled is exempt but documented, focus ring vs every surface token, link vs surrounding text 3:1 when not underlined).
- **Figma**: designers use only Variables (no raw hex), so contrast-checked pairs are the only ones available. Annotate focus order, heading levels and accessible names on component specs.

### Layer 2 — Static analysis (every PR, CI `lint`)
- `eslint-plugin-jsx-a11y` (strict) on `@ozzyos/react` and Storybook.
- Stylelint: forbid `outline: none` without a `:focus-visible` replacement; `stylelint-a11y`-style rules for `prefers-reduced-motion` on animations.
- TypeScript: required `aria-label`/`children` unions so icon-only buttons can't compile without an accessible name.

### Layer 3 — Component tests (every PR, CI `test`)
- **axe on render**: Vitest + Testing Library + `vitest-axe` for each component state (default, disabled, invalid, open/closed).
- **Keyboard & focus behaviour** (Vitest browser mode or Storybook `play` functions via `@storybook/addon-vitest`), per APG pattern:
  - Tab order and no focus traps (except dialog, which must trap and **return focus** on close).
  - Arrow keys/Home/End for tabs, menus, radio groups; Escape closes dialog/menu/tooltip; Enter/Space activate.
  - Accessible name, role, and state (`aria-expanded`, `aria-selected`, `aria-invalid` + `aria-describedby` on errors) asserted via `getByRole`.
- **Storybook a11y addon** with `a11y: { test: 'error' }`: axe runs on **every story** in CI through the Vitest addon; violations fail the build. Run under both light and dark globals so dark-mode contrast is covered.

### Layer 4 — Visual / preference modes (Chromatic, budget-aware)
- Chromatic modes on core components only (opt-in to stay under 5,000 snapshots/mo): `forcedColors: 'active'` (Windows High Contrast), `prefersReducedMotion: 'reduce'`, 200% zoom via a narrow-viewport mode (320 CSS px ≈ 400% reflow).
- Stories for focus-visible state (`play` focuses the element) so focus-ring regressions show as visual diffs.

### Layer 5 — Manual checklist (per component before first release, per release for changed components)
- Screen readers: **VoiceOver + Safari** (macOS/iOS), **NVDA + Firefox/Chrome** (Windows; free). Verify name/role/state announcements and live-region toasts.
- Keyboard-only walkthrough; 200%/400% zoom reflow; Windows High Contrast; reduced motion; touch target ≥ 24×24 px (WCAG 2.5.8); focus not obscured by sticky headers (2.4.11).
- Checks and results live in `docs/screen-reader/` (`checks.json`, `results.json`). Each component's Storybook docs page ends with its checks and the latest result per target; Accessibility / Screen readers shows coverage and how to test; Accessibility / Record results is the form for a run. A test requires checks for every component page, validates results, and from 1.0.0 requires a passing run on VoiceOver + Safari (macOS) and NVDA + Firefox (Windows).

### Gates
| Gate | When | Blocks |
|---|---|---|
| Contrast, ESLint/Stylelint, axe unit, keyboard tests, Storybook a11y | every PR | merge |
| Chromatic preference modes | PRs touching core components | UI Review approval |
| Manual AT checklist | new/changed component | release (Changeset PR) |

### Component definition of done (a11y)
Uses semantic HTML/React Aria primitive; APG keyboard pattern implemented and tested; visible focus ≥ 3:1; accessible name required by types; states exposed via ARIA; works in forced colors and reduced motion; zero axe violations in all stories/modes; docs page lists keyboard map and AT test results.

## Plan of action (19 December 2026)

Week 5 is paused on one decision (item 3). Everything outstanding, by who acts.

**The owner, quick**
1. Merge #70 (screen reader checks and results).
2. GitHub branch protection on `main`: require the `build` check (Open issues (process), 1).

**The owner, longer**

3. **Screen reader scope for 1.0:** VoiceOver only, VoiceOver and NVDA (needs Windows: a virtual machine on the Mac, or Windows on the Steam Machine), or none. Then the VoiceOver run, about 2–3 hours, recorded on Accessibility / Record results.
4. **Icons:** the sourced set replaces the placeholders (Open issues (process), 3).
5. **OZARIN:** the WordPress export and the S3 details, for the site's own session.
6. **Workflow log:** the owner's hours and the other owner columns.

**Claude, unblocked**

7. **Preference modes for 1.0:** done. Every component has a Reflow story (320 px snapshot, and a browser test that fails on sideways overflow); Icon, Switch, Disclosure, Dialog and Tooltip have ReducedMotion snapshots. Forced colours was already done.
8. **One spotlight per view:** done. A custom axe rule (`oz-one-spotlight`) fails any story with more than one top-level Spotlight section.
9. **Component groups:** done (entry point per set; Storybook, Figma, `AGENTS.md`, CONTRIBUTING). The portfolio grid regroups with the release.
10. **OZARIN components:** the blog's needs (audio player, event date, review score, pagination), each through the usual proposal, once the site confirms them.

**Week 6**

11. **1.0 readiness audit** against the criteria below, including two minor releases with no removals.
12. **Case study** for the portfolio Lab, from the workflow log.
13. **Promotion:** launch post, listings and outreach (not started).

Order: 1–2 now; 7–9 next, while the site is built; 3–6 when there's time and 10 as the site needs it; 11–13 last.

## Component groups

As the library grows, specialist components shouldn't sit beside Button as if they were the same kind of thing, or hold back 1.0. Two levels:

- **Core:** general-purpose UI that any product uses, covered by the 1.0 promise. Grouped by job in Storybook, Figma, `AGENTS.md` and the portfolio:
  - Actions: Button, Link, Menu.
  - Forms: TextField, TextArea, Checkbox, RadioGroup, Switch, Select, Form.
  - Feedback: Alert, Badge, Tooltip.
  - Overlays: Dialog.
  - Navigation and disclosure: Tabs, Disclosure (Pagination when it comes).
  - Content: Text, Icon, Card.
- **Component sets:** specialist components for one kind of product, versioned apart from core so they can change faster. A set builds only on core and the tokens, never the other way round, and never on another set.
  - **Blog:** posts, podcast episodes and events. Post preview, then the audio player, event date and review score. OZARIN is its first user.
  - **Data viz:** charts and the pieces around them (legend, axis, stat tile). Likely to need a charting dependency, which only apps that use the set should install.

The test for core: would two unrelated products both use it? Pagination and a rating input are core; a review score on a post and an episode player are Blog.

Decided: an entry point per set in the existing packages (`@ozzyos/react/blog`, `@ozzyos/css/blog`), with a set's heavy dependencies as optional peer dependencies, and 1.0 covering only core. A set becomes its own package only if its dependencies or release pace force it. Storybook is grouped this way, with each story's id fixed so links still work. PostPreview moved to the Blog set; its old imports are deprecated and removed in 0.24.0.

## Open issues (colour)

1. ~~**One spotlight per view (rule 2) is not enforced.**~~ Enforced in Storybook by the `oz-one-spotlight` axe rule. Apps aren't checked: an OZARIN events list that wants a date block on every event needs the Event date component to use a page surface, not the spotlight.

## Open issues (process)

1. **A red PR can be merged.** The 0.16.0 release PR (#52) failed `build` (Button `href` was due for removal) and was merged anyway, so every later branch failed until #53 removed it. Fix: in GitHub branch protection for `main`, require the `build` check. Only the owner can change this setting.
2. **Commits pushed after a merge are lost.** A Figma scope fix was pushed to a branch after its PR (#55) merged and had to be carried into the next PR. Check that a PR is still open before pushing to it.
3. **The icons are placeholders.** The sourced set replaces `packages/css/icons/*.svg` and the Figma `Icon / name` components together.

Figma (OZARIN) is a reference, not the source of truth: `tokens/` is.

## Phases & outcomes
- **Phase 0 — Foundations** ✅ (pipeline green; secrets/npm setup pending on your side).
- **Phase 1 — Tokens + CSS + Figma variables**: tokens ✅, CSS foundation ✅ partial, Figma variables from tokens ✅. *Outcome:* tokens → Figma in one script run; brand switch = one attribute; contrast gate green.
- **Phase 2 — Core components**: React core inventory + shared CSS; Figma library v1. *Outcome:* each component has stories per variant/state, 0 axe violations, keyboard tests, Chromatic baselines.
- **Phase 3 — Patterns**: marketing and SaaS patterns in React, Next.js example app. *Outcome:* example app Lighthouse ≥90 perf / ≥95 a11y; it consumes `@ozzyos/react` with typed props.
- **Shipped (Phase 2):** Button, TextField, TextArea, Checkbox and Radio, Switch, Select, Form, Dialog, Link, Text, OzProvider, Tabs, Icon (placeholder drawings until the sourced set lands), Badge, Alert, Tooltip, Menu, Disclosure (0.19.0), Spotlight section (0.20.0), Card and Post preview (0.21.0).
- **Next up (Phase 2):** using OzzyOS in a real product, OZARIN.com. First fixes from it: stylesheet type declarations, brand overrides that flow through, and a link underline colour (0.20.0, release pending), and the Spotlight section (`.oz-surface-spotlight`, with a large-text-only setting for brands like OZARIN's orange; merged, releases in 0.20.0). The OZARIN brand (`tokens/brands/ozarin/`: Montserrat for display, headings and labels, Figtree for body copy), `brand.decoration` and `brand.font.label` are merged and release in 0.20.0. Next: the components the site needs (likely Card, audio player, event date, rating, pagination).
- **Phase 4 — Hardening**: docs, deprecation policy ✅ (CONTRIBUTING.md, enforced by a test), bundle budgets ✅ (per-component < 10 kB gz excl. React/React Aria, checked in CI), manual AT results recorded per component.

## 1.0 criteria
1.0 means the API is stable enough for other people's products. All of these must be true:

- [ ] **Core inventory:** the 12 shipped components, plus Icon, Badge, Alert, Tooltip, Menu, Disclosure and Card. Component sets (Post preview is in Blog) aren't part of 1.0.
- [ ] **Used in a real product:** at least one of the owner's products, besides the portfolio, runs on OzzyOS with its own brand in `tokens/brands/`.
- [ ] **Manual accessibility pass:** every exported component has its screen reader results (VoiceOver + Safari, NVDA + Firefox) in Storybook, with the date and versions.
- [x] **Preference modes:** Chromatic covers forced colours, reduced motion and a 320 px viewport for core components.
- [ ] **Stable API:** two minor releases in a row with no removals.
- [ ] **Docs current:** README, package READMEs, `AGENTS.md` and this plan match the release.

Not required for 1.0: languages other than English, right-to-left layout, marketing patterns.

## Costs
New spend **$0/mo** beyond Figma Professional (~$16/mo annual). Chromatic free (5,000 snapshots/mo), GitHub Actions free (public repo), npm public + jsDelivr free, Tokens Studio paid tier avoided: a generated script syncs variables.

## Critical review (v2)
**Pros**
- Best-in-class SaaS DX: React Aria accessibility, form libraries, SSR/RSC compatibility, mainstream tooling.
- CSS-first contract keeps styling framework-independent, so a later CMS integration reuses tokens and CSS unchanged.
- Narrower scope (no WordPress) makes the hobby timeline realistic.

**Cons / risks**
- **Client marketing sites are not yet served** beyond tokens + CSS; the WordPress integration is deferred and will need behaviour re-implemented for interactive components (React won't run in a PHP theme).
- **No drop-in components for non-React sites** (only CSS via CDN).
- **React Aria is a sizeable dependency** for SaaS bundles; tree-shaken per component.
- Remaining risks from v1: hobby-scale scope, one-way Figma sync, no Code Connect, Chromatic free cap, Figma/code double maintenance.

**Cut first if short on time:** SaaS patterns, Next example app, full Chromatic brand matrix.

## Verification
- `pnpm build && pnpm test`: tokens + contrast gate, CSS, `@ozzyos/react` (Vitest + axe), Storybook build.
- Storybook (react-vite): Button stories render across brand/mode toolbar; a11y panel clean; screenshot check of ozzy/light and example-client/dark.
- A11y gates prove they bite: temporarily remove a Button's label → TS/ESLint fail; set a low-contrast token → contrast gate fails; add `outline: none` → Stylelint fails; story axe violation → `pnpm test` fails.
- `pnpm pack` `@ozzyos/react`, install into a scratch Next.js app, render `<Button>` server-side without errors.
- Release workflow dry run: `changeset status`; after merge, release PR publishes with provenance.
