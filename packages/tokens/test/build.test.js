import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrast } from '../src/contrast.js';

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
