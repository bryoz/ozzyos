import { expect } from 'storybook/test';

/**
 * Shared setup for each component's Reflow story (WCAG 1.4.10): the component at 320 CSS px,
 * which is what a 1280 px window shows at 400% zoom.
 * Chromatic snapshots it in a 320 px viewport. In the browser tests, the story renders inside a
 * 320 px frame and fails if anything in it reaches past the frame, so the page can't gain a sideways
 * scrollbar. A part that scrolls inside the component on purpose (the Tabs list) is allowed.
 * Popovers and dialogs render outside the frame; only the snapshot covers them.
 */
export const reflow = {
  parameters: { chromatic: { modes: { 'narrow 320': { brand: 'ozzy', theme: 'light', viewport: 320 } } } },
  decorators: [
    (Story) => (
      <div className="oz-sb-reflow" style={{ inlineSize: '320px', maxInlineSize: '100%', outline: '1px dashed var(--oz-border-default)', outlineOffset: '4px' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector('.oz-sb-reflow');
    const edge = frame.getBoundingClientRect().right + 1;
    // Content that scrolls or is clipped inside a container within the frame (the Tabs list) is fine:
    // the page itself doesn't scroll sideways.
    const contained = (el) => {
      for (let p = el.parentElement; p && p !== frame; p = p.parentElement) {
        if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(p).overflowX) && p.getBoundingClientRect().right <= edge) return true;
      }
      return false;
    };
    const over = [...frame.querySelectorAll('*')]
      .filter((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().right > edge && !contained(el))
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
    await expect(over).toEqual([]);
  },
};

/**
 * Shared setup for the ReducedMotion story of a component that moves.
 * Chromatic snapshots it with prefers-reduced-motion: reduce. The reset cuts every animation and
 * transition to a blink, except the loader icon, which pulses slowly instead of spinning.
 * To see it in the browser: DevTools › Rendering › Emulate CSS media feature prefers-reduced-motion › reduce.
 */
export const reducedMotion = {
  parameters: { chromatic: { prefersReducedMotion: 'reduce', modes: { light: { brand: 'ozzy', theme: 'light' } } } },
};
