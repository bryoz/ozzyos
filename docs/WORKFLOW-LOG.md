# Workflow log

How each part of OzzyOS was made: what the AI agent did, what the owner did, how long it took and what went wrong. This is the evidence for the case study, so it records only what happened. Leave a cell as "–" when nobody knows the answer; don't estimate after the fact.

For every new component, the PR's Lab summary includes a log entry (see step 8 in `CONTRIBUTING.md`). Copy it here when the PR merges.

## How the work is split

As of 0.15.0 (15 Dec 2026), from git and GitHub:

- **Code:** every non-merge commit in the repository (63) was written by Claude in a Claude Code session, on a `claude/*` branch. The owner wrote none of them directly.
- **Decisions and review:** the owner approved each proposal, reviewed in the session, and merged every pull request. No review comments are on GitHub because review happened in the session, so the session transcripts are the only record of review rounds.
- **Releases:** 16 version PRs, opened by the Changesets bot and merged by the owner.
- **Figma:** variables and text styles come from `packages/tokens/figma/sync.js`, which the agent runs through the Figma MCP server. Component sets and doc pages were built with AI help and refined by hand. Their split isn't in git.

## Components

"Open → merge" is elapsed time on the PR, which includes waiting for review overnight. It is not working time. "Fix-ups" are commits in that PR after the first, plus later PRs that fixed the component.

| Component | PR | Release | Open → merge | Commits | Lines + / − | Fix-ups | Owner hours | Owner changes | What went wrong |
|---|---|---|---|---|---|---|---|---|---|
| Button | scaffold (66ae81f, c0aa4c6) | 0.5.0 | – | – | – | #21 hover not visible on cards; `isDisabled` replaced by `controlState` in 0.6.0 | – | – | – |
| Typography (tokens, classes) | #11 | 0.5.0 | 2 h 10 m | 1 | 788 / 36 | – | – | – | – |
| TextField and UI element states | #17 | 0.6.0 | 35 m | 5 | 695 / 24 | Success value state dropped in the PR; #32 disabled descriptions, with an axe exemption | – | – | – |
| TextArea | #19 | 0.7.0 | 10 h 41 m (overnight) | 2 | 440 / 113 | – | – | – | – |
| Checkbox, CheckboxGroup, RadioGroup | #23 | 0.8.0 | 4 h 23 m | 1 | 1023 / 12 | #34 ticks and dots off-centre | – | – | – |
| Switch | #25 | 0.9.0 | 19 m | 2 | 387 / 6 | – | – | – | – |
| Select | #27 | 0.10.0 | 39 m | 3 | 1235 / 20 | Figma export scope for option checks | – | – | – |
| Form, FormSection, FormActions | #30 | 0.11.0 | 12 m | 1 | 954 / 33 | – | – | – | – |
| Dialog, AlertDialog, DialogTrigger | #35 | 0.12.0 | 1 h 56 m | 2 | 924 / 15 | Scrolling body not reachable by keyboard (fixed in the PR) | – | – | – |
| Link | #37 | 0.13.0 | 47 m | 3 | 414 / 26 | Link/Button variant split (1320d88, #41) | – | – | – |
| Text | #42 | 0.14.0 | 9 m | 2 | 297 / 3 | – | – | – | – |
| OzProvider and built-in words | #44 | 0.14.0 | 10 h 5 m (overnight) | 1 | 300 / 17 | – | – | – | – |
| Tabs | #47 | 0.15.0 | 6 h 1 m | 3 | 463 / 3 | Divider invisible in some modes; flaky keyboard story | – | – | – |
| Icon (placeholder set, pipeline, 4 animations) | #51 | 0.16.0 | 1 h 46 m | 2 (+1 merge) | 700 / 25 | Merge conflict with the 0.15.1 release | – | – | – |
| Badge | #53 | 0.17.0 | 13 m | 3 (+1 merge) | 250 / 40 | Neutral edge added (fill matched dark pages); CI caught Button `href` overdue for removal, removed in the PR | – | – | – |
| Alert | #55 | 0.17.0 | 11 m | 1 | 437 / 6 | Focus check relied on layout (none in jsdom); glyphs too small at 16px. Figma scope fix pushed after merge, carried into the next PR | – | – | – |
| Tooltip | #58 | 0.18.0 | 9 h 52 m | 1 | 292 / 2 | Hover tests needed the pointer moved first (React Aria opens on hover only after pointer input); open tooltips overlapped in the story | – | – | – |
| Menu | #59 | 0.19.0 | 16 h 51 m | 1 | 412 / 8 | Focus returns a frame after close, so tests wait for it; axe flagged descriptions outside the item's name (now part of it); `outline: none` caught by lint. Two changes from the proposal, recorded as revision 2 | – | – | – |
| Disclosure | #61 | 0.19.0 | 1 h 5 m | 2 | 349 / 7 | Built on top of the open Menu branch, so it was cherry-picked onto main once #59 merged. React Aria's group defaults to one open item; OzzyOS flips it. No changes from the proposal | – | – | – |
| Spotlight section (surface, large-text rule, button size tokens) | #64 | 0.20.0 | 39 m | 2 | 373 / 13 | The demo story's button label read the house gold until the alias was re-read on its wrapper. Buttons in large-text sections first kept their own size; the owner compared four options and chose the large size, added in a second commit | – | – | – |
| OZARIN brand | #65 | 0.20.0 | 2 h 26 m | 2 | 506 / 7 | Contrast gate passed on the first run; an axe sweep of every story in OZARIN light and dark (Storybook's own runs only Ozzy) found nothing. The quote bar showed white in OZARIN dark because it used the primary colour; the fix (`brand.decoration`) was pushed after the merge had started and missed it, so it moved to the next PR | – | – | – |
| Decoration and label font tokens | #66 | 0.20.0 | 8 h 26 m | 3 | 75 / 16 | Carried the `brand.decoration` fix that missed #65. The owner then split fonts: sans-serif for labels and interface text, the serif for body copy only, so `brand.font.label` was added and component interface text moved onto it | – | – | – |
| OZARIN body font (Figtree) | #67 | 0.20.0 | 26 m | 1 | 23 / 22 | The owner compared Merriweather, Source Sans 3 and Figtree in a rendered review page and chose Figtree. Merriweather had never been released, so it was swapped out rather than deprecated | – | – | – |
| Card and Post preview | #68 | 0.21.0 | 2 h 22 m | 2 | 708 / 5 | The first proposal was one Card with a stretched title link. The owner split it: Card became a plain surface for any content, and the link behaviour moved to Post preview, built on Card. Proposal examples were changed from OZARIN content to general news | – | – | – |

The owner fills in the last three columns from memory or the session transcripts where they can. Leave "–" where they can't.

## Template for a new entry

```md
| Name | #PR | 0.N.0 | Xh Ym | n | + / − | what was fixed after the first commit | hours | what the owner changed (design, API, words) | one thing that went wrong, and the fix |
```
