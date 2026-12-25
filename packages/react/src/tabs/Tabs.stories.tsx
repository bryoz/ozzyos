import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Text } from '../text/index.js';
import { Tab, TabList, TabPanel, Tabs } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Navigation and disclosure/Tabs',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-tabs',
  component: Tabs,
  args: { keyboardActivation: 'automatic', children: null },
  argTypes: {
    keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

const Order = ({ disabledItems = false }: { disabledItems?: boolean }) => (
  <>
    <TabList aria-label="Order details">
      <Tab id="overview">Overview</Tab>
      <Tab id="items" controlState={disabledItems ? 'disabled' : undefined}>Items</Tab>
      <Tab id="delivery">Delivery</Tab>
      <Tab id="invoices">Invoices</Tab>
    </TabList>
    <TabPanel id="overview">
      <Text variant="heading-sm" tag="h2">Order 4821</Text>
      <Text tone="muted">Placed 2 December · 3 items · £48.00</Text>
    </TabPanel>
    <TabPanel id="items"><Text>Linen shirt, Wool scarf, Canvas tote.</Text></TabPanel>
    <TabPanel id="delivery"><Text>Arrives Friday at 14 Harbour Street.</Text></TabPanel>
    <TabPanel id="invoices"><Text>One invoice, paid on 2 December.</Text></TabPanel>
  </>
);

/** Views of one order. Tab enters at the selected tab; the arrow keys move and select. */
export const Default: Story = {
  render: (args) => (
    <Tabs keyboardActivation={args.keyboardActivation}>
      <Order />
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // React Aria builds the tab collection after the first render: wait for the tabs before pressing Tab.
    const overview = await canvas.findByRole('tab', { name: 'Overview' });
    await waitFor(() => expect(overview).toHaveAttribute('tabindex', '0'));
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Items' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Items' })).toBeVisible();
  },
};

/** Narrow screens: the list scrolls sideways and tabs never wrap. The selected tab scrolls into view. */
export const Narrow: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <div style={{ maxWidth: '20rem' }}>
      <Tabs defaultSelectedKey="invoices">
        <Order />
      </Tabs>
    </div>
  ),
};

/** A disabled tab stays visible and the arrow keys skip it. Prefer leaving the tab out. */
export const DisabledTab: Story = {
  render: () => (
    <Tabs>
      <Order disabledItems />
    </Tabs>
  ),
};

const tab = (label: string, attrs: Record<string, string> = {}) => (
  <div role="tab" className="oz-tabs__tab" {...attrs}>{label}</div>
);

/** Enabled, hovered, selected, focused, selected and focused, and disabled, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    // Plain HTML so hover and focus can be shown at rest; the React component sets these attributes itself.
    <div className="oz-tabs">
      <div role="tablist" aria-label="States" className="oz-tabs__list">
        {tab('Enabled')}
        {tab('Hovered', { 'data-hovered': 'true' })}
        {tab('Selected', { 'data-selected': 'true', 'aria-selected': 'true' })}
        {tab('Focused', { 'data-focus-visible': 'true' })}
        {tab('Selected + focused', { 'data-selected': 'true', 'aria-selected': 'true', 'data-focus-visible': 'true' })}
        {tab('Disabled', { 'data-disabled': 'true', 'aria-disabled': 'true' })}
      </div>
    </div>
  ),
};

/** Forced colours (Windows High Contrast): the indicator uses Highlight, so the selected tab stays clear. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  render: () => (
    <Tabs>
      <Order disabledItems />
    </Tabs>
  ),
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
