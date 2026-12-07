import { forwardRef, useId, type ReactNode } from 'react';
import {
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { kebab, type ControlState, type ValueState } from '../states.js';

export type TextFieldProps = Omit<
  AriaTextFieldProps,
  'children' | 'className' | 'style' | 'isDisabled' | 'isReadOnly' | 'isInvalid' | 'validationBehavior' | 'validate'
> & {
  /** Visible label. Always shown; never replaced by a placeholder. */
  label: ReactNode;
  /** Permanent hint, shown above the input. */
  description?: ReactNode;
  /** What the field can do. Default `enabled`. Matches the Figma `Control state` property. */
  controlState?: ControlState;
  /** Result of validation. Default `neutral`. Applies only when `controlState` is `enabled`. */
  valueState?: ValueState;
  /** Temporary message below the input. Shown only when `valueState` isn't `neutral`. */
  valueStateMessage?: ReactNode;
  /** Format example only (`name@example.com`), never instructions: use `description` for those. */
  placeholder?: string;
  className?: string;
};

const icons: Record<Exclude<ValueState, 'neutral'>, ReactNode> = {
  error: <path d="M8 4.5v4M8 11h.01" />,
  success: <path d="m5 8.2 2 2 4-4.4" />,
  information: <path d="M8 7.5V11M8 5h.01" />,
};

function StateIcon({ state }: { state: Exclude<ValueState, 'neutral'> }) {
  return (
    <svg className="oz-field__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <g fill="none" stroke="var(--oz-field-surface-enabled)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {icons[state]}
      </g>
    </svg>
  );
}

/**
 * Single-line text input with a label, an optional description and a value state message.
 * Behaviour comes from React Aria TextField; styling from `.oz-field` in `@ozzyos/css`.
 *
 * Required is an additional state: set `isRequired` on required fields. Fields that aren't
 * required show "(optional)" after the label.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(props, ref) {
  const {
    label,
    description,
    controlState = 'enabled',
    valueState: requested = 'neutral',
    valueStateMessage,
    placeholder,
    className,
    isRequired,
    ...rest
  } = props;
  const messageId = useId();

  // Value states only combine with Enabled (UI element state rules); otherwise the field is neutral.
  const valueState = controlState === 'enabled' ? requested : 'neutral';
  const showMessage = valueState !== 'neutral' && valueStateMessage != null;
  const cls = ['oz-field', className].filter(Boolean).join(' ');
  const labelContent = (
    <>
      {label}
      {!isRequired && <span className="oz-field__optional"> (optional)</span>}
    </>
  );

  if (controlState === 'displayOnly') {
    const value = rest.value ?? rest.defaultValue ?? '';
    return (
      <div className={cls} data-control-state="display-only" data-value-state="neutral">
        <span className="oz-field__label">{label}</span>
        <p className="oz-field__value">{value}</p>
      </div>
    );
  }

  return (
    <AriaTextField
      {...rest}
      className={cls}
      data-control-state={kebab(controlState)}
      data-value-state={valueState}
      isDisabled={controlState === 'disabled'}
      isReadOnly={controlState === 'readOnly'}
      isRequired={isRequired}
      isInvalid={valueState === 'error'}
      // The app validates (on submit) and sets valueState; the browser's own bubbles stay off.
      validationBehavior="aria"
      aria-describedby={[rest['aria-describedby'], showMessage ? messageId : undefined].filter(Boolean).join(' ') || undefined}
    >
      <Label className="oz-field__label">{labelContent}</Label>
      {description != null && (
        <Text slot="description" className="oz-field__description">
          {description}
        </Text>
      )}
      <Input ref={ref} className="oz-field__input" placeholder={placeholder} />
      {showMessage && (
        <p id={messageId} className="oz-field__message">
          <StateIcon state={valueState as Exclude<ValueState, 'neutral'>} />
          <span>{valueStateMessage}</span>
        </p>
      )}
    </AriaTextField>
  );
});
