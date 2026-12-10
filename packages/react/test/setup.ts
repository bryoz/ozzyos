// jsdom has no CSS.escape; React Aria's overlays (Select's list) call it. A minimal stand-in.
const css = (globalThis.CSS ??= {} as typeof CSS);
css.escape ??= (value: string) => value.replace(/[^\w-]/g, (c) => `\\${c}`);
