// Builds the data Figma needs to mirror the tokens: dist/figma/<brand>.json, plus
// dist/figma/<brand>.sync.js, a ready-to-run Figma Plugin API script (data + figma/sync.js).
// Code is the source of truth; Figma is a reference that this keeps in step.
// See packages/tokens/README.md ("Figma") for how to run it.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIST, TOKENS, brands } from './config.js';

const read = (p) => JSON.parse(readFileSync(path.join(TOKENS, p), 'utf8'));

/** DTCG tree → { 'a.b.c': token } */
const flatten = (node, prefix = []) =>
  Object.entries(node).reduce((out, [key, value]) => {
    if (key.startsWith('$') || typeof value !== 'object' || value === null) return out;
    const p = [...prefix, key];
    return '$value' in value ? { ...out, [p.join('.')]: value } : { ...out, ...flatten(value, p) };
  }, {});

/** Like flatten, but each token carries the nearest $type (DTCG group types are inherited). */
const typed = (node, prefix = [], type) =>
  Object.entries(node).reduce((out, [key, value]) => {
    if (key.startsWith('$') || typeof value !== 'object' || value === null) return out;
    const p = [...prefix, key];
    const t = value.$type ?? type;
    return '$value' in value ? { ...out, [p.join('.')]: { ...value, $type: t } } : { ...out, ...typed(value, p, t) };
  }, {});

const refOf = (v) => (typeof v === 'string' && /^\{[^}]+\}$/.test(v) ? v.slice(1, -1) : null);
const css = (dotted) => `--oz-${dotted.replace(/\./g, '-')}`;
const remPx = (v) => parseFloat(v) * 16;

const color = flatten(read('core/color.json'));
const typography = flatten(read('core/typography.json'));
const dimension = flatten(read('core/dimension.json'));
const textStyles = read('text/styles.json').text;
const components = Object.assign(
  {},
  ...readdirSync(path.join(TOKENS, 'components'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => typed(read(`components/${f}`))),
);
/** '0.75rem' | '2px' → px */
const px = (v) => (typeof v === 'number' ? v : v.endsWith('rem') ? remPx(v) : parseFloat(v));

/** Figma scopes for a component token, from its part name (field.border.regular → border). */
const PARTS = {
  FLOAT: ['stroke-width', 'min-height', 'max-width', 'size', 'close-size', 'icon-size', 'dismiss-size', 'accent-width', 'chevron-size', 'width', 'height', 'thumb-size', 'radius', 'focus-radius', 'border-width', 'underline'],
  COLOR: ['surface', 'backdrop', 'mark', 'check', 'thumb', 'border', 'focused', 'value-state', 'indicator', 'divider', 'separator', 'accent', 'glyph', 'text'],
};
const componentScopes = (name, type) => {
  // The part nearest the end that names what it styles: field.border.regular → border, form.summary.radius → radius.
  const parts = name.split('.').slice(1);
  const part = [...parts].reverse().find((p) => PARTS[type].includes(p)) ?? parts[0];
  if (type === 'FLOAT') {
    if (['min-height', 'max-width', 'size', 'close-size', 'icon-size', 'dismiss-size', 'accent-width', 'chevron-size', 'width', 'height', 'thumb-size'].includes(part)) return ['WIDTH_HEIGHT'];
    if (part === 'radius' || part === 'focus-radius') return ['CORNER_RADIUS'];
    if (part === 'underline') return ['ALL_SCOPES']; // Figma has no scope for underline thickness
    if (part === 'border-width' || part === 'stroke-width') return ['STROKE_FLOAT'];
    return ['GAP'];
  }
  // A selected choice control uses its surface colour for the border too.
  if (part === 'surface') return name.startsWith('choice.') ? ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR'] : ['FRAME_FILL', 'SHAPE_FILL'];
  if (part === 'mark' || part === 'check') return ['STROKE_COLOR', 'SHAPE_FILL'];
  if (part === 'thumb' || part === 'backdrop' || part === 'accent') return ['FRAME_FILL', 'SHAPE_FILL'];
  // Icon strokes and dots take these colours too.
  if (part === 'glyph') return ['STROKE_COLOR', 'SHAPE_FILL'];
  if (part === 'text' && (name.startsWith('badge.') || name.startsWith('menu.') || name.startsWith('disclosure.'))) return ['TEXT_FILL', 'STROKE_COLOR', 'SHAPE_FILL'];
  if (part === 'border' || part === 'focused') return ['STROKE_COLOR', 'EFFECT_COLOR'];
  if (part === 'indicator') return ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR'];
  if (part === 'divider' || part === 'separator') return ['STROKE_COLOR', 'FRAME_FILL', 'SHAPE_FILL'];
  if (part === 'value-state') return ['STROKE_COLOR', 'TEXT_FILL', 'SHAPE_FILL'];
  return ['TEXT_FILL'];
};

const colorScopes = (name) => {
  const [group] = name.split('.');
  const leaf = name.split('.').pop();
  if (leaf.startsWith('on-')) return ['TEXT_FILL', 'SHAPE_FILL'];
  if (leaf.startsWith('link-underline')) return ['TEXT_FILL']; // Text decoration colour is set with the text fills
  if (group === 'surface' || group === 'status') return ['FRAME_FILL', 'SHAPE_FILL'];
  if (group === 'fg') return ['TEXT_FILL', 'SHAPE_FILL'];
  if (group === 'border') return ['STROKE_COLOR'];
  if (group === 'focus') return ['STROKE_COLOR', 'EFFECT_COLOR'];
  return ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR'];
};

/** Figma variable value: an alias to a Base variable, a hex string, or rgba. */
const colorValue = (v) => {
  const ref = refOf(v);
  if (ref) {
    if (!ref.startsWith('color.')) throw new Error(`Semantic colour must reference a core colour: ${v}`);
    return { alias: ref.replace(/\./g, '/') };
  }
  return { color: v };
};

/** Fluid clamp(min, …, max) → Mobile (390px) and Desktop (1280px) px; fixed sizes are the same in both. */
const sizePx = (value) => {
  const clamp = /^clamp\(\s*([\d.]+)rem\s*,.*,\s*([\d.]+)rem\s*\)$/.exec(value);
  if (clamp) return { Desktop: remPx(clamp[2]), Mobile: remPx(clamp[1]) };
  const ref = refOf(value);
  const px = ref ? remPx(typography[ref].$value) : value.endsWith('em') ? parseFloat(value) * 16 : remPx(value);
  return { Desktop: px, Mobile: px };
};

export function figmaData(brand) {
  const base = flatten(read(`brands/${brand}/base.json`));
  const light = flatten(read(`brands/${brand}/light.json`));
  const dark = flatten(read(`brands/${brand}/dark.json`));

  // Semantic colours, Light and Dark.
  const semantic = Object.keys(light)
    .filter((k) => light[k].$type === 'color' || refOf(light[k].$value)?.startsWith('color.') || /^(#|rgba?\()/.test(light[k].$value))
    .map((k) => ({
      name: k.replace(/\./g, '/'),
      css: css(k),
      scopes: colorScopes(k),
      description: light[k].$description ?? '',
      values: { Light: colorValue(light[k].$value), Dark: colorValue(dark[k].$value) },
    }));

  // Base colours: every scale the brand's semantic tokens use, plus white and black.
  const used = new Set(['white', 'black']);
  for (const s of semantic) for (const v of Object.values(s.values)) if (v.alias) used.add(v.alias.split('/')[1]);
  // Follow aliases inside Base too (midnight → cobalt), until nothing new is added.
  for (let size = 0; size !== used.size; ) {
    size = used.size;
    for (const [k, t] of Object.entries(color)) if (used.has(k.split('.')[1]) && refOf(t.$value)) used.add(refOf(t.$value).split('.')[1]);
  }
  const baseColors = Object.entries(color)
    .filter(([k]) => used.has(k.split('.')[1]))
    .map(([k, t]) => ({
      name: k.replace(/\./g, '/'),
      css: css(k),
      type: 'COLOR',
      value: refOf(t.$value) ? { alias: refOf(t.$value).replace(/\./g, '/') } : { color: t.$value },
      description: t.$description ?? '',
    }));

  // Base type: the brand's families, the size scale (px) and weights.
  const brandFont = Object.fromEntries(
    Object.entries(base).filter(([k]) => k.startsWith('brand.font.')).map(([k, t]) => [k.split('.').pop(), refOf(t.$value)]),
  );
  const families = [...new Set(Object.values(brandFont))];
  const baseType = [
    ...families.map((k) => ({ name: k.replace(/\./g, '/'), css: css(k), type: 'STRING', value: typography[k].$value[0] })),
    ...Object.entries(typography)
      .filter(([k]) => k.startsWith('font.size.'))
      .map(([k, t]) => ({ name: k.replace(/\./g, '/'), css: css(k), type: 'FLOAT', value: remPx(t.$value) })),
    ...Object.entries(typography)
      .filter(([k]) => k.startsWith('font.weight.'))
      .map(([k, t]) => ({ name: k.replace(/\./g, '/'), css: css(k), type: 'FLOAT', value: t.$value })),
  ];
  // Base dimensions: the space and radius scales and container widths (px), for component tokens to alias.
  const baseDimension = Object.entries(dimension)
    .filter(([k]) => k.startsWith('space.') || k.startsWith('radius.') || k.startsWith('size.container.'))
    .map(([k, t]) => ({ name: k.replace(/\./g, '/'), css: css(k), type: 'FLOAT', value: px(t.$value), description: t.$description ?? '' }));
  const sizeByPx = Object.fromEntries(baseType.filter((v) => v.name.startsWith('font/size/')).map((v) => [v.value, v.name]));

  // Text styles: one set of variables per style, Desktop and Mobile.
  const styles = Object.entries(textStyles)
    .filter(([k]) => !k.startsWith('$'))
    .map(([name, s]) => {
      const family = brandFont[refOf(s.family.$value).split('.').pop()];
      const weightRef = refOf(s.weight.$value);
      const weight = weightRef ? typography[weightRef].$value : s.weight.$value;
      const lhRef = refOf(s['line-height'].$value);
      const lineHeight = lhRef ? typography[lhRef].$value : Number(s['line-height'].$value);
      const tracking = parseFloat(s.tracking.$value) || 0; // em
      const size = sizePx(s.size.$value);
      const round = (n) => Math.round(n * 1000) / 1000;
      const perMode = (fn) => ({ Desktop: fn(size.Desktop), Mobile: fn(size.Mobile) });
      return {
        name,
        description: s.$description ?? '',
        uppercase: s.case.$value === 'uppercase',
        family: { alias: family.replace(/\./g, '/'), fontFamily: typography[family].$value[0] },
        weight: weightRef ? { alias: weightRef.replace(/\./g, '/'), value: weight } : { value: weight },
        size: perMode((px) => (sizeByPx[px] ? { alias: sizeByPx[px], value: px } : { value: px })),
        lineHeight: perMode((px) => round(px * lineHeight)),
        tracking: perMode((px) => round(px * tracking)),
        css: `--oz-text-${name}-`,
      };
    });

  // Shadows: Figma variables can't hold a shadow, so each becomes an effect style. Every layer's
  // colour is a Color variable (Light and Dark), so the style follows the mode. Geometry must
  // therefore be the same in both modes.
  const shadowColors = [];
  const effects = Object.entries(light)
    .filter(([, t]) => t.$type === 'shadow' || Array.isArray(t.$value))
    .map(([k, t]) => {
      const layers = [].concat(t.$value);
      const darkLayers = [].concat(dark[k].$value);
      const geometry = (l) => [l.offsetX, l.offsetY, l.blur, l.spread ?? '0px'].join(' ');
      if (layers.length !== darkLayers.length || layers.some((l, i) => geometry(l) !== geometry(darkLayers[i])))
        throw new Error(`${k}: Light and Dark must share offsets, blur and spread; only colours may differ`);
      return {
        name: k.replace(/\./g, '/'),
        css: css(k),
        description: t.$description ?? '',
        layers: layers.map((l, i) => {
          const variable = `${k.replace(/\./g, '/')}/${i + 1}`;
          shadowColors.push({
            name: variable,
            css: css(k),
            scopes: ['EFFECT_COLOR'],
            description: `Colour of layer ${i + 1} of the ${k.replace(/\./g, '/')} effect style`,
            values: { Light: colorValue(l.color), Dark: colorValue(darkLayers[i].color) },
          });
          return { variable, x: px(l.offsetX), y: px(l.offsetY), blur: px(l.blur), spread: px(l.spread ?? '0px') };
        }),
      };
    });

  // Component tokens: one mode. Colours alias Color variables (so they follow Light and Dark);
  // dimensions alias Base or another component token, or hold a px value. Shadows are effect styles.
  const colorNames = new Set(semantic.map((v) => v.name));
  const effectNames = new Set(effects.map((e) => e.name));
  const component = Object.entries(components).filter(([k, t]) => {
    if (t.$type === 'duration' || t.$type === 'cubicBezier') return false; // CSS only: Figma has no motion variables
    if (t.$type === 'dimension' && /^[\d.]+em$/.test(String(t.$value))) return false; // CSS only: Figma can't store em
    if (t.$type !== 'shadow') return true;
    const ref = refOf(t.$value);
    if (!ref || !effectNames.has(ref.replace(/\./g, '/'))) throw new Error(`Component shadow must reference a shadow token: ${k} = ${t.$value}`);
    return false;
  }).map(([k, t]) => {
    const type = t.$type === 'color' ? 'COLOR' : 'FLOAT';
    let ref = refOf(t.$value);
    if (ref?.startsWith('brand.') && base[ref]) ref = refOf(base[ref].$value); // brand.radius.control → radius.md; brand.primary stays a Color variable
    let value;
    if (type === 'COLOR') {
      if (ref && components[ref]?.$type === 'color') value = { alias: ref.replace(/\./g, '/'), collection: 'component' };
      else if (!ref || !colorNames.has(ref.replace(/\./g, '/'))) throw new Error(`Component colour must reference a semantic colour or a component colour: ${k} = ${t.$value}`);
      else value = { alias: ref.replace(/\./g, '/'), collection: 'color' };
    } else if (ref && components[ref]) {
      value = { alias: ref.replace(/\./g, '/'), collection: 'component' };
    } else if (ref) {
      if (!dimension[ref]) throw new Error(`Component dimension must reference space, radius or size.container: ${k} = ${t.$value}`);
      value = { alias: ref.replace(/\./g, '/'), collection: 'base' };
    } else value = { value: px(t.$value) };
    return { name: k.replace(/\./g, '/'), css: css(k), type, scopes: componentScopes(k, type), description: t.$description ?? '', value };
  });

  return {
    brand,
    collections: {
      base: 'Base',
      color: { name: 'Color', modes: ['Light', 'Dark'] },
      typography: { name: 'Typography', modes: ['Desktop', 'Mobile'] },
      component: 'Component',
    },
    base: [...baseColors, ...baseType, ...baseDimension],
    color: [...semantic, ...shadowColors],
    component,
    effects,
    styles,
  };
}

// Run directly: write dist/figma/*.json and *.sync.js.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(DIST, 'figma');
  mkdirSync(out, { recursive: true });
  const sync = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../figma/sync.js'), 'utf8');
  for (const brand of brands()) {
    const data = figmaData(brand);
    writeFileSync(path.join(out, `${brand}.json`), JSON.stringify(data, null, 2) + '\n');
    writeFileSync(path.join(out, `${brand}.sync.js`), `const DATA = ${JSON.stringify(data)};\n${sync}`);
    console.log(`figma/${brand}: ${data.base.length} base, ${data.color.length} colour, ${data.component.length} component, ${data.effects.length} effect, ${data.styles.length} text styles`);
  }
}
