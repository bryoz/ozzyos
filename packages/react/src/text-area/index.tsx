import { forwardRef } from 'react';
import { Field, type FieldProps } from '../field/field.js';

export type TextAreaProps = FieldProps & {
  /** Visible rows before the person drags it taller. Default 3; never fewer than 2. */
  rows?: number;
};

/**
 * Multi-line text input: TextField with more room. Same label, description, value state message,
 * UI element states and `field/*` tokens. People can drag it taller (vertical only) while it's
 * editable. Display only keeps line breaks.
 *
 * State a length limit in `description` ("Up to 500 characters") and check it on submit.
 * A live character count is planned for a later release.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ rows = 3, ...props }, ref) {
  return <Field {...props} rows={Math.max(2, rows)} inputRef={ref} />;
});
