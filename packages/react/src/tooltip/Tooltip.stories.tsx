import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reducedMotion, reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../button/index.js';
import { Icon, IconCopy, IconExternalLink, IconMoreHorizontal, IconPlus } from '../icon/index.js';
import { Tooltip, TooltipTrigger } from './index.js';

const meta = {
  title: 'Components/Feedback/Tooltip',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-tooltip',
  component: Tooltip,
  args: { children: 'Copy link', placement: 'top' },
  argTypes: { placement: { control: 'inline-radio', options: ['top', 'bottom', 'start', 'end'] } },
  decorators: [(Story) => <div style={{ padding: 'var(--oz-space-8) var(--oz-space-6)' }}><Story /></div>],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Names an icon-only button. Hover for 600ms, or Tab to it, to see it. */
export const Default: Story = {
  render: (args) => (
    <TooltipTrigger>
      <Button variant="ghost" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    const tip = await screen.findByRole('tooltip');
    await expect(tip).toHaveTextContent('Copy link');
    await expect(c.getByRole('button', { name: 'Copy link' })).toHaveAttribute('aria-describedby', tip.id);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  },
};

// Each trigger gets a column wider than the longest tooltip, so open tooltips don't overlap.
const row = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 17rem)', justifyItems: 'center', rowGap: 'var(--oz-space-10)' } as const;

/** Hovering opens it after a short delay, so it doesn't flash while the pointer passes (the delay is checked in the unit tests). */
export const Hover: Story = {
  render: (args) => (
    <TooltipTrigger>
      <Button variant="ghost" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Move the pointer first: React Aria only opens on hover once the pointer is the last input used.
    await userEvent.hover(canvasElement);
    await userEvent.hover(c.getByRole('button', { name: 'Copy link' }));
    await expect(await screen.findByRole('tooltip', {}, { timeout: 2000 })).toHaveTextContent('Copy link');
    await userEvent.unhover(c.getByRole('button', { name: 'Copy link' }));
  },
};

/** Shown on several triggers at once, short and long, on the page and on a card, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-10)', paddingBlockStart: 'var(--oz-space-8)' }}>
      <div style={row}>
        <TooltipTrigger isOpen>
          <Button variant="ghost" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
          <Tooltip>Copy link</Tooltip>
        </TooltipTrigger>
        <TooltipTrigger isOpen>
          <Button variant="secondary" aria-label="Add item"><Icon icon={IconPlus} /></Button>
          <Tooltip>Add item</Tooltip>
        </TooltipTrigger>
        <TooltipTrigger isOpen>
          <Button variant="ghost" aria-label="Download the invoice as a PDF, with VAT shown"><Icon icon={IconExternalLink} /></Button>
          <Tooltip>Download the invoice as a PDF, with VAT shown</Tooltip>
        </TooltipTrigger>
      </div>
      <div style={{ ...row, padding: 'var(--oz-space-8) var(--oz-space-4) var(--oz-space-4)', background: 'var(--oz-surface-raised)', borderRadius: 'var(--oz-radius-md)' }}>
        <TooltipTrigger isOpen>
          <Button variant="ghost" aria-label="More actions"><Icon icon={IconMoreHorizontal} /></Button>
          <Tooltip placement="bottom">More actions</Tooltip>
        </TooltipTrigger>
      </div>
    </div>
  ),
};

/** With forced colours on, the tooltip takes the system's colours and keeps its border. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => (
    <TooltipTrigger isOpen>
      <Button variant="ghost" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
      <Tooltip>Copy link</Tooltip>
    </TooltipTrigger>
  ),
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };

/** With reduced motion on, nothing slides, fades or spins: changes happen at once (the loader pulses slowly instead). */
export const ReducedMotion: Story = { ...AllStates, ...reducedMotion };
