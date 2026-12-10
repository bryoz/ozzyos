// What a Form passes to the fields inside it. Not exported from the package.
import { createContext, useContext, type ReactNode } from 'react';
import type { ControlState, ValueState } from '../states.js';

export type FormErrors = Record<string, ReactNode>;

export const FormContext = createContext<{ controlState: ControlState; errors: FormErrors } | null>(null);

/** Least to most restrictive. A field can be more restrictive than its form, never less. */
const RANK: Record<ControlState, number> = { enabled: 0, readOnly: 1, disabled: 2, displayOnly: 3 };

export const strictest = (a: ControlState, b: ControlState): ControlState => (RANK[a] >= RANK[b] ? a : b);

/** An error to show: anything but nothing, false or an empty string. */
export const isError = (message: ReactNode) => message != null && message !== false && message !== '';

/**
 * A field's own states, combined with the form it's in: the strictest control state wins, and an
 * error in the form's `errors` under the field's `name` sets Value state Error and the message.
 */
export function useFormField<C extends ControlState>(own: {
  controlState: C;
  valueState: ValueState;
  valueStateMessage?: ReactNode;
  name?: string;
}): { controlState: C; valueState: ValueState; valueStateMessage?: ReactNode } {
  const form = useContext(FormContext);
  if (!form) return own;
  const controlState = strictest(form.controlState, own.controlState) as C;
  const error = own.name != null ? form.errors[own.name] : undefined;
  if (isError(error)) return { controlState, valueState: 'error', valueStateMessage: error };
  return { controlState, valueState: own.valueState, valueStateMessage: own.valueStateMessage };
}
