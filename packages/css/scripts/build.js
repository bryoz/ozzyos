// Concatenate tokens + foundation layers into one distributable stylesheet (no build deps).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readIcons, sprite } from './icons.js';
const require = createRequire(import.meta.url);

const tokens = readFileSync(require.resolve('@ozzyos/tokens/css'), 'utf8');
const layers = ['reset', 'base', 'type', 'layout', 'icon', 'prose', 'link', 'button', 'field', 'choice', 'switch', 'select', 'form', 'dialog', 'tabs', 'badge', 'alert', 'tooltip', 'menu', 'disclosure', 'card', 'post-preview'];
const body = layers.map((l) => readFileSync(new URL(`../src/${l}.css`, import.meta.url), 'utf8')).join('\n');

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../dist/ozzyos.css', import.meta.url),
  `@layer oz.tokens, oz.reset, oz.base, oz.layout, oz.components;\n@layer oz.tokens {\n${tokens}\n}\n${body}`
);
writeFileSync(new URL('../dist/foundation.css', import.meta.url), body);
// Checks every icon against docs/ICONS.md (the build fails on a broken rule) and writes the sprite.
writeFileSync(new URL('../dist/icons.svg', import.meta.url), sprite(readIcons(new URL('../icons/', import.meta.url))));
console.log('Built @ozzyos/css');
