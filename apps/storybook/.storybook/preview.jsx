// Fonts are the app's job, not @ozzyos/css's: load the families the built-in brands use.
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
// OZARIN. Both bold weights must load: the orange blocks rely on 19px bold.
import '@fontsource-variable/montserrat';
import '@fontsource-variable/figtree';
import '@ozzyos/css';
import { DocsPage } from './screen-reader.jsx';

const BRANDS = ['ozzy', 'example-client', 'ozarin'];

/** Applies brand + mode attributes to <html>, mirroring how sites consume the tokens. */
const withTheme = (Story, { globals, viewMode }) => {
  const el = document.documentElement;
  el.dataset.brand = globals.brand ?? 'ozzy';
  el.dataset.theme = globals.theme ?? 'light';
  // On docs pages each story sits in Storybook's own (white) preview block, not on <body>,
  // so give it the theme's page background and text colour, as a real page would have.
  // The negative margin cancels the preview block's own padding (30px 20px), so no white edge shows.
  if (viewMode === 'docs') {
    return (
      <div style={{ background: 'var(--oz-surface-bg)', color: 'var(--oz-fg-default)', padding: '30px 20px', margin: '-30px -20px', colorScheme: globals.theme === 'dark' ? 'dark' : 'light' }}>
        <Story />
      </div>
    );
  }
  return <Story />;
};

/** @type {import('@storybook/react-vite').Preview} */
export default {
  decorators: [withTheme],
  globalTypes: {
    brand: { description: 'Client brand', toolbar: { title: 'Brand', icon: 'paintbrush', items: BRANDS, dynamicTitle: true } },
    theme: { description: 'Colour mode', toolbar: { title: 'Mode', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true } },
  },
  initialGlobals: { brand: 'ozzy', theme: 'light' },
  parameters: {
    // Fail story tests on any axe violation (runs in a real browser, so colour contrast is checked).
    a11y: {
      test: 'error',
      config: {
        rules: [
          {
            // WCAG 1.4.3 exempts text that is part of an inactive user interface component. axe applies that
            // to the label of a disabled input but not to its description (linked by aria-describedby), so
            // disabled field descriptions are left out of this one rule. Every other rule still checks them.
            id: 'color-contrast',
            selector: '*:not(.oz-field[data-control-state="disabled"] .oz-field__description)',
          },
          {
            // Colour rule 2: the spotlight is for the one featured block in a view. A second one fails the story.
            id: 'oz-one-spotlight',
            selector: '.oz-surface-spotlight',
            any: ['oz-one-spotlight'],
            tags: ['best-practice', 'ozzyos'],
            metadata: {
              description: 'A view has at most one Spotlight section',
              help: 'Use one .oz-surface-spotlight per view. Show other featured items on page surfaces (Foundations › Spotlight section).',
              helpUrl: 'https://storybook.bryanmcdowall.com/?path=/docs/foundations-spotlight-section--docs',
            },
          },
        ],
        checks: [
          {
            id: 'oz-one-spotlight',
            // Count top-level sections only: a spotlight nested in another is part of it.
            evaluate: (node) => {
              const all = [...node.ownerDocument.querySelectorAll('.oz-surface-spotlight')].filter((el) => !el.parentElement?.closest('.oz-surface-spotlight'));
              return all.length <= 1 || all[0] === node;
            },
            metadata: { impact: 'serious', messages: { pass: 'This is the only Spotlight section in the view', fail: 'Another Spotlight section is already in this view' } },
          },
        ],
      },
    },
    backgrounds: { disable: true },
    controls: { expanded: true },
    // Core components by job, then component sets, then the accessibility pages.
    options: {
      storySort: {
        order: ['Foundations', 'Components', ['Actions', 'Forms', 'Feedback', 'Overlays', 'Navigation and disclosure', 'Content'], 'Sets', 'Accessibility', ['Screen readers', 'Record results']],
      },
    },
    // Every component's docs page ends with its screen reader checks and results.
    docs: { page: DocsPage },
    // Keep the default Chromatic matrix small to stay inside the free snapshot budget.
    chromatic: {
      modes: {
        light: { brand: 'ozzy', theme: 'light' },
        dark: { brand: 'ozzy', theme: 'dark' },
      },
    },
  },
  tags: ['autodocs'],
};
