import pkg from '../package.json';

/**
 * The deprecation policy (CONTRIBUTING.md): every @deprecated names the version that removes it, at least
 * two minor releases after it was deprecated, and warns once in development. This test fails when the
 * package reaches a removal version that is still in the code, so a promised removal can't slip.
 */
const sources = import.meta.glob('../src/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const deprecations = Object.entries(sources)
  .filter(([path]) => !path.includes('.stories.') && !path.endsWith('/deprecated.ts'))
  .flatMap(([path, src]) => [...src.matchAll(/@deprecated([^\n]*)/g)].map((m) => ({ path, text: m[1] })));

const parse = (v: string) => v.split('.').map(Number) as [number, number, number];
const atLeast = (a: string, b: string) => {
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return true;
};

describe('Deprecations', () => {
  it('each @deprecated says what to use instead and the version that removes it', () => {
    const vague = deprecations.filter(({ text }) => !/Use .+\. Removed in \d+\.\d+\.\d+\./.test(text));
    expect(vague).toEqual([]);
  });

  it('nothing is still in the code at or after its removal version', () => {
    const overdue = deprecations.filter(({ text }) => atLeast(pkg.version, text.match(/Removed in (\d+\.\d+\.\d+)/)![1]));
    expect(overdue).toEqual([]);
  });

  it('each deprecated prop warns in development', () => {
    const files = new Set(deprecations.map(({ path }) => path));
    const silent = [...files].filter((path) => !sources[path].includes('warnDeprecated('));
    expect(silent).toEqual([]);
  });
});
