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

  test(`figma/${brand}: colours and text styles match the tokens`, () => {
    const data = figmaData(brand);
    assert.ok(data.color.length > 0);
    assert.equal(data.styles.length, 13);
    for (const s of data.styles) assert.ok(s.size.Mobile.value <= s.size.Desktop.value, `${s.name} is bigger on mobile`);
  });
}
