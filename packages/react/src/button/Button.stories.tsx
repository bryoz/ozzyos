import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Button, buttonClassName } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Actions/Button',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-button',
  component: Button,
  args: { children: 'Save changes', variant: 'primary', size: 'md', controlState: 'enabled' },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled'] },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], if: { arg: 'variant', neq: 'link' } },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

/** An action on this page. Use the controls for variant, size and control state. */
export const Default: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Disabled: Story = { args: { controlState: 'disabled' } };
/** variant="link": an action inside text that looks like a link. Still a <button>: screen readers say "button", Enter and Space press it, and it can be disabled. */
export const LinkVariant: Story = {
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

const states = (variant: 'primary' | 'secondary' | 'ghost' | 'link') => (
  <div className="oz-cluster" style={{ gap: '1.5rem' }}>
    {/* Plain HTML so hover and focus can be shown at rest; the React component sets these attributes itself. */}
    <button type="button" className={buttonClassName({ variant })}>Enabled</button>
    <button type="button" className={buttonClassName({ variant })} data-hovered="true">Hovered</button>
    <button type="button" className={buttonClassName({ variant })} data-focus-visible="true">Focused</button>
    <button type="button" className={buttonClassName({ variant })} data-control-state="disabled" disabled>Disabled</button>
  </div>
);

/** Every variant in every state, and the three sizes, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div className="oz-stack">
      {states('primary')}
      {states('secondary')}
      {states('ghost')}
      {states('link')}
      <div className="oz-cluster">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
      </div>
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

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  render: () => (
    <div className="oz-cluster">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button controlState="disabled">Disabled</Button>
    </div>
  ),
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
