// Shared by TextField and TextArea: label, description, input and value state message,
// with the UI element states. Not exported from the package.
import { useId, type ReactNode, type Ref } from 'react';
import {
  Input,
  Label,
  Text,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { useFormField } from '../form/context.js';
import { kebab, type ControlState, type ValueState } from '../states.js';
import { useOzMessages } from '../provider/index.js';

export type FieldProps = Omit<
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

/** The temporary message below a field or group, with its value state icon. */
export function ValueStateMessage({ id, state, children }: { id: string; state: Exclude<ValueState, 'neutral'>; children: ReactNode }) {
  return (
    <p id={id} className="oz-field__message">
      <StateIcon state={state} />
      <span>{children}</span>
    </p>
  );
}

type FieldBaseProps = FieldProps & {
  /** Multi-line: renders a textarea with this many visible rows. */
  rows?: number;
  inputRef: Ref<HTMLInputElement | HTMLTextAreaElement>;
};

export function Field(props: FieldBaseProps) {
  const { optional: optionalText } = useOzMessages();
  const {
    rows,
    inputRef,
    label,
    description,
    placeholder,
    className,
    isRequired,
    /* eslint-disable @typescript-eslint/no-unused-vars -- resolved with the form below */
    controlState: ownControlState,
    valueState: ownValueState,
    valueStateMessage: ownMessage,
    /* eslint-enable @typescript-eslint/no-unused-vars */
    ...rest
  } = props;
  // Inside a Form: its control state and its errors (by name) apply too.
  const { controlState, valueState: requested, valueStateMessage } = useFormField({
    controlState: props.controlState ?? 'enabled',
    valueState: props.valueState ?? 'neutral',
    valueStateMessage: props.valueStateMessage,
    name: rest.name,
  });
  const messageId = useId();

  // Value states only combine with Enabled (UI element state rules); otherwise the field is neutral.
  const valueState = controlState === 'enabled' ? requested : 'neutral';
  const showMessage = valueState !== 'neutral' && valueStateMessage != null;
  const cls = ['oz-field', className].filter(Boolean).join(' ');
  const labelContent = (
    <>
      {label}
      {!isRequired && <span className="oz-field__optional"> {optionalText}</span>}
    </>
  );

  if (controlState === 'displayOnly') {
    const value = rest.value ?? rest.defaultValue ?? '';
    return (
      <div className={cls} data-control-state="display-only" data-value-state="neutral" data-field-name={rest.name}>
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
      data-field-name={rest.name}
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
      {rows == null ? (
        <Input ref={inputRef as Ref<HTMLInputElement>} className="oz-field__input" placeholder={placeholder} />
      ) : (
        <AriaTextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="oz-field__input" placeholder={placeholder} rows={rows} />
      )}
      {showMessage && (
        <ValueStateMessage id={messageId} state={valueState as Exclude<ValueState, 'neutral'>}>
          {valueStateMessage}
        </ValueStateMessage>
      )}
    </AriaTextField>
  );
}
