import { forwardRef } from 'react';
import { Field, type FieldProps } from '../field/field.js';

export type TextFieldProps = FieldProps;

/**
 * Single-line text input with a label, an optional description and a value state message.
 * Behaviour comes from React Aria TextField; styling from `.oz-field` in `@ozzyos/css`.
 *
 * Required is an additional state: set `isRequired` on required fields. Fields that aren't
 * required show "(optional)" after the label.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(props, ref) {
  return <Field {...props} inputRef={ref} />;
});
