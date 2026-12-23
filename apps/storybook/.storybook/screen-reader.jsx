// Screen reader checks and results (docs/screen-reader/*.json) shown in Storybook:
// - ScreenReaderResults: the block at the end of each component's docs page.
// - ScreenReaderCoverage: every component against every target, for the Accessibility pages.
// - ScreenReaderRecorder: a form for one run that produces the JSON to paste into results.json.
import { useEffect, useMemo, useState } from 'react';
import { Controls, Description, Primary, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks';
import { Button, Radio, RadioGroup, Select, SelectOption, Text, TextArea, TextField } from '@ozzyos/react';
import checks from '../../../docs/screen-reader/checks.json';
import results from '../../../docs/screen-reader/results.json';
import pkg from '../../../packages/react/package.json';

const { targets, components } = checks;
const STATUS = { pass: 'Pass', fail: 'Fail', na: 'Not applicable' };

/** Storybook's id for a story: components-textfield--value-states. */
export const storyId = (component, story) =>
  `components-${component.toLowerCase()}--${story.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;

/** The story on its own, without Storybook around it: the page to test with a screen reader. */
export const isolated = (component, story) => `iframe.html?id=${storyId(component, story)}&viewMode=story`;

/** The newest run for each target that covers the component. */
export function latestRuns(component) {
  const byTarget = {};
  for (const run of results.runs) {
    if (!run.components[component]) continue;
    const seen = byTarget[run.target];
    if (!seen || run.date > seen.date) byTarget[run.target] = run;
  }
  return byTarget;
}

/** passed: every check answered and none failed. */
function summary(component, run) {
  if (!run) return { label: 'Not tested', tone: 'muted' };
  const answers = run.components[component].checks;
  const ids = components[component].map((c) => c.id);
  if (ids.some((id) => answers[id] === 'fail')) return { label: 'Fails', tone: 'error' };
  if (ids.some((id) => !answers[id])) return { label: 'Partly tested', tone: 'warning' };
  return { label: 'Passes', tone: 'success' };
}

const table = { borderCollapse: 'collapse', width: '100%', fontSize: 14 };
const cell = { borderBottom: '1px solid rgb(0 0 0 / 12%)', padding: '8px 12px 8px 0', verticalAlign: 'top', textAlign: 'left' };
const toneColour = { success: '#1a7f37', error: '#c62828', warning: '#9a6700', muted: '#5f6b7a' };
const Status = ({ label, tone }) => <strong style={{ color: toneColour[tone] }}>{label}</strong>;
const runLabel = (run) => `${run.screenReader}, ${run.browser}, ${run.os}. OzzyOS ${run.ozzyos}, ${run.date}`;

export function ScreenReaderResults({ component }) {
  const list = components[component];
  if (!list) return null;
  const runs = latestRuns(component);
  return (
    <section>
      <h2 id="screen-readers">Screen readers</h2>
      <p>
        What to check, and the latest result on each screen reader. A dash means not tested yet. How to test:{' '}
        <a href="./?path=/docs/accessibility-screen-readers--docs" target="_top">Accessibility / Screen readers</a>.
      </p>
      <table style={table}>
        <thead>
          <tr>
            <th style={cell}>Check</th>
            <th style={cell}>Expect</th>
            {targets.map((t) => <th key={t.id} style={cell}>{t.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {list.map((c) => (
            <tr key={c.id}>
              <td style={cell}>
                <a href={isolated(component, c.story)} target="_blank" rel="noreferrer">{c.story}</a>: {c.do}
              </td>
              <td style={cell}>{c.expect}</td>
              {targets.map((t) => {
                const answer = runs[t.id]?.components[component].checks[c.id];
                return <td key={t.id} style={cell}>{answer ? <Status label={STATUS[answer]} tone={{ pass: 'success', fail: 'error', na: 'muted' }[answer]} /> : '–'}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {targets.map((t) => {
        const run = runs[t.id];
        const notes = run?.components[component].notes;
        return run ? <p key={t.id}><strong>{t.label}:</strong> {runLabel(run)}.{notes ? ` ${notes}` : ''}</p> : null;
      })}
    </section>
  );
}

export function ScreenReaderCoverage() {
  return (
    <table style={table}>
      <thead>
        <tr>
          <th style={cell}>Component</th>
          {targets.map((t) => <th key={t.id} style={cell}>{t.label}{t.requiredFor ? ` (needed for ${t.requiredFor})` : ''}</th>)}
        </tr>
      </thead>
      <tbody>
        {Object.keys(components).map((name) => {
          const runs = latestRuns(name);
          return (
            <tr key={name}>
              <td style={cell}><a href={`./?path=/docs/components-${name.toLowerCase()}--docs`} target="_top">{name}</a></td>
              {targets.map((t) => {
                const run = runs[t.id];
                return <td key={t.id} style={cell}><Status {...summary(name, run)} />{run ? ` · ${run.ozzyos}, ${run.date}` : ''}</td>;
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const STORE = 'ozzyos-screen-reader-run';
const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({ target: '', screenReader: '', browser: '', os: '', date: today(), components: {} });

/** A form for one run (one screen reader, one browser). Saved in this browser as you go. */
export function ScreenReaderRecorder() {
  const [run, setRun] = useState(() => {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return blank(); }
  });
  const [component, setComponent] = useState(Object.keys(components)[0]);
  const [copied, setCopied] = useState(false);
  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(run)); }, [run]);

  // Any change makes the copied results out of date.
  const update = (fn) => { setCopied(false); setRun(fn); };
  const set = (patch) => update((r) => ({ ...r, ...patch }));
  const entry = run.components[component] ?? { checks: {}, notes: '' };
  const setEntry = (patch) => update((r) => ({ ...r, components: { ...r.components, [component]: { ...entry, ...patch } } }));

  const output = useMemo(() => {
    const done = Object.fromEntries(Object.entries(run.components).filter(([, e]) => Object.keys(e.checks).length));
    return JSON.stringify({ ...run, ozzyos: pkg.version, components: done }, null, 2);
  }, [run]);

  const row = { display: 'grid', gap: 'var(--oz-space-4)', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))' };
  return (
    <div style={{ display: 'grid', gap: 'var(--oz-space-6)', padding: 'var(--oz-space-5)', background: 'var(--oz-surface-bg)', color: 'var(--oz-fg-default)', borderRadius: 8 }}>
      <div style={row}>
        <Select label="Target" isRequired value={run.target || null} onChange={(target) => set({ target })} presentation="custom">
          {targets.map((t) => <SelectOption key={t.id} id={t.id}>{t.label}</SelectOption>)}
        </Select>
        <TextField isRequired label="Screen reader and version" description="e.g. VoiceOver, macOS 16.2" value={run.screenReader} onChange={(screenReader) => set({ screenReader })} />
        <TextField isRequired label="Browser and version" description="e.g. Safari 19.2" value={run.browser} onChange={(browser) => set({ browser })} />
        <TextField isRequired label="Operating system and version" description="e.g. macOS 16.2" value={run.os} onChange={(os) => set({ os })} />
        <TextField isRequired label="Date" description="YYYY-MM-DD" value={run.date} onChange={(date) => set({ date })} />
      </div>
      <Select label="Component" isRequired value={component} onChange={(c) => c && setComponent(c)} presentation="custom">
        {Object.keys(components).map((name) => <SelectOption key={name} id={name}>{name}</SelectOption>)}
      </Select>
      {components[component].map((c) => (
        <RadioGroup
          key={`${component}-${c.id}`}
          label={`${c.story}: ${c.do}`}
          description={`Expect: ${c.expect}`}
          orientation="horizontal"
          isRequired
          value={entry.checks[c.id] ?? null}
          onChange={(answer) => setEntry({ checks: { ...entry.checks, [c.id]: answer } })}
        >
          <Radio value="pass">Pass</Radio>
          <Radio value="fail">Fail</Radio>
          <Radio value="na">Not applicable</Radio>
        </RadioGroup>
      ))}
      <TextArea label="Notes" description="What you heard for anything that failed, and anything odd that passed." value={entry.notes} onChange={(notes) => setEntry({ notes })} />
      <div style={{ display: 'flex', gap: 'var(--oz-space-3)', flexWrap: 'wrap' }}>
        <Button onPress={() => navigator.clipboard.writeText(output).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy results'}</Button>
        <Button variant="ghost" onPress={() => update(blank())}>Start a new run</Button>
      </div>
      <section aria-labelledby="sr-output">
        <Text variant="heading-xs" tag="h2" id="sr-output">Results for results.json</Text>
        <Text variant="body-sm">Add this to the runs list in docs/screen-reader/results.json, or paste it to Claude.</Text>
        <pre style={{ maxHeight: 320, overflow: 'auto', padding: 'var(--oz-space-3)', background: 'var(--oz-surface-raised)', border: '1px solid var(--oz-border-default)', borderRadius: 8, fontSize: 13 }}>{output}</pre>
      </section>
    </div>
  );
}

/** Autodocs page for every component: Storybook's default blocks, then the screen reader results. */
export function DocsPage() {
  const { preparedMeta } = useOf('meta');
  // Component pages keep the id components-<name> wherever the sidebar puts them.
  const component = preparedMeta.id?.startsWith('components-') ? preparedMeta.title.split('/').pop() : null;
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <Primary />
      <Controls />
      <Stories />
      {component && <ScreenReaderResults component={component} />}
    </>
  );
}
