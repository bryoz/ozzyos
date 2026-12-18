---
'@ozzyos/tokens': minor
'@ozzyos/css': minor
'@ozzyos/react': minor
---

**Card and PostPreview.**

- `Card`: a raised surface that holds any content. `padding` (`md` default, `lg`, `none` for media to the edges) and `as` (`div`, `section`, `article`, `li`). Never interactive. New `card/*` tokens (aliases only), `.oz-card` in `@ozzyos/css` and `@ozzyos/react/card`.
- `PostPreview`: a preview of one post, episode or event that links to it, built on Card. The title is a heading (`headingLevel`, default 3) holding the only link, and the link's overlay makes the whole preview clickable. `eyebrow`, `description`, `meta`, `media` with `mediaRatio`, `orientation` (`horizontal` stacks below 24rem of its own width, by container query), `surface` (`raised` or `plain`) and one `action`. Hover underlines the title and darkens the edge; focus rings the whole preview. New `post-preview/*` tokens (aliases only), checked for contrast on the Card and the page; `.oz-post-preview` in `@ozzyos/css` and `@ozzyos/react/post-preview`.
