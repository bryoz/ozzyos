// Large-text rule for Spotlight sections. A brand whose spotlight pair only passes for large text
// (brand.spotlight-text: "large", 3:1) gets CSS that steps every smaller text style up to 19px bold
// inside .oz-surface-spotlight, and every button to the large size, so small text can't land on the fill by mistake.

/** WCAG 2 large text: 24px, or 18.66px bold. 19px bold is the floor used here. */
export const LARGE_MIN = '1.1875rem';
const LARGE_REM = 1.5;
const LARGE_BOLD_REM = 18.66 / 16;
const BOLD = 700;

/** The smallest a size can render at, in rem: the first argument of clamp(), or the rem value. em and other units: null (unknown). */
export function minRem(size) {
  const v = String(size).trim();
  const first = /^clamp\(\s*([^,]+),/.exec(v)?.[1] ?? v;
  const m = /^([\d.]+)rem$/.exec(first.trim());
  return m ? +m[1] : null;
}

export const isLarge = (size, weight) => {
  const rem = minRem(size);
  if (rem === null) return false;
  return rem >= LARGE_REM || (rem >= LARGE_BOLD_REM && +weight >= BOLD);
};

/** Custom property overrides for one brand's resolved tokens (dist/json/<brand>-<mode>.json shape). */
export function largeTextDeclarations(tokens) {
  const out = [];
  for (const [name, s] of Object.entries(tokens.text ?? {})) {
    if (isLarge(s.size, s.weight)) continue;
    out.push(`  --oz-text-${name}-size: max(${s.size}, ${LARGE_MIN});`);
    if (+s.weight < BOLD) out.push(`  --oz-text-${name}-weight: ${BOLD};`);
  }
  // Components that size text from the scale directly (Button --sm and --lg).
  for (const [step, size] of Object.entries(tokens.font?.size ?? {})) {
    if (!isLarge(size, BOLD)) out.push(`  --oz-font-size-${step}: max(${size}, ${LARGE_MIN});`);
  }
  // Buttons: every size takes the large size, so the 19px bold label sits in proportion.
  const sizes = tokens.button?.size ?? {};
  for (const size of Object.keys(sizes).filter((k) => k !== 'lg' && sizes.lg)) {
    for (const prop of Object.keys(sizes[size])) out.push(`  --oz-button-size-${size}-${prop}: var(--oz-button-size-lg-${prop});`);
  }
  return out;
}

/** The selector a brand's spotlight sections match. The default brand also applies where no data-brand is set. */
export const spotlightSelector = (brand, isDefault) =>
  [isDefault && ':root:not([data-brand]) .oz-surface-spotlight', `[data-brand="${brand}"] .oz-surface-spotlight`].filter(Boolean).join(',\n');

/** The CSS block for a brand, or '' when its spotlight pair passes at any size. */
export function spotlightCss(brand, tokens, isDefault = false) {
  if (tokens.brand?.['spotlight-text'] !== 'large') return '';
  return `\n/* ${brand}: spotlight text is large only (brand.spotlight-text). */\n${spotlightSelector(brand, isDefault)} {\n${largeTextDeclarations(tokens).join('\n')}\n}\n`;
}
