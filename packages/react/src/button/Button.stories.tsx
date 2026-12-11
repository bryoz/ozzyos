import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from './index.js';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Get started', variant: 'primary', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Disabled: Story = { args: { controlState: 'disabled' } };
/** An action inside text that looks like a link. Still a <button>. For navigation that looks like a button, use <Link variant="button">. */
export const LinkStyle: Story = {
  render: () => (
    <p className="oz-text-body-md">3 items in your basket. <Button variant="link">Show details</Button></p>
  ),
};
export const Sizes: Story = {
  render: () => (
    <div className="oz-cluster">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

/** Keyboard focus shows the focus ring (visual diff in Chromatic) and Enter activates. */
export const KeyboardFocus: Story = {
  args: { children: 'Focus me' },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Focus me' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('data-focus-visible');
  },
};

/** Windows High Contrast: Chromatic snapshots this story with forced colours active. */
export const ForcedColors: Story = {
  render: () => (
    <div className="oz-cluster">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button controlState="disabled">Disabled</Button>
    </div>
  ),
  parameters: { chromatic: { forcedColors: 'active', modes: { light: { brand: 'ozzy', theme: 'light' } } } },
};
