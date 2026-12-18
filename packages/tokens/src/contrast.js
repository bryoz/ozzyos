/**
 * WCAG contrast gate: every brand × mode must meet AA for the pairs below.
 * Exits non-zero on failure so CI blocks the merge.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DIST, MODES, brands } from './config.js';

/** The spotlight pair's minimum follows the brand's setting: 4.5:1 for text at any size, 3:1 for large text only. */
export const spotlightMin = (tokens) => (tokens.brand?.['spotlight-text'] === 'large' ? 3 : 4.5);

const PAIRS = [
  // [foreground, background, minimum ratio, or a function of the brand's tokens]
  ['fg.default', 'surface.bg', 4.5],
  ['fg.default', 'surface.raised', 4.5],
  ['fg.default', 'surface.highlight', 4.5],
  ['fg.muted', 'surface.bg', 4.5],
  ['fg.muted', 'surface.raised', 4.5],
  ['fg.action', 'surface.bg', 4.5],
  ['fg.action', 'surface.raised', 4.5],
  ['fg.action-hover', 'surface.bg', 4.5],
  ['brand.on-primary', 'brand.primary', 4.5],
  ['brand.on-primary', 'brand.primary-hover', 4.5],
  // Spotlight sections: text and the inverted primary button use the brand pair; edges and focus are UI (3:1).
  ['brand.on-spotlight', 'brand.spotlight', spotlightMin],
  ['spotlight.action.text', 'spotlight.action.surface', spotlightMin],
  ['spotlight.border', 'brand.spotlight', 3],
  ['spotlight.focus', 'brand.spotlight', 3],
  // Vendors choose the text on their primary, usually white (palette rule 6).
  ['#ffffff', 'brand.primary-vendor', 4.5],
  ['color.stone.98', 'brand.primary-vendor', 4.5],
  ['fg.on-tertiary', 'surface.tertiary', 4.5],
  // Status fills (banners, badges) with their own text colour.
  ...['warning', 'error', 'success', 'info'].map((s) => [`status.on-${s}`, `status.${s}`, 4.5]),
  // Status text on cards, where inline validation sits. Warning is fill-only.
  ...['error', 'success', 'info'].map((s) => [`fg.${s}`, 'surface.raised', 4.5]),
  // <Text tone> puts status text on the page too.
  ...['error', 'success', 'info'].map((s) => [`fg.${s}`, 'surface.bg', 4.5]),
  // Warning and error must not be confused: their fills need a clear lightness gap.
  ['status.warning', 'status.error', 3],
  // Decoration (quote bars, progress bars) isn't text, but it must show: 3:1 like a UI component.
  ['brand.decoration', 'surface.bg', 3],
  ['brand.decoration', 'surface.raised', 3],
  ['border.strong', 'surface.bg', 3],
  ['border.strong', 'surface.raised', 3],
  // Focus ring must be visible against every surface it can sit on (WCAG 2.4.11 / 1.4.11).
  ['focus', 'surface.bg', 3],
  ['focus', 'surface.raised', 3],
  ['focus', 'surface.highlight', 3],
  // Field (component tokens). Forms sit on the page or on cards, so check both.
  ...['surface.bg', 'surface.raised'].flatMap((bg) => [
    ['field.label.enabled', bg, 4.5],
    ['field.description', bg, 4.5],
    // Value state messages are text: AA for text, on every surface a form can sit on.
    ['field.value-state.error', bg, 4.5],
    // The input's edge against the surface around it.
    ['field.border.regular', bg, 3],
  ]),
  ['field.text.enabled', 'field.surface.enabled', 4.5],
  ['field.text.enabled', 'field.surface.read-only', 4.5],
  ['field.placeholder', 'field.surface.enabled', 4.5],
  ['field.border.regular', 'field.surface.enabled', 3],
  ['field.border.regular', 'field.surface.read-only', 3],
  ['field.border.hovered', 'field.surface.enabled', 3],
  ['field.value-state.error', 'field.surface.enabled', 3],
  ['field.focused', 'surface.bg', 3],
  ['field.focused', 'surface.raised', 3],
  // Choice (Checkbox, Radio): a selected control is a UI component (3:1) on every surface, and so is its mark.
  ...['surface.bg', 'surface.raised'].map((bg) => ['choice.surface.selected', bg, 3]),
  ['choice.mark.selected', 'choice.surface.selected', 3],
  ['choice.mark.selected', 'choice.surface.selected-hovered', 3],
  ['choice.mark.read-only', 'field.surface.read-only', 3],
  // Switch: the off thumb on its track; on uses the choice pairs above.
  ['switch.thumb.off', 'field.surface.enabled', 3],
  // Form: the error summary's border is a UI boundary on any surface a form sits on.
  ['form.summary.border', 'surface.bg', 3],
  ['form.summary.border', 'surface.raised', 3],
  // Overlay and option (Select's list; Dialog, Menu and ComboBox later). Option text reuses field.text.enabled.
  ['field.text.enabled', 'overlay.surface', 4.5],
  ['field.text.enabled', 'option.surface.hovered over overlay.surface', 4.5],
  ['option.check', 'overlay.surface', 3],
  ['option.check', 'option.surface.hovered over overlay.surface', 3],
  // Link: text on the page and on cards, at rest and on hover. The underline, not colour, marks it.
  ...['enabled', 'hovered'].flatMap((st) => ['surface.bg', 'surface.raised'].map((bg) => [`link.text.${st}`, bg, 4.5])),
  // The underline is what marks a link when its text is the body colour, so it must be visible: 3:1, like a UI component.
  ...['enabled', 'hovered'].flatMap((st) => ['surface.bg', 'surface.raised'].map((bg) => [`link.underline-color.${st}`, bg, 3])),
  // Tabs: labels are text on the page and on cards; the selected tab's indicator is a UI component.
  ...['surface.bg', 'surface.raised'].flatMap((bg) => [
    ['tabs.text.enabled', bg, 4.5],
    ['tabs.text.selected', bg, 4.5],
    ['tabs.text.selected', `tabs.surface.hovered over ${bg}`, 4.5],
    ['tabs.indicator', bg, 3],
    // The divider shows the list's edge in every mode, though the indicator alone marks the selected tab.
    ['tabs.divider', bg, 3],
  ]),
  // Badge: the label is text on its own fill.
  ...['neutral', 'info', 'success', 'warning', 'error'].map((t) => [`badge.text.${t}`, `badge.surface.${t}`, 4.5]),
  // The neutral fill can match the page, so its edge must show on every surface.
  ...['surface.bg', 'surface.raised'].map((bg) => ['badge.border.neutral', bg, 3]),
  // Post preview: title and meta on its Card, and on the page for surface="plain".
  ...['card.surface', 'surface.bg'].flatMap((bg) => [
    ['post-preview.title', bg, 4.5],
    ['post-preview.meta', bg, 4.5],
  ]),
  // Alert: text on its card; the icon glyph on its status circle (the accent itself is decorative).
  ['alert.text', 'alert.surface', 4.5],
  ...['info', 'success', 'warning', 'error'].map((t) => [`alert.glyph.${t}`, `alert.accent.${t}`, 3]),
  // Menu: destructive labels and descriptions on the menu, and on an item's hover over it.
  ...['menu.text.destructive', 'menu.description'].flatMap((fg) => [
    [fg, 'overlay.surface', 4.5],
    [fg, 'option.surface.hovered over overlay.surface', 4.5],
  ]),
  // Disclosure: the trigger label on its hover over each surface; the divider shows each section's edge.
  ...['surface.bg', 'surface.raised'].flatMap((bg) => [
    ['disclosure.trigger.text', bg, 4.5],
    ['disclosure.trigger.text', `disclosure.trigger.surface.hovered over ${bg}`, 4.5],
    ['disclosure.border', bg, 3],
  ]),
  // Tooltip: text on its inverse fill; the fill can match a dark page, so its edge must show there.
  ['tooltip.text', 'tooltip.surface', 4.5],
  ...['surface.bg', 'surface.raised'].map((bg) => ['tooltip.border', bg, 3]),
  // Button hover is a translucent layer: check the label on it over each surface a button sits on.
  ...['surface.bg', 'surface.raised'].flatMap((bg) => [
    ['fg.default', `button.surface.hovered over ${bg}`, 4.5],
    ['fg.action-hover', `button.surface.hovered over ${bg}`, 4.5],
  ]),
];

const lookup = (obj, p) => (p.startsWith('#') ? p : p.split('.').reduce((o, k) => o?.[k], obj));

const toHex = (r, g, b) => '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');

/** '#rrggbbaa' or 'rgba(r, g, b, a)' → [r, g, b, a]. */
const rgbaOf = (c) => {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(c);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  const n = c.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16)).concat(n.length === 8 ? parseInt(n.slice(6), 16) / 255 : 1);
};

/** 'a over b': composite a translucent colour over an opaque one, as the browser paints it. */
export function over(top, base) {
  const [r, g, b, a] = rgbaOf(top);
  const [br, bg, bb] = rgbaOf(base);
  return toHex(a * r + (1 - a) * br, a * g + (1 - a) * bg, a * b + (1 - a) * bb);
}

const colorAt = (obj, p) => {
  const v = lookup(obj, p);
  if (typeof v !== 'string') throw new Error(`${p} is not a colour (${Array.isArray(v) ? 'a shadow' : typeof v}); contrast pairs take colours only`);
  return v;
};

const get = (obj, p) => {
  const [top, base] = p.split(' over ');
  return base ? over(colorAt(obj, top), colorAt(obj, base)) : colorAt(obj, p);
};

/** Shadow tokens (DTCG $type shadow): every layer needs a parseable colour and a px offset and blur.
 * They aren't text, so they have no contrast pair; the overlay's border and content carry its edge. */
export function shadowProblems(tokens) {
  const problems = [];
  for (const [name, layers] of Object.entries(tokens.shadow ?? {})) {
    for (const [i, l] of [].concat(layers).entries()) {
      const at = `shadow.${name}[${i}]`;
      if (typeof l?.color !== 'string' || !/^(#[0-9a-f]{6}([0-9a-f]{2})?|rgba?\([^)]*\))$/i.test(l.color)) problems.push(`${at}: colour ${l?.color}`);
      else if (rgbaOf(l.color).some((n) => Number.isNaN(n))) problems.push(`${at}: colour ${l.color}`);
      for (const k of ['offsetX', 'offsetY', 'blur']) if (!/^-?[\d.]+px$/.test(l?.[k] ?? '')) problems.push(`${at}: ${k} ${l?.[k]}`);
    }
  }
  return problems;
}

export function luminance(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** APCA lightness contrast (Lc, 0.0.98G-4g), text on background. Reported for large-text spotlight pairs, never gated. */
export function apca(text, bg) {
  const y = (hex) => {
    const n = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
    const v = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    return v > 0.022 ? v : v + (0.022 - v) ** 1.414;
  };
  const [t, b] = [y(text), y(bg)];
  if (Math.abs(b - t) < 0.0005) return 0;
  const c = b > t ? (b ** 0.56 - t ** 0.57) * 1.14 : (b ** 0.65 - t ** 0.62) * 1.14;
  return (Math.abs(c) < 0.1 ? 0 : c - Math.sign(c) * 0.027) * 100;
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let failures = 0;
  for (const brand of brands()) {
    for (const mode of MODES) {
      const tokens = JSON.parse(readFileSync(path.join(DIST, 'json', `${brand}-${mode}.json`), 'utf8'));
      for (const p of shadowProblems(tokens)) {
        failures++;
        console.error(`✗ ${brand}/${mode}: ${p}`);
      }
      if (spotlightMin(tokens) === 3) {
        const lc = Math.abs(apca(get(tokens, 'brand.on-spotlight'), get(tokens, 'brand.spotlight')));
        console.log(`ℹ ${brand}/${mode}: spotlight is large text only; APCA Lc ${lc.toFixed(0)} (Lc 60 for 19px bold, Lc 45 for headings)`);
      }
      for (const [fg, bg, rule] of PAIRS) {
        const min = typeof rule === 'function' ? rule(tokens) : rule;
        const ratio = contrast(get(tokens, fg), get(tokens, bg));
        if (ratio < min) {
          failures++;
          console.error(`✗ ${brand}/${mode}: ${fg} on ${bg} = ${ratio.toFixed(2)} (needs ${min})`);
        }
      }
    }
  }
  if (failures) {
    console.error(`${failures} contrast failure(s)`);
    process.exit(1);
  }
  console.log(`Contrast OK: ${PAIRS.length} pairs × ${brands().length} brands × ${MODES.length} modes`);
}
