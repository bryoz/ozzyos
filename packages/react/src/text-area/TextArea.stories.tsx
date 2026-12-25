import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { TextArea } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const VALUE = 'Leave it with the neighbour at number 12 if nobody answers.';

const meta = {
  title: 'Components/Forms/TextArea',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-textarea',
  component: TextArea,
  args: {
    label: 'Delivery instructions',
    description: 'Anything the courier should know.',
    isRequired: true,
    rows: 3,
    controlState: 'enabled',
    valueState: 'neutral',
    valueStateMessage: 'Enter delivery instructions',
  },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
    valueState: { control: 'inline-radio', options: ['neutral', 'error'] },
    rows: { control: { type: 'number', min: 2 } },
  },
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '28rem' }}><Story /></div>],
} satisfies Meta<typeof TextArea>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))', gap: '2rem 1.5rem', alignItems: 'start' } as const;

export const Default: Story = {};

export const Filled: Story = { args: { defaultValue: VALUE } };

/** State a length limit in the description and check it on submit. A live counter comes later. */
export const WithLimit: Story = { args: { label: 'Feedback', description: 'Up to 500 characters.', rows: 5 } };

/** Control state: one at a time. The resize handle shows only while the text can be edited. */
export const ControlStates: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div style={grid}>
      <TextArea {...args} label="Enabled" defaultValue={VALUE} />
      <TextArea {...args} label="Disabled" controlState="disabled" defaultValue={VALUE} />
      <TextArea {...args} label="Read only" controlState="readOnly" defaultValue={VALUE} />
      <TextArea {...args} label="Display only" controlState="displayOnly" value={'Side gate is open.\nRing once.'} />
    </div>
  ),
};

/** Value state: shown below the text area. Error is the only one for now. */
export const ValueStates: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div style={grid}>
      <TextArea {...args} label="Neutral" defaultValue={VALUE} />
      <TextArea {...args} label="Error" valueState="error" valueStateMessage="Enter delivery instructions" />
    </div>
  ),
};

/** Enter adds a new line; it doesn't submit the form. */
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByRole('textbox', { name: 'Delivery instructions' });
    await userEvent.tab();
    await expect(area).toHaveFocus();
    await userEvent.keyboard('Side gate{Enter}Ring once');
    await expect(area).toHaveValue('Side gate\nRing once');
  },
};

/** Every state in every brand and mode, for visual review. */
export const AllStates: Story = {
  parameters: { wide: true, chromatic: { modes: allModes } },
  render: (args) => (
    <div style={grid}>
      <TextArea {...args} label="Enabled" />
      <TextArea {...args} label="Disabled" controlState="disabled" defaultValue={VALUE} />
      <TextArea {...args} label="Read only" controlState="readOnly" defaultValue={VALUE} />
      <TextArea {...args} label="Display only" controlState="displayOnly" value={'Side gate is open.\nRing once.'} />
      <TextArea {...args} label="Error" valueState="error" valueStateMessage="Enter delivery instructions" />
      <TextArea {...args} label="Notes" isRequired={false} description={undefined} />
    </div>
  ),
};

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  ...AllStates,
  parameters: { ...forcedColors.parameters, wide: true },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
