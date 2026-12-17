import StyleDictionary from 'style-dictionary';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DEFAULT_BRAND, DIST, MODES, brands, selectorFor, sourcesFor } from './config.js';
import { spotlightCss } from './spotlight.js';

const isCore = (token) => token.filePath.includes(`${path.sep}core${path.sep}`);

/** Tokens that alias a brand token keep the reference in CSS (`var(--oz-brand-font-body)`), so a site
 * that overrides a brand token, like its fonts, changes everything built on it. Other aliases are resolved. */
const refersToBrand = (token) => /^\{brand\./.test(String(token.original.$value ?? token.original.value));

const scopedCss = [];

for (const brand of brands()) {
  for (const mode of MODES) {
    const name = `${brand}-${mode}`;
    const platforms = {
      css: {
        transformGroup: 'css',
        prefix: 'oz',
        buildPath: `${DIST}/css/`,
        files: [
          // Theme-dependent tokens (semantic + brand), scoped to brand × mode selectors.
          {
            destination: `themes/${name}.css`,
            format: 'css/variables',
            filter: (t) => !isCore(t),
            options: { selector: selectorFor(brand, mode), outputReferences: refersToBrand },
          },
        ],
      },
      js: {
        transformGroup: 'js',
        buildPath: `${DIST}/js/`,
        files: [
          { destination: `${name}.js`, format: 'javascript/es6' },
          { destination: `${name}.d.ts`, format: 'typescript/es6-declarations' },
        ],
      },
      json: {
        transformGroup: 'js',
        buildPath: `${DIST}/json/`,
        files: [{ destination: `${name}.json`, format: 'json/nested' }],
      },
    };

    // Core primitives are identical for every brand × mode: emit once.
    if (scopedCss.length === 0) {
      platforms.css.files.push({
        destination: 'core.css',
        format: 'css/variables',
        filter: isCore,
        options: { selector: ':root' },
      });
    }
    const sd = new StyleDictionary({ source: sourcesFor(brand, mode), platforms, log: { verbosity: 'silent' } });
    await sd.buildAllPlatforms();
    scopedCss.push(`themes/${name}.css`);
  }
}

// Spotlight sections: brands whose spotlight pair passes only for large text get the large-text rule,
// in their light theme file (it applies in both modes) and so in the bundle.
const cssDir = path.join(DIST, 'css');
for (const brand of brands()) {
  const tokens = JSON.parse(readFileSync(path.join(DIST, 'json', `${brand}-light.json`), 'utf8'));
  const css = spotlightCss(brand, tokens, brand === DEFAULT_BRAND);
  if (css) writeFileSync(path.join(cssDir, `themes/${brand}-light.css`), readFileSync(path.join(cssDir, `themes/${brand}-light.css`), 'utf8') + css);
}

// Single all-in-one stylesheet: core + every brand × mode scope.
const bundle = ['core.css', ...scopedCss]
  .map((f) => readFileSync(path.join(cssDir, f), 'utf8'))
  .join('\n');
mkdirSync(cssDir, { recursive: true });
writeFileSync(path.join(cssDir, 'tokens.css'), bundle);

console.log(`Built tokens for ${brands().length} brand(s) × ${MODES.length} modes → ${path.relative(process.cwd(), DIST)}`);
