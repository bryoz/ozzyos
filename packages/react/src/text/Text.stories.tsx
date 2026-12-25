import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Text, type TextVariant } from './index.js';

const VARIANTS: [TextVariant, string, string][] = [
  ['display-lg', 'Display L', '£48.00'], ['display-md', 'Display M', '£48.00'],
  ['heading-lg', 'Heading L', 'Your orders'], ['heading-md', 'Heading M', 'Delivery details'],
  ['heading-sm', 'Heading S', 'Address'], ['heading-xs', 'Heading XS', 'Notes for the driver'],
  ['body-lg', 'Body L', 'Orders ship within two working days.'], ['body-md', 'Body M', 'We’ll email sam@dowlsoft.com when it ships.'],
  ['body-sm', 'Body S', 'Prices include VAT.'], ['label-md', 'Label M', 'Quantity'], ['label-sm', 'Label S', 'Updated 2 minutes ago'],
  ['overline', 'Overline', 'Order 4821'], ['code', 'Code', 'DOWL-4821-UK'],
];

const meta = {
  title: 'Components/Content/Text',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-text',
  component: Text,
  args: { children: 'We’ll email you when it ships.', variant: 'body-md', tag: 'p', tone: undefined },
  argTypes: {
    variant: { control: 'select', options: VARIANTS.map(([v]) => v) },
    tag: { control: 'select', options: ['p', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code'] },
    tone: { control: 'inline-radio', options: [undefined, 'default', 'muted', 'error', 'success'], labels: { undefined: 'inherit' } },
  },
  decorators: [(Story) => <div style={{ maxWidth: '40rem' }}><Story /></div>],
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

const caption = { color: 'var(--oz-fg-muted)' } as const;
const stack = { display: 'grid', gap: 'var(--oz-space-5)' } as const;

/** With no props, Text is body copy in a <p>. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const el = within(canvasElement).getByText('We’ll email you when it ships.');
    await expect(el.tagName).toBe('P');
  },
};

/** Every variant: the look. Each is a plain <Text variant>, so each is a <p>. */
export const Variants: Story = {
  render: () => (
    <div style={stack}>
      {VARIANTS.map(([v, name, sample]) => (
        <div key={v}>
          <Text variant={v}>{sample}</Text>
          <Text variant="code" tag="span" style={caption}>{name} · variant="{v}"</Text>
        </div>
      ))}
    </div>
  ),
};

/** variant sets the look; tag sets the element. Any variant works with any tag, and neither decides the other. */
export const VariantAndTag: Story = {
  render: () => (
    <div style={stack}>
      <div><Text variant="heading-lg" tag="h1">Your orders</Text><Text variant="code" tag="span" style={caption}>{'<Text variant="heading-lg" tag="h1">'}</Text></div>
      <div><Text variant="heading-sm" tag="h2">Delivery details</Text><Text variant="code" tag="span" style={caption}>{'<Text variant="heading-sm" tag="h2"> · an h2 sized for a card'}</Text></div>
      <div><Text variant="heading-md" tag="h3">Need help?</Text><Text variant="code" tag="span" style={caption}>{'<Text variant="heading-md" tag="h3"> · a lower level, shown larger'}</Text></div>
      <div><Text variant="display-md">£48.00</Text><Text variant="code" tag="span" style={caption}>{'<Text variant="display-md"> · a big number in a <p>, not a heading'}</Text></div>
      <div><Text variant="label-md" tag="label" htmlFor="sb-qty">Quantity</Text> <input id="sb-qty" className="oz-field__input" style={{ maxWidth: '6rem' }} defaultValue="1" /></div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 2, name: 'Delivery details' }).className).toContain('oz-text-heading-sm');
    await expect(c.getByText('£48.00').tagName).toBe('P');
    await expect(c.getByLabelText('Quantity')).toBeTruthy();
  },
};

/** Tones use the existing fg colours, in every brand and mode. The words carry the meaning, never the colour alone. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={stack}>
      <Text tone="default">Your order is confirmed.</Text>
      <Text tone="muted">Updated 2 minutes ago.</Text>
      <Text tone="error">Payment failed. Check your card details and try again.</Text>
      <Text tone="success">Payment received. Thank you.</Text>
      <Text variant="overline" tag="span" tone="muted">Order 4821</Text>
      <Text variant="heading-sm" tag="h2">Delivery details</Text>
    </div>
  ),
};

/** Text in another language: lang and dir pass through, and letter spacing turns off for Arabic, Chinese, Japanese and Korean. */
export const OtherLanguages: Story = {
  render: () => (
    <div style={stack}>
      <Text variant="overline" tag="span" lang="ar" dir="rtl">رقم الطلب ٤٨٢١</Text>
      <Text lang="ar" dir="rtl">سنرسل لك بريدًا إلكترونيًا عند شحن طلبك.</Text>
      <Text variant="overline" tag="span" lang="ja">注文番号 4821</Text>
      <Text lang="de">Wir senden Ihnen eine E-Mail, sobald Ihre Bestellung versandt wurde.</Text>
    </div>
  ),
};

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  ...AllStates,
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
