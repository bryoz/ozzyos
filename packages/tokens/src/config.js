import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const TOKENS = path.join(ROOT, 'tokens');
export const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');

/** Brand shown when no data-brand attribute is set. */
export const DEFAULT_BRAND = 'ozzy';
export const MODES = ['light', 'dark'];

/** Each brand is a folder: base.json (type, radius) plus one file per mode. Every mode defines the same token names.
 * Component tokens (tokens/components) are shared by every brand. */
export const brands = () =>
  readdirSync(path.join(TOKENS, 'brands'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => (a === DEFAULT_BRAND ? -1 : b === DEFAULT_BRAND ? 1 : a.localeCompare(b)));

export const sourcesFor = (brand, mode) => [
  path.join(TOKENS, 'core/*.json'),
  path.join(TOKENS, `brands/${brand}/base.json`),
  // Text styles are shared by every brand but resolve to each brand's fonts, so they live in the theme scope.
  path.join(TOKENS, 'text/*.json'),
  path.join(TOKENS, `brands/${brand}/${mode}.json`),
  // Component tokens alias semantic tokens, so they resolve per brand × mode like them.
  path.join(TOKENS, 'components/*.json'),
];

/** CSS selector(s) a brand × mode scope applies to. Nested scopes are supported. */
export const selectorFor = (brand, mode) => {
  const b = `[data-brand="${brand}"]`;
  const isDefault = brand === DEFAULT_BRAND;
  if (mode === 'light') return isDefault ? `:root, ${b}` : b;
  // .oz-surface-strong switches a region (hero, footer) to the dark token values in either theme.
  const sel = [`${b}[data-theme="dark"]`, `${b} [data-theme="dark"]`, `${b} .oz-surface-strong`];
  if (isDefault) sel.unshift(':root[data-theme="dark"]', '[data-theme="dark"]:not([data-brand])', '.oz-surface-strong');
  return sel.join(',\n');
};
