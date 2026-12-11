/**
 * Shared setup for every component's ForcedColors story.
 * Chromatic snapshots the story with `forced-colors: active` (Windows High Contrast).
 * Storybook can't switch forced colours on, so the story shows a note on how to see it;
 * the note hides itself when forced colours are active, so it isn't in the snapshot.
 */
export const forcedColors = {
  parameters: { chromatic: { forcedColors: 'active', modes: { light: { brand: 'ozzy', theme: 'light' } } } },
  decorators: [
    (Story) => (
      <>
        <style>{'@media (forced-colors: active) { .oz-sb-forced-note { display: none; } }'}</style>
        <p className="oz-sb-forced-note oz-text-body-sm" style={{ color: 'var(--oz-fg-muted)', maxWidth: '40rem', marginBlockEnd: 'var(--oz-space-5)' }}>
          A forced colours check (Windows High Contrast): the system replaces our colours with the user’s. It looks normal here because
          Storybook can’t turn forced colours on; Chromatic snapshots it with them on. To see it, open DevTools › Rendering › Emulate
          CSS media feature forced-colors › active. See Foundations › Forced colours.
        </p>
        <Story />
      </>
    ),
  ],
};
