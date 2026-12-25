import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { buttonClassName } from '../button/index.js';
import { Link } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const meta = {
  title: 'Components/Actions/Link',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-link',
  component: Link,
  args: { href: '#privacy', children: 'privacy notice', variant: 'inline', target: undefined },
  argTypes: {
    variant: { control: 'inline-radio', options: ['inline', 'standalone', 'button'] },
    buttonVariant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'], if: { arg: 'variant', eq: 'button' } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], if: { arg: 'variant', eq: 'button' } },
    target: { control: 'inline-radio', options: [undefined, '_blank'], labels: { undefined: 'same tab', _blank: '_blank (new tab)' } },
  },
} satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Inline: takes the size of the text around it. Keyboard focus shows the ring; Enter follows it. */
export const Default: Story = {
  render: (args) => (
    <p className="oz-text-body-md">Read our <Link {...args} /> before you sign up.</p>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'privacy notice' });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute('data-focus-visible');
  },
};

/** A link on its own line. */
export const Standalone: Story = { args: { href: '#orders', variant: 'standalone', children: 'View all orders' } };

/** Only with target="_blank": an arrow, plus "(opens in new tab)" for screen readers. */
export const NewTab: Story = {
  render: () => (
    <p className="oz-text-body-md">Our docs live on <Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link>.</p>
  ),
};

/** variant="button": a link that looks like a Button, for a call to action that navigates. Still an <a>: screen readers say "link" and Enter follows it. buttonVariant and size set the look. */
export const ButtonVariant: Story = {
  render: () => (
    <div className="oz-cluster">
      <Link href="#start" variant="button">Get started</Link>
      <Link href="#docs" variant="button" buttonVariant="secondary">Read the docs</Link>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Get started' });
    await expect(link.tagName).toBe('A');
  },
};

const states = (style: string, text: string) => (
  <div className="oz-cluster" style={{ gap: '2rem' }}>
    {/* Plain HTML so hover and focus can be shown at rest; the React component sets these attributes itself. */}
    <a href="#s" className={style}>{text}</a>
    <a href="#s" className={style} data-hovered="true">{text}</a>
    <a href="#s" className={style} data-focus-visible="true">{text}</a>
  </div>
);

/** Enabled, hovered and focused for each variant, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div className="oz-stack">
      {states('oz-link oz-text-body-md', 'privacy notice')}
      {states('oz-link oz-link--standalone', 'View all orders')}
      {states(buttonClassName({ variant: 'primary' }), 'Get started')}
    </div>
  ),
};

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  render: () => (
    <div className="oz-stack">
      <p className="oz-text-body-md">Read our <Link href="#p">privacy notice</Link>.</p>
      <Link href="#o" variant="standalone">View all orders</Link>
      <Link href="#s" variant="button">Get started</Link>
    </div>
  ),
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
