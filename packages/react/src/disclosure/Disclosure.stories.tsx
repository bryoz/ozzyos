import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reducedMotion, reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Text } from '../text/index.js';
import { Disclosure, DisclosureGroup } from './index.js';

const meta = {
  title: 'Components/Navigation and disclosure/Disclosure',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-disclosure',
  component: Disclosure,
  args: { title: 'How do refunds work?', children: 'Refunds go back to the card you paid with, within 5 working days.' },
  decorators: [(Story) => <div style={{ maxWidth: '36rem' }}><Story /></div>],
} satisfies Meta<typeof Disclosure>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One section that people can skip. Enter or Space opens it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'How do refunds work?' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(within(canvasElement).getByText(/Refunds go back/)).toBeVisible();
    await userEvent.click(button);
  },
};

const Faq = (props: { allowsMultipleExpanded?: boolean }) => (
  <DisclosureGroup defaultExpandedKeys={['refunds', 'plan']} {...props}>
    <Disclosure id="refunds" title="How do refunds work?">Refunds go back to the card you paid with, within 5 working days.</Disclosure>
    <Disclosure id="plan" title="Can I change my plan?">Yes, at any time. The new price starts on your next invoice.</Disclosure>
    <Disclosure id="cancel" title="How do I cancel?">From Settings › Billing. You keep access until the end of the period.</Disclosure>
    <Disclosure id="legacy" title="Legacy plans" controlState="disabled">Not offered any more.</Disclosure>
  </DisclosureGroup>
);

/** An FAQ: two open, one closed, one disabled, on the page and on a card, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-6)' }}>
      <Faq />
      <div style={{ padding: 'var(--oz-space-4)', background: 'var(--oz-surface-raised)', borderRadius: 'var(--oz-radius-md)' }}>
        <Disclosure title="Advanced settings">
          <Text>Most people never need these.</Text>
        </Disclosure>
      </div>
    </div>
  ),
};

/** One at a time: opening one closes the other. Use it rarely; people often compare answers. */
export const OneAtATime: Story = {
  render: () => <Faq allowsMultipleExpanded={false} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'How do I cancel?' }));
    await expect(c.getAllByRole('button', { expanded: true })).toHaveLength(1);
  },
};

/** With forced colours on, the dividers and chevrons take the system's colours. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => <Faq />,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };

/** With reduced motion on, nothing slides, fades or spins: changes happen at once (the loader pulses slowly instead). */
export const ReducedMotion: Story = { ...AllStates, ...reducedMotion };
