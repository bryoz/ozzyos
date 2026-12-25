import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { allModes } from '../../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../../button/index.js';
import { PostPreview } from './index.js';

// A stand-in picture: a soft gradient, decorative (alt="").
const picture = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 45% 70%)"/><stop offset="1" stop-color="hsl(${hue + 40} 45% 45%)"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/></svg>`,
  )}`;
const img = (hue: number) => <img src={picture(hue)} alt="" />;

const news = {
  href: '#riverside-park',
  eyebrow: 'News · 12 Dec 2026',
  title: 'City council approves a new riverside park',
  description: 'Work starts in spring on 12 acres of former dockland, with a cycle path linking both banks.',
  meta: '4 min read',
};
const podcast = { href: '#bees', eyebrow: 'Podcast · Episode 42', title: 'The week in science: how bees find their way home', meta: '32 min' };
const dateBlock = (
  <div className="oz-surface-spotlight" style={{ display: 'grid', placeContent: 'center', textAlign: 'center', fontFamily: 'var(--oz-text-heading-sm-family)', fontWeight: 700, lineHeight: 1.1 }}>
    <span>FEB</span>
    <span>14</span>
  </div>
);
// One Spotlight section per view: further date blocks sit on a page surface.
const plainDateBlock = (
  <div style={{ display: 'grid', placeContent: 'center', textAlign: 'center', fontFamily: 'var(--oz-text-heading-sm-family)', fontWeight: 700, lineHeight: 1.1, background: 'var(--oz-surface-highlight)', color: 'var(--oz-fg-default)' }}>
    <span>MAR</span>
    <span>3</span>
  </div>
);
const event = { href: '#high-street', eyebrow: 'Event · Town hall', title: 'Public meeting: the future of the high street', meta: '7pm · Main hall' };
const grid = { display: 'grid', gap: 'var(--oz-space-4)', gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))', padding: 0, margin: 0 } as const;
const list = { display: 'grid', gap: 'var(--oz-space-3)', padding: 0, margin: 0, maxInlineSize: '34rem' } as const;

const meta = {
  title: 'Sets/Blog/PostPreview',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-postpreview',
  component: PostPreview,
  args: { ...news, media: img(200), headingLevel: 3, orientation: 'vertical', surface: 'raised', mediaRatio: '16/9' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    surface: { control: 'inline-radio', options: ['raised', 'plain'] },
    mediaRatio: { control: 'inline-radio', options: ['16/9', '1/1', '3/4'] },
    media: { control: false },
    action: { control: false },
  },
} satisfies Meta<typeof PostPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One item, one destination. The whole preview is clickable; the title is the only link. */
export const Default: Story = {
  render: (args) => <div style={{ maxInlineSize: '20rem' }}><PostPreview {...args} /></div>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const links = c.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]!.textContent).toBe(news.title);
  },
};

/** A grid, a list, plain previews and one with an action, in every brand and mode. Only one date block uses the spotlight. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--oz-space-6)' }}>
      <ul style={grid}>
        <PostPreview as="li" {...news} media={img(200)} />
        <PostPreview as="li" {...podcast} media={img(30)} />
        <PostPreview as="li" {...event} media={dateBlock} action={<Button variant="secondary" size="sm">Add to calendar</Button>} />
      </ul>
      <ul style={list}>
        <PostPreview as="li" orientation="horizontal" {...podcast} media={img(30)} />
        <PostPreview as="li" orientation="horizontal" {...event} media={plainDateBlock} />
      </ul>
      <ul style={grid}>
        <PostPreview as="li" surface="plain" {...news} description={undefined} media={img(200)} />
        <PostPreview as="li" surface="plain" {...podcast} media={img(30)} />
      </ul>
    </div>
  ),
};

/** A horizontal preview in a narrow sidebar stacks, because it measures itself, not the window. */
export const Narrow: Story = {
  render: () => (
    <ul style={{ ...list, maxInlineSize: '18rem' }}>
      <PostPreview as="li" orientation="horizontal" {...podcast} media={img(30)} />
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const layout = canvasElement.querySelector('.oz-post-preview__layout')!;
    await expect(getComputedStyle(layout).flexDirection).toBe('column');
  },
};

/** Wide enough, a horizontal preview puts square media at the start. */
export const Horizontal: Story = {
  render: () => (
    <ul style={list}>
      <PostPreview as="li" orientation="horizontal" {...podcast} media={img(30)} />
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const layout = canvasElement.querySelector('.oz-post-preview__layout')!;
    await expect(getComputedStyle(layout).flexDirection).toBe('row');
  },
};

/** Keyboard focus rings the whole preview, and the action is a separate stop after the link. */
export const KeyboardFocus: Story = {
  render: () => (
    <div style={{ maxInlineSize: '20rem' }}>
      <PostPreview {...event} media={dateBlock} action={<Button variant="secondary" size="sm">Add to calendar</Button>} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    const link = c.getByRole('link');
    await expect(link).toHaveFocus();
    const preview = canvasElement.querySelector('.oz-post-preview')!;
    await expect(getComputedStyle(preview).outlineStyle).toBe('solid');
    await userEvent.tab();
    await expect(c.getByRole('button', { name: 'Add to calendar' })).toHaveFocus();
  },
};

/** With forced colours on, the focus ring and the Card's edge stay. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => (
    <ul style={grid}>
      <PostPreview as="li" {...news} media={img(200)} />
      <PostPreview as="li" surface="plain" {...podcast} media={img(30)} />
    </ul>
  ),
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
