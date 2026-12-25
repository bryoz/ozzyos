import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Text } from '../text/index.js';
import { Badge, type BadgeTone } from './index.js';

const meta = {
  title: 'Components/Feedback/Badge',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-badge',
  component: Badge,
  args: { children: 'Paid', tone: 'success', showIcon: false },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'error'] },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

const tones: Array<[BadgeTone, string]> = [
  ['neutral', 'Draft'],
  ['info', 'New'],
  ['success', 'Paid'],
  ['warning', 'Due soon'],
  ['error', 'Overdue'],
];
const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--oz-space-3)', alignItems: 'center' } as const;

/** A short, read-only status. The word carries the meaning. */
export const Default: Story = {};

/** Every tone, with and without its icon, on the page and on a card, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-4)' }}>
      <div style={row}>{tones.map(([t, w]) => <Badge key={t} tone={t}>{w}</Badge>)}</div>
      <div style={row}>{tones.map(([t, w]) => <Badge key={t} tone={t} showIcon>{w}</Badge>)}</div>
      <div style={{ ...row, padding: 'var(--oz-space-4)', background: 'var(--oz-surface-raised)', borderRadius: 'var(--oz-radius-md)' }}>
        {tones.map(([t, w]) => <Badge key={t} tone={t} showIcon>{w}</Badge>)}
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText('Overdue')[0]!.getAttribute('data-tone')).toBe('error');
  },
};

/** Beside a heading or in a table row, the badge sits on the text's middle line. */
export const InContext: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-3)' }}>
      <Text variant="heading-sm" tag="h2">Invoice 4821 <Badge tone="warning" showIcon>Due soon</Badge></Text>
      <Text>Order 4822 <Badge>Draft</Badge></Text>
    </div>
  ),
};

/** With forced colours on, fills disappear, so every badge keeps a border. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => <div style={row}>{tones.map(([t, w]) => <Badge key={t} tone={t} showIcon>{w}</Badge>)}</div>,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
