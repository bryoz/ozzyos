// Figma Plugin API script: creates or updates the OzzyOS variables and text styles from DATA.
// Don't run this file on its own: `pnpm --filter @ozzyos/tokens figma` writes
// dist/figma/<brand>.sync.js, which is DATA followed by this file. Run that in Figma
// (through the Figma MCP use_figma tool, or a script runner plugin).
//
// Safe to re-run. It matches collections, modes, variables and styles by name, updates
// values in place (so anything bound to them keeps working), and never deletes. Names in
// Figma that are no longer in the tokens are listed under `notInTokens` for a person to review.

/* global DATA, figma */
const report = { created: [], updated: 0, notInTokens: [], warnings: [] };

const hex = (h) => {
  const c = h.replace('#', '');
  return { r: parseInt(c.slice(0, 2), 16) / 255, g: parseInt(c.slice(2, 4), 16) / 255, b: parseInt(c.slice(4, 6), 16) / 255 };
};
const rgba = (s) => {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(s);
  if (!m) throw new Error(`Unsupported colour: ${s}`);
  return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255, a: m[4] === undefined ? 1 : +m[4] };
};
const toColor = (v) => (v.startsWith('#') ? hex(v) : rgba(v));

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const allVariables = await figma.variables.getLocalVariablesAsync();

async function collection(name, modeNames) {
  let c = collections.find((x) => x.name === name);
  if (!c) {
    c = figma.variables.createVariableCollection(name);
    c.renameMode(c.modes[0].modeId, modeNames[0]);
    report.created.push(`collection ${name}`);
  }
  for (const [i, m] of modeNames.entries()) {
    if (!c.modes.find((x) => x.name === m)) {
      if (i === 0 && c.modes.length === 1) c.renameMode(c.modes[0].modeId, m);
      else c.addMode(m);
    }
  }
  const modes = Object.fromEntries(c.modes.map((m) => [m.name, m.modeId]));
  const vars = new Map(allVariables.filter((v) => v.variableCollectionId === c.id).map((v) => [v.name, v]));
  return { c, modes, vars, seen: new Set() };
}

function variable(col, name, type) {
  col.seen.add(name);
  let v = col.vars.get(name);
  if (v && v.resolvedType !== type) throw new Error(`${col.c.name}/${name} is ${v.resolvedType}, tokens say ${type}`);
  if (!v) {
    v = figma.variables.createVariable(name, col.c, type);
    col.vars.set(name, v);
    report.created.push(`${col.c.name}/${name}`);
  } else report.updated++;
  return v;
}

function finish(col) {
  for (const name of col.vars.keys()) if (!col.seen.has(name)) report.notInTokens.push(`${col.c.name}/${name}`);
}

// ---- Base: primitives, hidden from pickers ----
const base = await collection(DATA.collections.base, ['Value']);
const baseMode = base.modes.Value;
const alias = (name) => {
  const target = base.vars.get(name);
  if (!target) throw new Error(`Base variable missing: ${name}`);
  return figma.variables.createVariableAlias(target);
};
// Raw values first, then aliases within Base (e.g. color/midnight → color/cobalt/5).
for (const pass of ['raw', 'alias']) {
  for (const t of DATA.base) {
    const isAlias = Boolean(t.value && t.value.alias);
    if ((pass === 'alias') !== isAlias) continue;
    const v = variable(base, t.name, t.type);
    const value = isAlias ? alias(t.value.alias) : t.type === 'COLOR' ? toColor(t.value.color) : t.value;
    v.setValueForMode(baseMode, value);
    v.scopes = [];
    v.setVariableCodeSyntax('WEB', `var(${t.css})`);
    v.description = t.description || (isAlias ? `Alias of ${t.value.alias}` : '');
  }
}
finish(base);

// ---- Color: semantic, Light and Dark ----
const color = await collection(DATA.collections.color.name, DATA.collections.color.modes);
for (const t of DATA.color) {
  const v = variable(color, t.name, 'COLOR');
  for (const [mode, val] of Object.entries(t.values)) v.setValueForMode(color.modes[mode], val.alias ? alias('color/' + val.alias.replace(/^color\//, '')) : toColor(val.color));
  v.scopes = t.scopes;
  v.setVariableCodeSyntax('WEB', `var(${t.css})`);
  v.description = t.description;
}
finish(color);

// ---- Component: per-component tokens, one mode. Colours alias Color, so they follow its mode. ----
const component = await collection(DATA.collections.component, ['Value']);
// Component tokens that alias other component tokens (option/min-height → field/min-height) go second.
const ordered = [...(DATA.component || [])].sort((a, b) => (a.value.collection === 'component') - (b.value.collection === 'component'));
for (const t of ordered) {
  const v = variable(component, t.name, t.type);
  let value = t.value.value;
  if (t.value.alias) {
    const from = { color, base, component }[t.value.collection];
    const target = from.vars.get(t.value.alias);
    if (!target) throw new Error(`${t.name}: ${from.c.name}/${t.value.alias} missing`);
    value = figma.variables.createVariableAlias(target);
  }
  v.setValueForMode(component.modes.Value, value);
  v.scopes = t.scopes;
  v.setVariableCodeSyntax('WEB', `var(${t.css})`);
  v.description = t.description || (t.value.alias ? `Alias of ${t.value.alias}` : '');
}
finish(component);

// ---- Effects: shadow tokens as effect styles, each layer's colour bound to a Color variable ----
const effectStyles = await figma.getLocalEffectStylesAsync();
for (const e of DATA.effects || []) {
  let style = effectStyles.find((x) => x.name === e.name);
  if (!style) {
    style = figma.createEffectStyle();
    style.name = e.name;
    report.created.push(`effect style ${e.name}`);
  } else report.updated++;
  style.description = e.description;
  style.effects = e.layers.map((l) => {
    const target = color.vars.get(l.variable);
    if (!target) throw new Error(`${e.name}: Color/${l.variable} missing`);
    const effect = { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 1 }, offset: { x: l.x, y: l.y }, radius: l.blur, spread: l.spread, visible: true, blendMode: 'NORMAL' };
    return figma.variables.setBoundVariableForEffect(effect, 'color', target);
  });
}

// ---- Typography: per text style, Desktop and Mobile ----
const typo = await collection(DATA.collections.typography.name, DATA.collections.typography.modes);
const fonts = await figma.listAvailableFontsAsync();
const STYLE_NAMES = {
  100: ['Thin'], 200: ['ExtraLight', 'Extra Light'], 300: ['Light'], 400: ['Regular'], 500: ['Medium'],
  600: ['SemiBold', 'Semi Bold'], 700: ['Bold'], 800: ['ExtraBold', 'Extra Bold'], 900: ['Black'],
};
const fontFor = (family, weight) => {
  const styles = fonts.filter((f) => f.fontName.family === family).map((f) => f.fontName.style);
  const style = (STYLE_NAMES[weight] || []).find((s) => styles.includes(s));
  if (!style) throw new Error(`Figma has no ${family} at weight ${weight}. Available: ${styles.join(', ') || 'none'}`);
  return { family, style };
};
const textStyles = await figma.getLocalTextStylesAsync();
const styleNames = new Set();

for (const s of DATA.styles) {
  const pre = `text/${s.name}/`;
  const set = (suffix, type, scopes, perMode, describe = '') => {
    const v = variable(typo, pre + suffix, type);
    for (const mode of DATA.collections.typography.modes) {
      const val = perMode(mode);
      v.setValueForMode(typo.modes[mode], val && typeof val === 'object' && val.alias ? alias(val.alias) : val);
    }
    v.scopes = scopes;
    v.setVariableCodeSyntax('WEB', `var(${s.css}${suffix})`);
    v.description = describe;
    return v;
  };
  const vFamily = set('family', 'STRING', ['FONT_FAMILY'], () => s.family);
  const vWeight = set('weight', 'FLOAT', ['FONT_WEIGHT'], () => (s.weight.alias ? s.weight : s.weight.value));
  const vSize = set('size', 'FLOAT', ['FONT_SIZE'], (m) => (s.size[m].alias ? s.size[m] : s.size[m].value));
  const vLine = set('line-height', 'FLOAT', ['LINE_HEIGHT'], (m) => s.lineHeight[m], 'Pixels here; unitless ratio in code.');
  const vTrack = set('tracking', 'FLOAT', ['LETTER_SPACING'], (m) => s.tracking[m], 'Pixels here; em in code.');

  const font = fontFor(s.family.fontFamily, s.weight.value);
  await figma.loadFontAsync(font);
  styleNames.add(s.name);
  let style = textStyles.find((x) => x.name === s.name);
  if (!style) {
    style = figma.createTextStyle();
    style.name = s.name;
    report.created.push(`text style ${s.name}`);
  }
  style.description = s.description;
  style.fontName = font;
  style.fontSize = s.size.Desktop.value;
  style.lineHeight = { value: s.lineHeight.Desktop, unit: 'PIXELS' };
  style.letterSpacing = { value: s.tracking.Desktop, unit: 'PIXELS' };
  style.textCase = s.uppercase ? 'UPPER' : 'ORIGINAL';
  for (const [field, v] of [['fontFamily', vFamily], ['fontWeight', vWeight], ['fontSize', vSize], ['lineHeight', vLine], ['letterSpacing', vTrack]]) {
    try {
      style.setBoundVariable(field, v);
    } catch (e) {
      report.warnings.push(`${s.name}.${field}: ${e.message}`);
    }
  }
}
finish(typo);
for (const st of textStyles) if (!styleNames.has(st.name)) report.notInTokens.push(`text style ${st.name}`);

return { brand: DATA.brand, ...report, created: report.created.length ? report.created : 'nothing new' };
