import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../button/index.js';
import { Text } from '../text/index.js';
import { Card } from './index.js';

const meta = {
  title: 'Components/Content/Card',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-card',
  component: Card,
  args: { padding: 'md', as: 'div', children: null },
  argTypes: {
    padding: { control: 'inline-radio', options: ['md', 'lg', 'none'] },
    as: { control: 'inline-radio', options: ['div', 'section', 'article', 'li'] },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

const content = (
  <>
    <Text variant="heading-sm" tag="h2">Notifications</Text>
    <Text>Choose what we email you about. You can change this at any time.</Text>
    <div style={{ display: 'flex', gap: 'var(--oz-space-2)' }}>
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
    </div>
  </>
);

// A stand-in picture: a soft gradient, decorative (alt="").
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="hsl(30 45% 70%)"/><stop offset="1" stop-color="hsl(70 45% 45%)"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/></svg>',
)}`;
const media = <img src={picture} alt="" style={{ display: 'block', inlineSize: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />;

/** A surface for any content. Card adds no heading or actions: those are content. */
export const Default: Story = {
  render: (args) => <div style={{ maxInlineSize: '22rem' }}><Card {...args}>{content}</Card></div>,
};

/** The three paddings, in every brand and mode. `none` lets media run to the edges; the corners clip it. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-4)', gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))', alignItems: 'start' }}>
      <Card>{content}</Card>
      <Card padding="lg">{content}</Card>
      <Card padding="none">
        {media}
        <div style={{ display: 'grid', gap: 'var(--oz-space-2)', padding: 'var(--oz-space-4)' }}>
          <Text variant="label-sm" tag="p">Now playing</Text>
          <Text variant="heading-sm" tag="p">Episode 42 · 32 min</Text>
        </div>
      </Card>
    </div>
  ),
};

/** A section of the page: `as="section"` named by the heading inside it. */
export const AsSection: Story = {
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Card as="section" aria-labelledby="card-notifications">
        <Text variant="heading-sm" tag="h2" id="card-notifications">Notifications</Text>
        <Text>Choose what we email you about.</Text>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('region', { name: 'Notifications' })).toBeTruthy();
  },
};

/** A list of cards: a `<ul>` with `as="li"`, so screen readers announce how many there are. */
export const AsList: Story = {
  render: () => (
    <ul style={{ display: 'grid', gap: 'var(--oz-space-3)', padding: 0, margin: 0, maxInlineSize: '22rem' }}>
      {['Invoices', 'Payments', 'Receipts'].map((t) => (
        <Card as="li" key={t}><Text variant="label-md" tag="p">{t}</Text></Card>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole('listitem')).toHaveLength(3);
    await expect(getComputedStyle(c.getAllByRole('listitem')[0]!).listStyleType).toBe('none');
  },
};

/** With forced colours on, the surface goes, and the edge keeps the card's shape. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => <div style={{ maxInlineSize: '22rem' }}><Card>{content}</Card></div>,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
