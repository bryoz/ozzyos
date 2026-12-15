import { render, screen } from '@testing-library/react';
import { Button, Icon, IconAlertCircle, IconCheck, IconLoader } from '../src/index.js';
import * as all from '../src/icon/index.js';
import { expectNoAxeViolations } from './axe.js';
import generated from '../src/icon/icons.generated.ts?raw';
// @ts-expect-error: plain JS build script
import { render as renderModule } from '../scripts/icons.mjs';
// @ts-expect-error: plain JS build script
import { parseIcon } from '../../css/scripts/icons.js';

const svgs = import.meta.glob('../../css/icons/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const parsed = Object.keys(svgs).sort().map((p) => parseIcon(p.split('/').pop()!.slice(0, -4), svgs[p]));

describe('Icon', () => {
  it('is decorative by default: hidden from assistive technology, at the md size', () => {
    const { container } = render(<p>Saved <Icon icon={IconCheck} /></p>);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.getAttribute('class')).toBe('oz-icon');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.dataset.icon).toBe('check');
  });

  it('with a label it is an image with that name', () => {
    render(<Icon icon={IconAlertCircle} label="Warning" />);
    const img = screen.getByRole('img', { name: 'Warning' });
    expect(img.getAttribute('aria-hidden')).toBeNull();
  });

  it('sets size and animation classes, and keeps a passed className', () => {
    const { container } = render(<Icon icon={IconLoader} size="sm" animation="spin" className="x" />);
    expect(container.querySelector('svg')!.getAttribute('class')).toBe('oz-icon oz-icon--sm oz-icon--spin x');
  });

  it('draws each element in order, with pathLength on strokes and not on filled dots', () => {
    const { container } = render(<Icon icon={IconAlertCircle} />);
    const els = [...container.querySelector('svg')!.children];
    expect(els.map((e) => e.tagName)).toEqual(['circle', 'path', 'circle']);
    expect(els.map((e) => e.getAttribute('pathLength'))).toEqual(['1', '1', null]);
  });

  it('every icon is exported, and the generated file matches the SVGs', () => {
    expect(generated).toBe(renderModule(parsed));
    const names = Object.keys(all).filter((k) => k.startsWith('Icon') && k !== 'Icon');
    expect(names.length).toBeGreaterThanOrEqual(19);
  });

  it('has no axe violations, alone or inside an icon-only button', async () => {
    const { container } = render(<>
      <Icon icon={IconCheck} />
      <Icon icon={IconAlertCircle} label="Warning" />
      <Button aria-label="Copy link"><Icon icon={IconCheck} /></Button>
    </>);
    await expectNoAxeViolations(container);
  });
});

describe('icon rules (docs/ICONS.md)', () => {
  it('rejects an SVG that breaks a rule, naming the file', () => {
    const head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">';
    expect(() => parseIcon('ok', `${head}<path d="M5 12h14"/></svg>`)).not.toThrow();
    expect(() => parseIcon('grouped', `${head}<g><path d="M5 12h14"/></g></svg>`)).toThrow(/grouped\.svg/);
    expect(() => parseIcon('moved', `${head}<path d="M5 12h14" transform="rotate(4)"/></svg>`)).toThrow(/can't have transform/);
    expect(() => parseIcon('restart', `${head}<path d="M5 12h14M12 5v14"/></svg>`)).toThrow(/split it/);
    expect(() => parseIcon('small', head.replace('0 0 24 24', '0 0 16 16') + '<path d="M5 12h14"/></svg>')).toThrow(/viewBox/);
  });
});
