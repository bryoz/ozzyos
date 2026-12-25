import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Checkbox, CheckboxGroup } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Forms/Checkbox',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-checkbox',
  component: CheckboxGroup,
  args: {
    label: 'Contact preferences',
    description: 'Choose how we can reach you.',
    isRequired: true,
    controlState: 'enabled',
    valueState: 'neutral',
    valueStateMessage: 'Choose at least one way to contact you',
    orientation: 'vertical',
    children: null,
  },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
    valueState: { control: 'inline-radio', options: ['neutral', 'error'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
  },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="phone">Phone</Checkbox>
      <Checkbox value="post">Post</Checkbox>
    </CheckboxGroup>
  ),
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '28rem' }}><Story /></div>],
} satisfies Meta<typeof CheckboxGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))', gap: '2rem 1.5rem', alignItems: 'start' } as const;
const Options = () => (
  <>
    <Checkbox value="email">Email</Checkbox>
    <Checkbox value="phone">Phone</Checkbox>
  </>
);

export const Default: Story = {};

export const WithError: Story = {
  args: { valueState: 'error', valueStateMessage: 'Choose at least one way to contact you' },
};

/** Horizontal only for two or three short options. */
export const Horizontal: Story = {
  args: { label: 'Topics', description: undefined, orientation: 'horizontal' },
};

/** An option can add a hint under its label. It's read after the label, not as part of it. */
export const WithDescriptions: Story = {
  render: (args) => (
    <CheckboxGroup {...args} label="Updates" description={undefined}>
      <Checkbox value="news" description="Once a month. Unsubscribe any time.">Newsletter</Checkbox>
      <Checkbox value="orders" description="Dispatch and delivery only.">Order updates</Checkbox>
    </CheckboxGroup>
  ),
};

/** A single yes/no, like accepting terms: no legend, and its own message below it. */
export const Standalone: Story = {
  render: () => (
    <Checkbox isRequired valueState="error" valueStateMessage="Accept the terms to continue">
      I accept the terms and conditions
    </Checkbox>
  ),
};

/** Indeterminate is only for a parent that selects or clears a list. */
export const SelectAll: Story = {
  render: function SelectAll() {
    const all = ['email', 'phone', 'post'];
    const [selected, setSelected] = useState<string[]>(['email']);
    return (
      <div>
        <Checkbox
          isSelected={selected.length === all.length}
          isIndeterminate={selected.length > 0 && selected.length < all.length}
          onChange={(on) => setSelected(on ? all : [])}
        >
          All channels
        </Checkbox>
        <CheckboxGroup label="Channels" isRequired value={selected} onChange={setSelected}>
          <Checkbox value="email">Email</Checkbox>
          <Checkbox value="phone">Phone</Checkbox>
          <Checkbox value="post">Post</Checkbox>
        </CheckboxGroup>
      </div>
    );
  },
};

/** Tab to the first option, Space to toggle. The ring shows for keyboard focus only. */
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const email = within(canvasElement).getByRole('checkbox', { name: 'Email' });
    await userEvent.tab();
    await expect(email).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(email).toBeChecked();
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
      <CheckboxGroup {...args} label="Enabled" description={undefined} defaultValue={['email']}><Options /></CheckboxGroup>
      <CheckboxGroup {...args} label="Disabled" description={undefined} controlState="disabled" defaultValue={['email']}><Options /></CheckboxGroup>
      <CheckboxGroup {...args} label="Read only" description={undefined} controlState="readOnly" defaultValue={['email']}><Options /></CheckboxGroup>
      <CheckboxGroup {...args} label="Display only" description={undefined} controlState="displayOnly" value={['email', 'phone']}><Options /></CheckboxGroup>
      <CheckboxGroup {...args} label="Error" description={undefined} valueState="error" valueStateMessage="Choose at least one"><Options /></CheckboxGroup>
      <CheckboxGroup {...args} label="Optional" description={undefined} isRequired={false}><Options /></CheckboxGroup>
      <div>
        <Checkbox isIndeterminate>Indeterminate</Checkbox>
        <Checkbox isIndeterminate controlState="disabled">Indeterminate, disabled</Checkbox>
        <Checkbox isIndeterminate controlState="readOnly">Indeterminate, read only</Checkbox>
      </div>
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
