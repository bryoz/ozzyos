import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Switch } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reducedMotion, reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Forms/Switch',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-switch',
  component: Switch,
  args: { children: 'Email notifications', description: undefined, defaultSelected: false, controlState: 'enabled' },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
  },
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.wide ? '64rem' : '28rem' }}><Story /></div>],
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))', gap: '1rem 1.5rem', alignItems: 'start' } as const;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole('switch', { name: 'Email notifications' });
    await userEvent.click(sw);
    await expect(sw).toBeChecked();
  },
};

/** A hint under the label. It's read after the label, not as part of its name. */
export const WithDescription: Story = {
  args: { description: 'A summary once a week, at most.' },
};

/** Settings that apply straight away. Related switches sit under a heading, not in a group. */
export const SettingsList: Story = {
  render: () => (
    <section>
      <h3 className="oz-text-heading-sm" style={{ margin: '0 0 0.5rem' }}>Notifications</h3>
      <Switch defaultSelected description="Replies and mentions.">Email notifications</Switch>
      <Switch>Push notifications</Switch>
      <Switch defaultSelected>Weekly summary</Switch>
    </section>
  ),
};

/** Every state in every brand and mode, for visual review. */
export const AllStates: Story = {
  parameters: { wide: true, chromatic: { modes: allModes } },
  render: () => (
    <div style={grid}>
      <div>
        <Switch>Enabled, off</Switch>
        <Switch defaultSelected>Enabled, on</Switch>
      </div>
      <div>
        <Switch controlState="disabled">Disabled, off</Switch>
        <Switch controlState="disabled" defaultSelected>Disabled, on</Switch>
      </div>
      <div>
        <Switch controlState="readOnly">Read only, off</Switch>
        <Switch controlState="readOnly" defaultSelected>Read only, on</Switch>
      </div>
      <div>
        <Switch controlState="displayOnly" isSelected>Display only</Switch>
      </div>
      <div>
        <Switch description="A summary once a week, at most.">With description</Switch>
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

/** With reduced motion on, nothing slides, fades or spins: changes happen at once (the loader pulses slowly instead). */
export const ReducedMotion: Story = { ...AllStates, ...reducedMotion };
