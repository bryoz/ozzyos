import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brands } from '../src/config.js';
import { figmaData } from '../src/figma.js';

for (const brand of brands()) {
  test(`figma/${brand}: every alias points at a Base variable`, () => {
    const data = figmaData(brand);
    const base = new Set(data.base.map((v) => v.name));
    const aliases = [
      ...data.base.filter((v) => v.value?.alias).map((v) => v.value.alias),
      ...data.color.flatMap((v) => Object.values(v.values)).filter((v) => v.alias).map((v) => v.alias),
      ...data.styles.flatMap((s) => [s.family.alias, s.weight.alias, s.size.Desktop.alias, s.size.Mobile.alias]).filter(Boolean),
    ];
    for (const a of aliases) assert.ok(base.has(a), `${a} is not in Base`);
  });

  test(`figma/${brand}: component tokens alias Color or Base`, () => {
    const data = figmaData(brand);
    const names = { color: new Set(data.color.map((v) => v.name)), base: new Set(data.base.map((v) => v.name)), component: new Set(data.component.map((v) => v.name)) };
    assert.ok(data.component.some((v) => v.name === 'field/surface/read-only'));
    for (const v of data.component) {
      if (v.type === 'COLOR') assert.ok(['color', 'component'].includes(v.value.collection), `${v.name} must alias a semantic or component colour`);
      if (v.value.alias) assert.ok(names[v.value.collection].has(v.value.alias), `${v.name} → ${v.value.alias} missing`);
      else assert.equal(typeof v.value.value, 'number');
    }
  });

  test(`figma/${brand}: form tokens alias Base, Color or other component tokens`, () => {
    const data = figmaData(brand);
    const byName = new Map(data.component.map((v) => [v.name, v]));
    assert.deepEqual(byName.get('form/max-width').value, { alias: 'size/container/sm', collection: 'base' });
    assert.deepEqual(byName.get('form/summary/border').value, { alias: 'field/value-state/error', collection: 'component' });
    assert.deepEqual(byName.get('form/summary/border-width').value, { alias: 'field/border-width/value-state', collection: 'component' });
    assert.deepEqual(byName.get('form/max-width').scopes, ['WIDTH_HEIGHT']);
  });

  test(`figma/${brand}: link tokens; em values stay CSS only`, () => {
    const byName = new Map(figmaData(brand).component.map((v) => [v.name, v]));
    assert.deepEqual(byName.get('link/text/enabled').value, { alias: 'fg/action', collection: 'color' });
    assert.deepEqual(byName.get('link/text/hovered').scopes, ['TEXT_FILL']);
    assert.deepEqual(byName.get('link/underline/hovered').value, { value: 2 });
    assert.deepEqual(byName.get('link/focus-radius').value, { alias: 'radius/sm', collection: 'base' });
    assert.deepEqual(byName.get('link/focus-radius').scopes, ['CORNER_RADIUS']);
    assert.ok(!byName.has('link/underline-offset'));
  });

  test(`figma/${brand}: tabs tokens`, () => {
    const byName = new Map(figmaData(brand).component.map((v) => [v.name, v]));
    assert.deepEqual(byName.get('tabs/indicator').value, { alias: 'brand/primary', collection: 'color' });
    assert.deepEqual(byName.get('tabs/indicator').scopes, ['FRAME_FILL', 'SHAPE_FILL', 'STROKE_COLOR']);
    assert.deepEqual(byName.get('tabs/text/enabled').scopes, ['TEXT_FILL']);
    assert.deepEqual(byName.get('tabs/divider').value, { alias: 'border/default', collection: 'color' });
    assert.deepEqual(byName.get('tabs/min-height').value, { alias: 'field/min-height', collection: 'component' });
    assert.deepEqual(byName.get('tabs/min-height').scopes, ['WIDTH_HEIGHT']);
    assert.deepEqual(byName.get('tabs/padding-inline').value, { alias: 'space/4', collection: 'base' });
  });

  test(`figma/${brand}: dialog tokens; motion tokens stay CSS only`, () => {
    const data = figmaData(brand);
    const byName = new Map(data.component.map((v) => [v.name, v]));
    assert.deepEqual(byName.get('overlay/backdrop').value, { alias: 'surface/scrim', collection: 'color' });
    assert.deepEqual(byName.get('overlay/backdrop').scopes, ['FRAME_FILL', 'SHAPE_FILL']);
    assert.deepEqual(byName.get('dialog/surface').value, { alias: 'overlay/surface', collection: 'component' });
    assert.deepEqual(byName.get('dialog/close-size').scopes, ['WIDTH_HEIGHT']);
    assert.deepEqual(byName.get('dialog/width/md').value, { value: 560 });
    assert.ok(!byName.has('dialog/duration') && !byName.has('dialog/easing'));
    const scrim = data.color.find((v) => v.name === 'surface/scrim');
    assert.ok(scrim.values.Light.color && scrim.values.Dark.color);
  });

  test(`figma/${brand}: shadows become effect styles bound to Light and Dark colours`, () => {
    const data = figmaData(brand);
    const overlay = data.effects.find((e) => e.name === 'shadow/overlay');
    assert.ok(overlay, 'shadow/overlay effect style');
    assert.deepEqual(overlay.layers.map((l) => [l.y, l.blur]), [[4, 16], [1, 3]]);
    const colors = new Map(data.color.map((v) => [v.name, v]));
    for (const l of overlay.layers) {
      const v = colors.get(l.variable);
      assert.ok(v, `${l.variable} colour variable`);
      assert.deepEqual(v.scopes, ['EFFECT_COLOR']);
      assert.ok(v.values.Light && v.values.Dark);
    }
    assert.ok(!data.component.some((v) => v.name === 'overlay/shadow'), 'overlay/shadow is the effect style, not a variable');
  });

  test(`figma/${brand}: colours and text styles match the tokens`, () => {
    const data = figmaData(brand);
    assert.ok(data.color.length > 0);
    assert.equal(data.styles.length, 13);
    for (const s of data.styles) assert.ok(s.size.Mobile.value <= s.size.Desktop.value, `${s.name} is bigger on mobile`);
  });
}
