import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apca, contrast, spotlightMin } from '../src/contrast.js';
import { isLarge, largeTextDeclarations, minRem, spotlightCss } from '../src/spotlight.js';

const built = JSON.parse(readFileSync(new URL('../dist/json/ozzy-light.json', import.meta.url), 'utf8'));
const asLarge = { ...built, brand: { ...built.brand, 'spotlight-text': 'large' } };

test('minRem reads the smallest size of a clamp() or rem value', () => {
  assert.equal(minRem('clamp(1.25rem, 1.14rem + 0.45vw, 1.5rem)'), 1.25);
  assert.equal(minRem('1.125rem'), 1.125);
  assert.equal(minRem('0.9em'), null);
});

test('large text is 24px, or 18.66px bold (WCAG 2)', () => {
  assert.ok(isLarge('1.5rem', 400));
  assert.ok(isLarge('1.25rem', 700));
  assert.ok(!isLarge('1.25rem', 600));
  assert.ok(!isLarge('1.125rem', 700));
  assert.ok(!isLarge('0.9em', 700));
});

test('Ozzy and Example client allow any text on the spotlight, so get no large-text CSS', () => {
  assert.equal(built.brand['spotlight-text'], 'any');
  assert.equal(spotlightCss('ozzy', built, true), '');
  for (const brand of ['ozzy', 'example-client']) {
    const css = readFileSync(new URL(`../dist/css/themes/${brand}-light.css`, import.meta.url), 'utf8');
    assert.doesNotMatch(css, /spotlight text is large only/, brand);
  }
});

test('OZARIN is large text only: its theme and the bundle carry the rule, scoped to the brand', () => {
  const tokens = JSON.parse(readFileSync(new URL('../dist/json/ozarin-light.json', import.meta.url), 'utf8'));
  assert.equal(tokens.brand['spotlight-text'], 'large');
  for (const file of ['themes/ozarin-light.css', 'tokens.css']) {
    const css = readFileSync(new URL(`../dist/css/${file}`, import.meta.url), 'utf8');
    assert.match(css, /\[data-brand="ozarin"\] \.oz-surface-spotlight \{\n {2}--oz-text-/, file);
    assert.doesNotMatch(css, /:root:not\(\[data-brand\]\) \.oz-surface-spotlight/, `${file}: not the default brand`);
  }
});

test('a large-text brand steps every small style up to 19px bold and leaves large ones alone', () => {
  const decl = largeTextDeclarations(asLarge).join('\n');
  for (const s of ['body-md', 'body-sm', 'label-md', 'label-sm', 'overline', 'code', 'heading-xs']) {
    assert.match(decl, new RegExp(`--oz-text-${s}-size: max\\(.+, 1\\.1875rem\\);`), s);
  }
  assert.match(decl, /--oz-text-body-md-weight: 700;/);
  assert.doesNotMatch(decl, /--oz-text-heading-xs-weight/, 'already bold');
  for (const s of ['display-lg', 'display-md', 'heading-lg', 'heading-md', 'heading-sm']) assert.doesNotMatch(decl, new RegExp(`--oz-text-${s}-`), s);
  assert.match(decl, /--oz-font-size-sm: max\(0\.875rem, 1\.1875rem\);/);
  assert.doesNotMatch(decl, /--oz-font-size-xl/);
});

test('a large-text brand gives every button the large size', () => {
  const decl = largeTextDeclarations(asLarge).join('\n');
  for (const size of ['sm', 'md']) {
    for (const prop of ['min-height', 'padding-block', 'padding-inline']) {
      assert.match(decl, new RegExp(`--oz-button-size-${size}-${prop}: var\\(--oz-button-size-lg-${prop}\\);`), `${size} ${prop}`);
    }
  }
  assert.doesNotMatch(decl, /^ {2}--oz-button-size-lg-/m, "the large size itself is unchanged");
});

test('the large-text block is scoped to the brand, and to the default brand where no data-brand is set', () => {
  const css = spotlightCss('ozzy', asLarge, true);
  assert.match(css, /:root:not\(\[data-brand\]\) \.oz-surface-spotlight,\n\[data-brand="ozzy"\] \.oz-surface-spotlight \{/);
  assert.doesNotMatch(spotlightCss('client', asLarge, false), /:root/);
});

test('the spotlight pair needs 4.5:1, or 3:1 when the brand is large text only', () => {
  assert.equal(spotlightMin(built), 4.5);
  assert.equal(spotlightMin(asLarge), 3);
  // OZARIN's orange: passes large (3:1) but not any (4.5:1).
  const r = contrast('#ffffff', '#ff5500');
  assert.ok(r >= 3 && r < 4.5);
});

test('APCA matches published values', () => {
  assert.equal(Math.round(apca('#000000', '#ffffff')), 106);
  assert.equal(Math.round(apca('#ffffff', '#000000')), -108);
  assert.equal(Math.round(Math.abs(apca('#ffffff', '#ff5500'))), 63);
});
