import en from '../../messages/en.json';

/**
 * Every word an OzzyOS component shows on its own. Components read words only from here (through
 * useOzMessages), never as text typed into the component. English lives in messages/en.json, which ships
 * as @ozzyos/react/messages/en.json for translators. Add a word: a key here, its English in en.json, and
 * its entry in builtInWords. A test fails if any of the three is missing or a word goes unused.
 */
export type OzMessages = {
  /** After the label of a field or group that isn't required. */
  optional: string;
  /** Accessible name of a Dialog's or Alert's close button. */
  close: string;
  /** An alert dialog's cancel button. */
  cancel: string;
  /** Heading of a form's error summary. */
  errorSummaryTitle: string;
  /** Read by screen readers after a link that opens in a new tab. */
  opensInNewTab: string;
  /** A display-only switch that's on. */
  on: string;
  /** A display-only switch that's off. */
  off: string;
};

/** English, the default for every word. */
export const enMessages: OzMessages = en;

/** Where each word appears and the prop that overrides it, for the docs page and AI tools. */
export const builtInWords: Record<keyof OzMessages, { usedBy: string; prop?: string }> = {
  optional: { usedBy: 'TextField, TextArea, Select, CheckboxGroup and RadioGroup, after the label when not required' },
  close: { usedBy: 'Dialog and Alert, the close button’s accessible name', prop: 'closeLabel' },
  cancel: { usedBy: 'AlertDialog, the cancel button', prop: 'cancelLabel' },
  errorSummaryTitle: { usedBy: 'Form, the error summary heading', prop: 'errorSummaryTitle' },
  opensInNewTab: { usedBy: 'Link with target="_blank", read by screen readers', prop: 'newTabLabel' },
  on: { usedBy: 'Switch, display only, when on', prop: 'displayText.on' },
  off: { usedBy: 'Switch, display only, when off', prop: 'displayText.off' },
};
