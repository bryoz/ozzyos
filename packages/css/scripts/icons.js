// Reads and checks the icon sources in packages/css/icons against docs/ICONS.md.
// Used by the CSS build (the SVG sprite) and by @ozzyos/react (scripts/icons.mjs).
import { readdirSync, readFileSync } from 'node:fs';

const ROOT = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.75',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};
const TAGS = new Set(['path', 'circle', 'line', 'polyline', 'rect', 'ellipse']);
const ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points', 'fill', 'stroke', 'opacity']);

const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

/** One icon: its kebab-case name and its elements, in drawing order. Throws on any rule broken. */
export function parseIcon(name, svg) {
  const fail = (why) => {
    throw new Error(`Icon ${name}.svg: ${why}. See docs/ICONS.md.`);
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail('the file name must be kebab case');
  const root = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg);
  if (!root) fail('must be a single <svg> element');
  const rootAttrs = attrs(root[1]);
  for (const [k, v] of Object.entries(ROOT)) if (rootAttrs[k] !== v) fail(`the <svg> needs ${k}="${v}"`);
  for (const k of Object.keys(rootAttrs)) if (!(k in ROOT)) fail(`the <svg> can't have ${k}`);
  const elements = [];
  const body = root[2].replace(/<!--[\s\S]*?-->/g, '');
  const rest = body.replace(/<(\w+)\b([^>]*?)\/>/g, (_, tag, a) => {
    if (!TAGS.has(tag)) fail(`<${tag}> isn't allowed: use path, circle, line, polyline, rect or ellipse, with no groups`);
    const el = attrs(a);
    for (const k of Object.keys(el)) if (!ATTRS.has(k)) fail(`<${tag}> can't have ${k}`);
    if (el.fill && el.fill !== 'currentColor' && el.fill !== 'none') fail('fills must be currentColor');
    if (el.stroke && el.stroke !== 'none') fail('strokes come from the <svg>: only stroke="none" is allowed on an element');
    if (tag === 'path' && (el.d.match(/[Mm]/g) ?? []).length > 1) fail('each path is drawn in one go: split it where it restarts (a second M)');
    elements.push({ tag, attrs: el });
    return '';
  });
  if (rest.trim()) fail(`unexpected content: ${rest.trim().slice(0, 40)}`);
  if (!elements.length) fail('is empty');
  return { name, elements };
}

/** Every icon in a folder, sorted by name. */
export function readIcons(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.svg'))
    .sort()
    .map((f) => parseIcon(f.slice(0, -4), readFileSync(new URL(f, dir), 'utf8')));
}

/** Strokes get pathLength="1", so a draw-on animation needs no per-icon numbers. Filled dots don't. */
export const withPathLength = (el) => (el.attrs.fill === 'currentColor' ? el.attrs : { ...el.attrs, pathLength: '1' });

const toAttrs = (a) => Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('');

/** An SVG sprite: one <symbol id="oz-icon-NAME"> per icon, for <svg><use href="icons.svg#oz-icon-check"/></svg>. */
export function sprite(icons) {
  const symbols = icons.map(
    (i) => `  <symbol id="oz-icon-${i.name}" viewBox="0 0 24 24">\n${i.elements.map((e) => `    <${e.tag}${toAttrs(withPathLength(e))}/>`).join('\n')}\n  </symbol>`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`;
}
