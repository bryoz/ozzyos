import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../button/index.js';
import { Link } from '../link/index.js';
import { Alert } from './index.js';

const meta = {
  title: 'Components/Feedback/Alert',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-alert',
  component: Alert,
  args: { tone: 'warning', title: 'Your trial ends in 3 days', children: 'Add a payment method to keep your projects and data.' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'error'] },
    children: { control: 'text' },
    action: { table: { disable: true } },
  },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

const stack = { display: 'grid', gap: 'var(--oz-space-4)', maxWidth: '40rem' } as const;

/** A message about the page, in the flow above the content it refers to. */
export const Default: Story = {};

/** Every tone, with and without a title, an action and a dismiss button, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={stack}>
      <Alert title="Planned maintenance">Billing is read-only on Sunday 21 December, 06:00 to 08:00 GMT.</Alert>
      <Alert tone="success" onDismiss={() => {}} action={<Link href="#billing">View billing</Link>}>Your next invoice will be charged to the card ending 4242.</Alert>
      <Alert tone="warning" title="Your trial ends in 3 days" action={<Button variant="ghost">Add payment method</Button>}>Add a payment method to keep your projects and data.</Alert>
      <Alert tone="error" title="Payment failed" onDismiss={() => {}}>We couldn’t charge the card ending 4242. Update your card to keep your plan.</Alert>
    </div>
  ),
};

/** On a narrow card the action wraps under the body; the dismiss button stays top right. */
export const Narrow: Story = {
  render: () => (
    <div style={{ ...stack, maxWidth: '20rem' }}>
      <Alert tone="success" onDismiss={() => {}} action={<Link href="#billing">View billing</Link>}>Your next invoice will be charged to the card ending 4242.</Alert>
    </div>
  ),
};

/** Shown after an action, so it's announced. The app removes it on dismiss; focus moves to the next control. */
export const AnnouncedAndDismissed: Story = {
  render: function Render() {
    const [shown, setShown] = useState(false);
    return (
      <div style={stack}>
        <div><Button onPress={() => setShown(true)}>Update card</Button></div>
        {shown && <Alert tone="success" announce onDismiss={() => setShown(false)}>Card updated. Your next invoice will use the card ending 4242.</Alert>}
        <div><Button variant="secondary">Next step</Button></div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Update card' }));
    await expect(c.getByRole('status')).toBeTruthy();
    await userEvent.click(c.getByRole('button', { name: 'Close' }));
    await expect(c.queryByRole('status')).toBeNull();
    await expect(c.getByRole('button', { name: 'Next step' })).toHaveFocus();
  },
};

/** With forced colours on, the accent and icon circle take the system text colour. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => (
    <div style={stack}>
      <Alert tone="error" title="Payment failed" onDismiss={() => {}}>We couldn’t charge the card ending 4242.</Alert>
      <Alert tone="success">Card updated.</Alert>
    </div>
  ),
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
