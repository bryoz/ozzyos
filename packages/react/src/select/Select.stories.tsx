import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Select, SelectOption, SelectSection } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const Speeds = () => (
  <>
    <SelectOption id="economy">Economy</SelectOption>
    <SelectOption id="standard">Standard</SelectOption>
    <SelectOption id="express">Express</SelectOption>
    <SelectOption id="next-day">Next day</SelectOption>
    <SelectOption id="collect">Collect in store</SelectOption>
  </>
);

const meta = {
  title: 'Components/Forms/Select',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-select',
  component: Select,
  args: {
    label: 'Delivery speed',
    description: 'We’ll email you the delivery date.',
    isRequired: true,
    defaultValue: 'standard',
    controlState: 'enabled',
    valueState: 'neutral',
    valueStateMessage: 'Choose a delivery speed',
    presentation: 'auto',
    children: null,
  },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
    valueState: { control: 'inline-radio', options: ['neutral', 'error'] },
    presentation: { control: 'inline-radio', options: ['auto', 'custom', 'native'] },
  },
  render: (args) => (
    <Select {...args}>
      <Speeds />
    </Select>
  ),
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '20rem', minHeight: parameters.wide ? undefined : '26rem' }}><Story /></div>],
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))', gap: '2rem 1.5rem', alignItems: 'start' } as const;

/** Our list (mouse and keyboard). On a touch device, `auto` opens the phone's own picker instead. */
export const Default: Story = {
  args: { presentation: 'custom' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Delivery speed/ }));
    const list = within(document.body).getByRole('listbox');
    await userEvent.click(within(list).getByRole('option', { name: 'Express' }));
    await expect(canvas.getByRole('button', { name: /Delivery speed/ })).toHaveTextContent('Express');
  },
};

/** The list open: below the field, at least as wide, a check on the selected option. */
export const Open: Story = {
  args: { presentation: 'custom' },
  parameters: { chromatic: { modes: allModes } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Delivery speed/ }));
    await waitFor(() => expect(within(document.body).getByRole('listbox')).toBeVisible());
  },
};

/** The touch version: a real `<select>` styled as the same field. The operating system draws the open list. */
export const Native: Story = {
  args: { presentation: 'native' },
};

/** No safe default: a placeholder until something is chosen. */
export const WithPlaceholder: Story = {
  args: { defaultValue: null, placeholder: 'Choose…' },
};

/** Optional: "(optional)" after the label, and a "No preference" option so a choice can be undone. */
export const Optional: Story = {
  args: { isRequired: false, defaultValue: 'none', label: 'Delivery window', description: undefined },
  render: (args) => (
    <Select {...args}>
      <SelectOption id="none">No preference</SelectOption>
      <SelectOption id="morning">Morning, 8 to 12</SelectOption>
      <SelectOption id="afternoon">Afternoon, 12 to 5</SelectOption>
      <SelectOption id="evening">Evening, 5 to 9</SelectOption>
      <SelectOption id="weekend">Weekend</SelectOption>
    </Select>
  ),
};

/** Options grouped under short headings. `<optgroup>` in the native picker. */
export const Sections: Story = {
  args: { label: 'Office', description: undefined, defaultValue: 'lis' },
  render: (args) => (
    <Select {...args}>
      <SelectSection title="Europe">
        <SelectOption id="ams">Amsterdam</SelectOption>
        <SelectOption id="lis">Lisbon</SelectOption>
        <SelectOption id="ldn">London</SelectOption>
      </SelectSection>
      <SelectSection title="Asia Pacific">
        <SelectOption id="sgp">Singapore</SelectOption>
        <SelectOption id="syd">Sydney</SelectOption>
      </SelectSection>
    </Select>
  ),
};

const Row = ({ presentation }: { presentation: 'custom' | 'native' }) => (
  <div style={grid}>
    <Select label="Enabled" isRequired defaultValue="standard" presentation={presentation}><Speeds /></Select>
    <Select label="Placeholder" isRequired placeholder="Choose…" presentation={presentation}><Speeds /></Select>
    <Select label="Optional" defaultValue="standard" presentation={presentation}><Speeds /></Select>
    <Select label="Error" isRequired placeholder="Choose…" valueState="error" valueStateMessage="Choose a delivery speed" presentation={presentation}><Speeds /></Select>
    <Select label="Disabled" isRequired defaultValue="standard" controlState="disabled" description="Delivery times are in working days." presentation={presentation}><Speeds /></Select>
    <Select label="Read only" isRequired defaultValue="standard" controlState="readOnly" presentation={presentation}><Speeds /></Select>
    <Select label="Display only" isRequired defaultValue="standard" controlState="displayOnly" presentation={presentation}><Speeds /></Select>
    <Select label="With description" isRequired defaultValue="collect" description="We’ll email you the delivery date." presentation={presentation}><Speeds /></Select>
  </div>
);

/** Every state, both versions, in every brand and mode, for visual review. */
export const AllStates: Story = {
  parameters: { wide: true, chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: '2.5rem' }}>
      <section>
        <h3 className="oz-text-label-md" style={{ margin: '0 0 1rem' }}>Our list (mouse and keyboard)</h3>
        <Row presentation="custom" />
      </section>
      <section>
        <h3 className="oz-text-label-md" style={{ margin: '0 0 1rem' }}>Native (touch devices)</h3>
        <Row presentation="native" />
      </section>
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
