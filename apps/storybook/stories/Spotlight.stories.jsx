import { Button, Link, Text } from '@ozzyos/react';
import { expect, within } from 'storybook/test';
import { allModes } from '../.storybook/modes.js';
import { spotlightCss } from '../../../packages/tokens/src/spotlight.js';
import ozzyLight from '../../../packages/tokens/dist/json/ozzy-light.json';

export default {
  title: 'Foundations/Spotlight section',
  parameters: {
    chromatic: { modes: allModes },
    docs: {
      description: {
        component:
          'Add `.oz-surface-spotlight` to a block of featured content (a hero, a date block, cover art). It fills with `--oz-brand-spotlight`, and text, links, edges and focus inside switch to `--oz-brand-on-spotlight`, so Button, Link and Text work unchanged. The primary button inverts. Keep forms, status (Badge, Alert) and long text on page surfaces. Use one per view: a second one fails the story’s accessibility check (`oz-one-spotlight`).',
      },
    },
  },
};

const Feature = ({ title = 'Live at the Union Chapel' }) => (
  <section className="oz-surface-spotlight oz-stack" style={{ padding: 'var(--oz-space-8)', borderRadius: 'var(--oz-brand-radius-surface)' }}>
    <Text variant="overline">Featured event</Text>
    <Text as="h2" variant="display-md">{title}</Text>
    <Text variant="body-lg">Doors at 7pm. An evening of new music and the stories behind it.</Text>
    <p>
      Read the <Link href="#lineup">full line-up</Link>.
    </p>
    <div className="oz-cluster">
      <Button>Get tickets</Button>
      <Button variant="secondary">Add to calendar</Button>
      <Button variant="ghost">Share</Button>
    </div>
  </section>
);

/** The house brand: gold with white text passes at any size (4.84:1), so nothing changes size. */
export const Default = { render: () => <Feature /> };

/** In a page: one block among ordinary content. */
export const InPage = {
  render: () => (
    <div className="oz-stack">
      <Feature />
      <p>
        Everything outside the block uses the page tokens. <a href="#more">An ordinary link</a>.
      </p>
      <p className="oz-cluster">
        <Button>Primary on the page</Button>
        <Button variant="secondary">Secondary</Button>
      </p>
    </div>
  ),
};

// A large-text-only brand (brand.spotlight-text: "large"): white on #ff5500 is 3.21:1, so it passes only for large text.
// The build writes this CSS for such brands; here it's generated from the same function, for a demo brand.
const demo = { ...ozzyLight, brand: { ...ozzyLight.brand, 'spotlight-text': 'large' } };
const largeCss = spotlightCss('large-text-demo', demo);

/** A brand whose spotlight pair passes only for large text: every smaller text style inside steps up to 19px bold,
 * and every button takes the large size so the label sits in proportion. */
export const LargeTextOnly = {
  render: () => (
    // A real brand sets these in its theme scope; the demo sets them on a wrapper, so the aliases built on them are re-read here too.
    <div
      data-brand="large-text-demo"
      style={{ '--oz-brand-spotlight': '#ff5500', '--oz-brand-on-spotlight': '#ffffff', '--oz-spotlight-action-text': 'var(--oz-brand-spotlight)' }}
    >
      <style>{largeCss}</style>
      <Feature title="Large text only" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const name of ['Get tickets', 'Add to calendar', 'Share']) {
      const button = within(canvasElement).getByRole('button', { name });
      const style = getComputedStyle(button);
      await expect(style.fontSize).toBe('19px');
      await expect(style.fontWeight).toBe('700');
      await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(52);
    }
  },
};
