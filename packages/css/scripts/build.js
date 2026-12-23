// Concatenate tokens + foundation layers into one distributable stylesheet (no build deps).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readIcons, sprite } from './icons.js';
const require = createRequire(import.meta.url);

const tokens = readFileSync(require.resolve('@ozzyos/tokens/css'), 'utf8');
const layers = ['reset', 'base', 'type', 'layout', 'icon', 'prose', 'link', 'button', 'field', 'choice', 'switch', 'select', 'form', 'dialog', 'tabs', 'badge', 'alert', 'tooltip', 'menu', 'disclosure', 'card', 'post-preview'];
const body = layers.map((l) => readFileSync(new URL(`../src/${l}.css`, import.meta.url), 'utf8')).join('\n');
// Component sets: one stylesheet each, imported beside the core one ('@ozzyos/css/blog').
// post-preview is also in the core bundle until 0.24.0, when its old import is removed.
const sets = { blog: ['post-preview'] };

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../dist/ozzyos.css', import.meta.url),
  `@layer oz.tokens, oz.reset, oz.base, oz.layout, oz.components;\n@layer oz.tokens {\n${tokens}\n}\n${body}`
);
writeFileSync(new URL('../dist/foundation.css', import.meta.url), body);
for (const [set, files] of Object.entries(sets)) {
  const css = files.map((l) => readFileSync(new URL(`../src/${l}.css`, import.meta.url), 'utf8')).join('\n');
  writeFileSync(new URL(`../dist/${set}.css`, import.meta.url), `@layer oz.tokens, oz.reset, oz.base, oz.layout, oz.components;\n${css}`);
}
// Checks every icon against docs/ICONS.md (the build fails on a broken rule) and writes the sprite.
writeFileSync(new URL('../dist/icons.svg', import.meta.url), sprite(readIcons(new URL('../icons/', import.meta.url))));
console.log('Built @ozzyos/css');
