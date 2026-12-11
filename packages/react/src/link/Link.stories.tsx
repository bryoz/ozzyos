import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Button } from '../button/index.js';
import { Link } from './index.js';

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { href: '#privacy', children: 'privacy notice', variant: 'inline' },
  argTypes: { variant: { control: 'inline-radio', options: ['inline', 'standalone'] } },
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

/** Looks and behaviour are separate: the element follows what it does, the component sets the look. */
export const LinkAsButtonAndButtonAsLink: Story = {
  render: () => (
    <div className="oz-stack">
      <div>
        <p className="oz-text-overline">Goes somewhere, looks like a button: &lt;Button href&gt; → &lt;a&gt;</p>
        <Button href="#start">Get started</Button>
      </div>
      <div>
        <p className="oz-text-overline">Does something, looks like a link: &lt;Link onPress&gt; → &lt;button&gt;</p>
        <p className="oz-text-body-md">3 items in your basket. <Link onPress={() => {}}>Show details</Link></p>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Get started' }).tagName).toBe('A');
    await expect(canvas.getByRole('button', { name: 'Show details' }).tagName).toBe('BUTTON');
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

/** Enabled, hovered and focused, inline and standalone, in every brand and mode. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div className="oz-stack">
      {states('oz-link oz-text-body-md', 'privacy notice')}
      {states('oz-link oz-link--standalone', 'View all orders')}
    </div>
  ),
};

/** Windows High Contrast: Chromatic snapshots this story with forced colours active. */
export const ForcedColors: Story = {
  render: () => (
    <div className="oz-stack">
      <p className="oz-text-body-md">Read our <Link href="#p">privacy notice</Link>. <Link onPress={() => {}}>Show details</Link></p>
      <Link href="#o" variant="standalone">View all orders</Link>
    </div>
  ),
  parameters: { chromatic: { forcedColors: 'active', modes: { light: { brand: 'ozzy', theme: 'light' } } } },
};
