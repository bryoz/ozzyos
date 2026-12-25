import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Radio, RadioGroup } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Forms/RadioGroup',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-radiogroup',
  component: RadioGroup,
  args: {
    label: 'Delivery speed',
    description: 'How quickly you need it.',
    isRequired: true,
    controlState: 'enabled',
    valueState: 'neutral',
    valueStateMessage: 'Choose a delivery speed',
    orientation: 'vertical',
    children: null,
  },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
    valueState: { control: 'inline-radio', options: ['neutral', 'error'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="standard">Standard</Radio>
      <Radio value="express">Express</Radio>
    </RadioGroup>
  ),
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '28rem' }}><Story /></div>],
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))', gap: '2rem 1.5rem', alignItems: 'start' } as const;
const Options = () => (
  <>
    <Radio value="standard">Standard</Radio>
    <Radio value="express">Express</Radio>
  </>
);

/** Nothing preselected: people choose, rather than submit a default they never saw. */
export const Default: Story = {};

/** Preselect only a safe default. */
export const SafeDefault: Story = { args: { defaultValue: 'standard' } };

export const WithError: Story = { args: { valueState: 'error', valueStateMessage: 'Choose a delivery speed' } };

/** Horizontal only for two or three short options. */
export const Horizontal: Story = {
  args: { label: 'Is this a gift?', description: undefined, orientation: 'horizontal' },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="yes">Yes</Radio>
      <Radio value="no">No</Radio>
    </RadioGroup>
  ),
};

export const WithDescriptions: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="standard" description="3–5 working days. Free.">Standard</Radio>
      <Radio value="express" description="Next working day if ordered by 2pm. £4.95.">Express</Radio>
    </RadioGroup>
  ),
};

/** One tab stop for the group; arrow keys move and select. */
export const KeyboardFocus: Story = {
  args: { defaultValue: 'standard' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Standard' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Express' })).toBeChecked();
  },
};

/** Every state in every brand and mode, for visual review. */
export const AllStates: Story = {
  parameters: { wide: true, chromatic: { modes: allModes } },
  // The mark covers the whole box, border included. The reset's svg max-width once squeezed it to
  // the box's content width, drawing the tick or dot off-centre.
  play: async ({ canvasElement }) => {
    const marks = canvasElement.querySelectorAll<SVGElement>('.oz-choice__mark');
    await expect(marks.length).toBeGreaterThan(0);
    for (const mark of marks) {
      const m = mark.getBoundingClientRect();
      const box = mark.parentElement!.getBoundingClientRect();
      await expect([m.left, m.top, m.width, m.height]).toEqual([box.left, box.top, box.width, box.height]);
    }
  },
  render: (args) => (
    <div style={grid}>
      <RadioGroup {...args} label="Enabled" defaultValue="standard"><Options /></RadioGroup>
      <RadioGroup {...args} label="Disabled" controlState="disabled" defaultValue="standard"><Options /></RadioGroup>
      <RadioGroup {...args} label="Read only" controlState="readOnly" defaultValue="standard"><Options /></RadioGroup>
      <RadioGroup {...args} label="Display only" controlState="displayOnly" value="standard"><Options /></RadioGroup>
      <RadioGroup {...args} label="Error" valueState="error" valueStateMessage="Choose a delivery speed"><Options /></RadioGroup>
      <RadioGroup {...args} label="Optional" isRequired={false}><Options /></RadioGroup>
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
