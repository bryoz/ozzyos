/* global process, console */
// Bundle budget: each component's own code, minified and gzipped, must stay under 10 kB.
// React and React Aria are external: apps pay for them once and share them between components.
// The size with React Aria is reported too, so a jump shows on the PR (in the job summary on CI).
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { appendFileSync } from 'node:fs';
import config from '../tsup.config.ts';

const BUDGET = 10 * 1024;
const react = ['react', 'react-dom', 'react/jsx-runtime'];
const reactAria = ['react-aria-components', 'react-aria', 'react-stately', '@react-aria/*', '@react-stately/*', '@internationalized/*', '@react-types/*'];

const size = async (entry, external) => {
  const out = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', write: false, external, logLevel: 'error' });
  return gzipSync(out.outputFiles[0].contents, { level: 9 }).length;
};
const kB = (n) => `${(n / 1024).toFixed(1)} kB`;

const entries = Object.keys(config.entry).filter((name) => name !== 'index');
const rows = [];
for (const name of entries) {
  const file = `dist/${name}.js`;
  rows.push({ name: name.replace('/index', ''), own: await size(file, [...react, ...reactAria]), withAria: await size(file, react) });
}

const over = rows.filter((r) => r.own > BUDGET);
const table = ['| Component | Own code (budget 10 kB) | With React Aria |', '|---|---|---|', ...rows.map((r) => `| ${r.name} | ${kB(r.own)}${r.own > BUDGET ? ' ❌' : ''} | ${kB(r.withAria)} |`)].join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### @ozzyos/react bundle size (minified, gzipped)\n\n${table}\n`);
if (over.length) {
  console.error(`\nOver the 10 kB budget: ${over.map((r) => r.name).join(', ')}`);
  process.exit(1);
}
