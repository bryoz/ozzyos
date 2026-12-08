---
'@ozzyos/tokens': patch
'@ozzyos/css': patch
---

Secondary and ghost buttons show their hover on cards. The hover background was `surface.raised`, the same colour as a card; it's now `button.surface.hovered`, a translucent layer (new semantic token `surface.hover`) that shows on any surface. The contrast gate checks button labels on that layer over the page and over cards.
