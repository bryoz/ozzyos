import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { TextField } from './index.js';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: {
    label: 'Email address',
    description: 'We’ll only use this to send your receipt.',
    isRequired: true,
    controlState: 'enabled',
    valueState: 'neutral',
  },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
    valueState: { control: 'inline-radio', options: ['neutral', 'error', 'success', 'information'] },
  },
  // Single fields at a realistic width; grid stories set parameters.wide.
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '22rem' }}><Story /></div>],
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))', gap: '2rem 1.5rem', alignItems: 'start' } as const;

export const Default: Story = {};

export const Filled: Story = { args: { defaultValue: 'sam@dowlsoft.com' } };

/** Control state: one at a time. Hidden isn't shown: a hidden field isn't rendered. */
export const ControlStates: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div style={grid}>
      <TextField {...args} label="Enabled" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Disabled" controlState="disabled" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Read only" controlState="readOnly" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Display only" controlState="displayOnly" value="sam@dowlsoft.com" />
    </div>
  ),
};

/** Value state: the result of validation, shown below the input. Warning comes in a later release. */
export const ValueStates: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div style={grid}>
      <TextField {...args} label="Neutral" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Error" defaultValue="sam@dowlsoft" valueState="error"
        valueStateMessage="Enter an email address in the correct format, like name@example.com" />
      <TextField {...args} label="Success" defaultValue="sam@dowlsoft.com" valueState="success" valueStateMessage="Email address verified." />
      <TextField {...args} label="Information" defaultValue="sam@dowlsoft.com" valueState="information"
        valueStateMessage="We’ll send a sign-in link to this address." />
    </div>
  ),
};

/** Required is an additional state. Fields that aren't required say so after the label. */
export const Optional: Story = { args: { label: 'Phone', isRequired: false, description: undefined } };

export const WithPlaceholder: Story = {
  args: { label: 'Website', description: 'Your company’s homepage.', placeholder: 'https://dowlsoft.com' },
};

/** Keyboard focus shows the ring, and typing updates the value. */
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email address' });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard('sam@dowlsoft.com');
    await expect(input).toHaveValue('sam@dowlsoft.com');
  },
};

/** Every state in every brand and mode, for visual review. */
export const AllStates: Story = {
  parameters: { wide: true, chromatic: { modes: allModes } },
  render: (args) => (
    <div style={grid}>
      <TextField {...args} label="Enabled" />
      <TextField {...args} label="Disabled" controlState="disabled" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Read only" controlState="readOnly" defaultValue="sam@dowlsoft.com" />
      <TextField {...args} label="Display only" controlState="displayOnly" value="sam@dowlsoft.com" />
      <TextField {...args} label="Error" defaultValue="sam@dowlsoft" valueState="error" valueStateMessage="Enter a valid email address." />
      <TextField {...args} label="Success" defaultValue="sam@dowlsoft.com" valueState="success" valueStateMessage="Verified." />
      <TextField {...args} label="Information" defaultValue="sam@dowlsoft.com" valueState="information" valueStateMessage="We’ll send a link." />
      <TextField {...args} label="Phone" isRequired={false} description={undefined} />
    </div>
  ),
};

/** Windows High Contrast: Chromatic snapshots this story with forced colours active. */
export const ForcedColors: Story = {
  ...AllStates,
  parameters: { wide: true, chromatic: { forcedColors: 'active', modes: { light: { brand: 'ozzy', theme: 'light' } } } },
};
