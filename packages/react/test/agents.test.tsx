import { describe, expect, it } from 'vitest';
import guide from '../AGENTS.md?raw';
import * as components from '../src/index.js';

describe('AGENTS.md', () => {
  it('names every exported component, so AI tools know it exists', () => {
    const missing = Object.keys(components).filter((name) => !new RegExp(`\\b${name}\\b`).test(guide));
    expect(missing).toEqual([]);
  });
});
