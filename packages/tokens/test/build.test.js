import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrast, over, shadowProblems } from '../src/contrast.js';

const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');

test('core primitives are emitted once at :root', () => {
  const css = read('css/core.css');
  assert.match(css, /:root \{/);
  assert.match(css, /--oz-color-cobalt-10: #1d2e3d;/);
  assert.match(css, /--oz-color-gold-70: #dca239;/);
});

test('every base hue is a full scale, darkest to lightest', () => {
  const css = read('css/core.css');
  for (const hue of ['cobalt', 'stone', 'gold', 'yellow', 'red', 'green']) {
    for (const step of [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95]) {
      assert.match(css, new RegExp(`--oz-color-${hue}-${step}: #[0-9a-f]{6};`), `${hue}-${step}`);
    }
  }
});

test('default brand light theme applies at :root with the OzzyOS palette', () => {
  const css = read('css/themes/ozzy-light.css');
  assert.match(css, /:root, \[data-brand="ozzy"\] \{/);
  for (const [name, value] of [
    ['surface-bg', '#f2efec'],
    ['surface-raised', '#ffffff'],
    ['surface-strong', '#0d151c'],
    ['fg-default', '#0d151c'],
    ['fg-muted', '#4c6981'],
    ['fg-action', '#3d556a'],
    ['brand-primary', '#1d2e3d'],
    ['brand-on-primary', '#fbf9f7'],
    ['brand-spotlight', '#976906'],
    ['brand-on-spotlight', '#ffffff'],
    ['focus', '#3d556a'],
    ['status-warning', '#f5c518'],
    ['status-error', '#b3261e'],
    ['status-success', '#2e7d5b'],
    ['status-info', '#4c6981'],
    ['status-on-warning', '#0d151c'],
  ]) {
    assert.match(css, new RegExp(`--oz-${name}: ${value};`), name);
  }
});

test('focus ring is gold on dark, including .oz-surface-strong regions', () => {
  const css = read('css/themes/ozzy-dark.css');
  assert.match(css, /^\.oz-surface-strong,$/m);
  assert.match(css, /--oz-focus: #dca239;/);
});

test('primitives stay out of theme scopes', () => {
  assert.doesNotMatch(read('css/themes/ozzy-light.css'), /--oz-color-/);
});

test('every brand and mode defines the same token names', () => {
  const names = (f) => [...read(`css/themes/${f}.css`).matchAll(/(--oz-[a-z0-9-]+):/g)].map((m) => m[1]).sort();
  const reference = names('ozzy-light');
  for (const f of ['ozzy-dark', 'example-client-light', 'example-client-dark']) {
    assert.deepEqual(names(f), reference, f);
  }
});

test('client brand overrides semantic tokens', () => {
  const css = read('css/themes/example-client-light.css');
  assert.match(css, /--oz-brand-primary: #115e59;/);
});

test('over composites a translucent colour onto a surface', () => {
  assert.equal(over('rgba(0, 0, 0, 0.5)', '#ffffff'), '#808080');
  assert.equal(over('#00000080', '#ffffff'), '#7f7f7f');
  assert.equal(over('#123456', '#ffffff'), '#123456');
});

test('contrast helper matches known values', () => {
  assert.equal(contrast('#000000', '#ffffff').toFixed(0), '21');
  assert.equal(contrast('#dca239', '#fcf9f2').toFixed(1), '2.2');
});

test('tertiary surface passes AA for cream text at any size', () => {
  const css = read('css/themes/ozzy-light.css');
  const v = (n) => css.match(new RegExp(`--oz-${n}: (#[0-9a-f]{6});`))[1];
  assert.ok(contrast(v('fg-on-tertiary'), v('surface-tertiary')) >= 4.5);
});

test('vendor primary is the same in both modes and takes white text', () => {
  const v = (f) => read(`css/themes/${f}.css`).match(/--oz-brand-primary-vendor: (#[0-9a-f]{6});/)[1];
  assert.equal(v('ozzy-light'), v('ozzy-dark'));
  assert.ok(contrast('#ffffff', v('ozzy-dark')) >= 4.5);
});

// Typography rules (see the Typography page in Figma and Foundations/Typography in Storybook).
const textStyles = () => JSON.parse(read('json/ozzy-light.json')).text;
const toRem = (v) => {
  const m = String(v).match(/^clamp\(([\d.]+)rem,/); // fluid size: check its smallest value
  if (m) return Number(m[1]);
  const r = String(v).match(/^([\d.]+)rem$/);
  return r ? Number(r[1]) : null; // em values (code) scale with their context
};

test('no text style is smaller than 12px, and only short labels use 12px', () => {
  for (const [name, s] of Object.entries(textStyles())) {
    const rem = toRem(s.size);
    if (rem === null) continue;
    assert.ok(rem >= 0.75, `${name} is ${s.size}`);
    if (rem < 0.875) assert.ok(['label-sm', 'overline'].includes(name), `${name} is below 14px`);
  }
});

test('running text is at least 16px with line height of at least 1.5', () => {
  const t = textStyles();
  for (const name of ['body-md', 'body-lg']) {
    assert.ok(toRem(t[name].size) >= 1, `${name} size`);
    assert.ok(Number(t[name]['line-height']) >= 1.5, `${name} line height`);
  }
});

test('display and heading sizes are fluid and stay in rem', () => {
  const t = textStyles();
  for (const name of ['display-lg', 'display-md', 'heading-lg', 'heading-md', 'heading-sm']) {
    assert.match(String(t[name].size), /^clamp\([\d.]+rem, [\d.]+rem \+ [\d.]+vw, [\d.]+rem\)$/, name);
  }
});

test('shadow tokens are a CSS box-shadow list, stronger in dark mode', () => {
  const light = read('css/themes/ozzy-light.css').match(/--oz-shadow-overlay: ([^;]+);/)[1];
  const dark = read('css/themes/ozzy-dark.css').match(/--oz-shadow-overlay: ([^;]+);/)[1];
  assert.match(light, /^0px 4px 16px 0px rgba\([^)]+\), 0px 1px 3px 0px rgba\([^)]+\)$/);
  const alpha = (s) => Number(s.match(/rgba\([^)]*, ([\d.]+)\)/)[1]);
  assert.ok(alpha(dark) > alpha(light));
  assert.match(read('css/themes/ozzy-light.css'), /--oz-overlay-shadow: 0px 4px 16px/);
});

test('shadowProblems flags a layer it cannot paint', () => {
  assert.deepEqual(shadowProblems(JSON.parse(read('json/ozzy-dark.json'))), []);
  const bad = { shadow: { overlay: [{ color: 'blue', offsetX: '0px', offsetY: '4', blur: '16px' }] } };
  assert.deepEqual(shadowProblems(bad), ['shadow.overlay[0]: colour blue', 'shadow.overlay[0]: offsetY 4']);
});

test('tokens built on brand tokens keep the reference, so overriding a brand token flows through', () => {
  for (const file of ['ozzy-light', 'ozzy-dark', 'example-client-light']) {
    const css = read(`css/themes/${file}.css`);
    assert.match(css, /--oz-text-display-lg-family: var\(--oz-brand-font-display\);/, file);
    assert.match(css, /--oz-text-body-md-family: var\(--oz-brand-font-body\);/, file);
    assert.match(css, /--oz-field-radius: var\(--oz-brand-radius-control\);/, file);
    // Brand tokens themselves stay resolved values.
    assert.match(css, /--oz-brand-font-body: [^v]/, file);
  }
});

test('link underline colour is a token, defaulting to the link colour', () => {
  const css = read('css/themes/ozzy-light.css');
  assert.match(css, /--oz-link-underline-color-enabled: var\(--oz-brand-link-underline\);/);
  assert.match(css, /--oz-link-underline-color-hovered: var\(--oz-brand-link-underline-hover\);/);
  const value = (name) => css.match(new RegExp(`--oz-${name}: ([^;]+);`))[1];
  assert.equal(value('brand-link-underline'), value('fg-action'));
  assert.equal(value('brand-link-underline-hover'), value('fg-action-hover'));
});

test('OZARIN: paper and night, orange only as the spotlight fill and the link underline', () => {
  const light = read('css/themes/ozarin-light.css');
  const dark = read('css/themes/ozarin-dark.css');
  assert.match(light, /\[data-brand="ozarin"\] \{/);
  for (const [name, value] of [
    ['surface-bg', '#fff8f2'],
    ['fg-default', '#1a1410'],
    ['fg-action', '#1a1410'],
    ['brand-spotlight', '#ff5500'],
    ['brand-on-spotlight', '#ffffff'],
    ['brand-link-underline', '#ff5500'],
    ['brand-decoration', '#ff5500'],
  ]) assert.match(light, new RegExp(`--oz-${name}: ${value};`), `light ${name}`);
  for (const [name, value] of [
    ['surface-bg', '#15110e'],
    ['fg-default', '#fff8f2'],
    ['brand-spotlight', '#ff5500'],
  ]) assert.match(dark, new RegExp(`--oz-${name}: ${value};`), `dark ${name}`);
});
