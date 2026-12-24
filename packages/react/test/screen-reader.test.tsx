import pkg from '../package.json';
import checks from '../../../docs/screen-reader/checks.json';
import results from '../../../docs/screen-reader/results.json';

/**
 * Screen reader checks (docs/screen-reader/checks.json) and results (results.json), shown on each
 * component's Storybook page. Every component page needs checks; every result must match them; and
 * from 1.0.0 every component needs a full, passing run on each target that 1.0 requires.
 */
type Answer = 'pass' | 'fail' | 'na';
type Run = {
  target: string; screenReader: string; browser: string; os: string; date: string; ozzyos: string;
  components: Record<string, { checks: Record<string, Answer>; notes?: string }>;
};
const runs = results.runs as Run[];
const components = checks.components as Record<string, { id: string; story: string; do: string; expect: string }[]>;
const targets = checks.targets.map((t) => t.id);

const stories = import.meta.glob('../src/**/*.stories.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const storyFiles = Object.values(stories)
  // A component page has the id components-<name>; the checks are keyed by the last part of its title.
  .map((src) => ({ title: src.match(/\n {2}title: '([^']+)',\n(?: {2}\/\/[^\n]*\n)? {2}id: 'components-/)?.[1].split('/').pop(), src }))
  .filter((f): f is { title: string; src: string } => Boolean(f.title));

describe('Screen reader checks', () => {
  it('every component page has at least two checks', () => {
    const missing = storyFiles.map((f) => f.title).filter((t) => (components[t]?.length ?? 0) < 2);
    expect(missing).toEqual([]);
  });

  it('every check names a story that exists, and ids are unique', () => {
    const bad = storyFiles.flatMap(({ title, src }) =>
      (components[title] ?? []).filter((c, i, all) =>
        !new RegExp(`export const ${c.story}\\b`).test(src) || all.findIndex((o) => o.id === c.id) !== i,
      ).map((c) => `${title}.${c.id}`),
    );
    expect(bad).toEqual([]);
  });

  it('no checks for a component that has no page', () => {
    const titles = new Set(storyFiles.map((f) => f.title));
    expect(Object.keys(components).filter((c) => !titles.has(c))).toEqual([]);
  });
});

describe('Screen reader results', () => {
  it('every run says what was used, and when', () => {
    const bad = runs.filter((r) =>
      !targets.includes(r.target) || !r.screenReader || !r.browser || !r.os ||
      !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !/^\d+\.\d+\.\d+$/.test(r.ozzyos),
    );
    expect(bad).toEqual([]);
  });

  it('every answer is for a known check, and every failure has notes', () => {
    const bad = runs.flatMap((r) => Object.entries(r.components).flatMap(([name, entry]) => {
      const ids = new Set((components[name] ?? []).map((c) => c.id));
      const unknown = Object.entries(entry.checks).filter(([id, a]) => !ids.has(id) || !['pass', 'fail', 'na'].includes(a));
      const unexplained = Object.values(entry.checks).includes('fail') && !entry.notes?.trim();
      return [...unknown.map(([id]) => `${r.date} ${name}.${id}`), ...(unexplained ? [`${r.date} ${name}: fail without notes`] : [])];
    }));
    expect(bad).toEqual([]);
  });

  it('from 1.0.0, every component passes on each required target', () => {
    const required = checks.targets.filter((t) => t.requiredFor === '1.0').map((t) => t.id);
    const latest = (name: string, target: string) =>
      runs.filter((r) => r.target === target && r.components[name]).sort((a, b) => b.date.localeCompare(a.date))[0];
    const gaps = Object.keys(components).flatMap((name) => required.flatMap((target) => {
      const entry = latest(name, target)?.components[name];
      const ok = entry && components[name].every((c) => ['pass', 'na'].includes(entry.checks[c.id]));
      return ok ? [] : [`${name} on ${target}`];
    }));
    // Before 1.0 the gaps are expected: the Accessibility / Screen readers page lists them.
    expect(Number(pkg.version.split('.')[0]) >= 1 ? gaps : []).toEqual([]);
  });
});
