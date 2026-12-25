import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reducedMotion, reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../button/index.js';
import { Text } from '../text/index.js';
import * as icons from './index.js';
import { Icon, IconAlertCircle, IconCheck, IconCheckCircle, IconChevronDown, IconCopy, IconInfo, IconLoader, type IconData } from './index.js';

const ALL = Object.entries(icons).filter((e): e is [string, IconData] => e[0].startsWith('Icon') && typeof e[1] === 'object' && 'elements' in e[1]);

const meta = {
  title: 'Components/Content/Icon',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-icon',
  component: Icon,
  args: { icon: IconCheck, size: 'md', label: undefined, animation: undefined },
  argTypes: {
    icon: { control: 'select', options: ALL.map(([n]) => n), mapping: Object.fromEntries(ALL) },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    animation: { control: 'inline-radio', options: [undefined, 'spin', 'draw', 'rotate', 'pulse'], labels: { undefined: 'none' } },
  },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--oz-space-5)', alignItems: 'end' } as const;
const cell = { display: 'grid', justifyItems: 'center', gap: 'var(--oz-space-2)', width: '10rem' } as const;
const caption = { color: 'var(--oz-fg-muted)' } as const;

/** Decorative by default: hidden from assistive technology. It takes the text colour around it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  },
};

/** The first set. Placeholders, drawn to docs/ICONS.md, until the sourced set replaces them. */
export const AllIcons: Story = {
  render: () => (
    <div style={row}>
      {ALL.map(([name, icon]) => (
        <div key={name} style={cell}>
          <Icon icon={icon} size="lg" />
          <Text variant="code" tag="span" style={caption}>{name}</Text>
        </div>
      ))}
    </div>
  ),
};

/** Sizes: sm 16, md 20 (default), lg 24. Next to text of the matching size. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-3)' }}>
      <Text variant="body-sm"><Icon icon={IconInfo} size="sm" /> sm · beside body-sm</Text>
      <Text><Icon icon={IconInfo} /> md · beside body-md</Text>
      <Text variant="heading-sm" tag="h3"><Icon icon={IconInfo} size="lg" /> lg · beside a heading</Text>
    </div>
  ),
};

/** The four movements. Press the button to replay draw and to turn the chevron. Under reduced motion, only the loader moves, as a slow pulse. */
export const Animations: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [run, setRun] = useState(0);
    return (
      <div style={{ display: 'grid', gap: 'var(--oz-space-5)' }}>
        <div style={row}>
          <div style={cell}><Icon icon={IconLoader} size="lg" animation="spin" /><Text variant="code" tag="span" style={caption}>spin</Text></div>
          <div style={cell}><Icon key={run} icon={IconCheckCircle} size="lg" animation="draw" /><Text variant="code" tag="span" style={caption}>draw</Text></div>
          <div style={cell}><Icon icon={IconChevronDown} size="lg" animation={open ? 'rotate' : undefined} /><Text variant="code" tag="span" style={caption}>rotate</Text></div>
          <div style={cell}><Icon icon={IconInfo} size="lg" animation="pulse" /><Text variant="code" tag="span" style={caption}>pulse</Text></div>
        </div>
        <div><Button variant="secondary" onPress={() => { setOpen((o) => !o); setRun((r) => r + 1); }}>{open ? 'Close' : 'Open'} and replay</Button></div>
      </div>
    );
  },
  parameters: { chromatic: { pauseAnimationAtEnd: true } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Open and replay' }));
    await expect(canvasElement.querySelector('[data-icon="chevron-down"]')!.getAttribute('class')).toContain('oz-icon--rotate');
  },
};

/** Icons take the colour of the text around them, so they follow every brand and mode, and sit in buttons. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-4)' }}>
      <Text tone="default"><Icon icon={IconCheck} /> Default text colour</Text>
      <Text tone="muted"><Icon icon={IconInfo} /> Muted</Text>
      <Text tone="error"><Icon icon={IconAlertCircle} /> Error</Text>
      <Text tone="success"><Icon icon={IconCheckCircle} /> Success</Text>
      <div style={row}>
        <Button><Icon icon={IconCheck} /> Save</Button>
        <Button variant="secondary" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
        <Icon icon={IconAlertCircle} label="Warning" size="lg" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('img', { name: 'Warning' })).toBeTruthy();
    await expect(c.getByRole('button', { name: 'Copy link' })).toBeTruthy();
  },
};

/** With forced colours on, icons take the system text colour, and the link or button colour inside one. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => (
    <div style={row}>
      <Icon icon={IconInfo} size="lg" />
      <Button><Icon icon={IconCheck} /> Save</Button>
      <Button variant="secondary" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
    </div>
  ),
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };

/** With reduced motion on, nothing slides, fades or spins: changes happen at once (the loader pulses slowly instead). */
export const ReducedMotion: Story = { ...Animations, ...reducedMotion };
