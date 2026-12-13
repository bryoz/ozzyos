import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Select as AriaSelect,
  Button,
  Header,
  Label,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  SelectValue,
  Text,
} from 'react-aria-components';
import { joinIds } from '../choice/choice.js';
import { ValueStateMessage } from '../field/field.js';
import { useFormField } from '../form/context.js';
import { kebab, type ControlState, type ValueState } from '../states.js';
import { useOzMessages } from '../provider/index.js';

/** `auto` (default): the native picker on touch devices, our list everywhere else. */
export type SelectPresentation = 'auto' | 'native' | 'custom';

export type SelectProps = {
  /** Visible label. Always shown; never replaced by the placeholder. */
  label: ReactNode;
  /** Permanent hint, shown above the field. */
  description?: ReactNode;
  /** What the field can do. Default `enabled`. Matches the Figma `Control state` property. */
  controlState?: ControlState;
  /** Result of validation. Default `neutral`. Applies only when `controlState` is `enabled`. */
  valueState?: ValueState;
  /** Temporary message below the field. Shown only when `valueState` isn't `neutral`. */
  valueStateMessage?: ReactNode;
  /** Shown while nothing is chosen ("Choose…"). Only when there's no safe default to preselect. */
  placeholder?: string;
  /** Required is an additional state. A Select that isn't required shows "(optional)", and should offer a "No preference" option. */
  isRequired?: boolean;
  /** The chosen option's `id` (controlled). `null` for nothing chosen. */
  value?: string | null;
  /** The option chosen at first (uncontrolled). */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Form field name. The submitted value is the option's `id`. */
  name?: string;
  autoComplete?: string;
  /** `auto` (default) uses the native picker when the main input is touch, `(hover: none) and (pointer: coarse)`, and our list otherwise. `native` and `custom` force one. */
  presentation?: SelectPresentation;
  /** `<SelectOption>` and `<SelectSection>` elements. */
  children: ReactNode;
  id?: string;
  className?: string;
  'aria-describedby'?: string;
};

export type SelectOptionProps = {
  /** The value: what `onChange` reports and the form submits. */
  id: string;
  /** Plain text only: native pickers can't show icons or secondary text. */
  children: string;
  isDisabled?: boolean;
};

export type SelectSectionProps = {
  /** Short heading for the group. */
  title: string;
  children: ReactNode;
};

const TOUCH = '(hover: none) and (pointer: coarse)';
const hasMatchMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';
const subscribe = (onChange: () => void) => {
  if (!hasMatchMedia()) return () => {};
  const query = window.matchMedia(TOUCH);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const isTouch = () => hasMatchMedia() && window.matchMedia(TOUCH).matches;
// The server (and hydration) renders our list; a touch device switches to native straight after.
const onServer = () => false;

function usePresentation(requested: SelectPresentation): 'native' | 'custom' {
  const touch = useSyncExternalStore(subscribe, isTouch, onServer);
  return requested === 'auto' ? (touch ? 'native' : 'custom') : requested;
}

/** True inside a native <select>: options render as <option> and sections as <optgroup>. */
const NativeContext = createContext(false);

/** Read only and Display only: the chosen id. Only that option renders, as plain text, and sections
 * render just their options. Works however the options are wrapped (fragments, components, maps). */
const ValueContext = createContext<{ value: string | null } | null>(null);

function Chevron() {
  return (
    <svg className="oz-select__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

/** One option. Plain text, so it reads the same in our list and in the native picker. */
export function SelectOption({ id, children, isDisabled }: SelectOptionProps) {
  const shown = useContext(ValueContext);
  const native = useContext(NativeContext);
  if (shown) return shown.value === id ? <>{children}</> : null;
  if (native) {
    return (
      <option value={id} disabled={isDisabled}>
        {children}
      </option>
    );
  }
  return (
    <ListBoxItem id={id} textValue={children} isDisabled={isDisabled} className="oz-option">
      {({ isSelected }) => (
        <>
          <span>{children}</span>
          {isSelected && (
            <svg className="oz-option__check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          )}
        </>
      )}
    </ListBoxItem>
  );
}

/** A group of options under a heading. An <optgroup> in the native picker. */
export function SelectSection({ title, children }: SelectSectionProps) {
  const shown = useContext(ValueContext);
  const native = useContext(NativeContext);
  if (shown) return <>{children}</>;
  if (native) return <optgroup label={title}>{children}</optgroup>;
  return (
    <ListBoxSection className="oz-select__section">
      <Header className="oz-select__section-heading">{title}</Header>
      {children}
    </ListBoxSection>
  );
}

// 8.5 options, so the next one peeks out and says "scroll", plus the overlay's padding and border.
const LIST_MAX_HEIGHT = 8.5 * 44 + 2 * 4 + 2 * 1;

/**
 * Pick one option from 5 to 15. For 2 to 4, use a RadioGroup; for more, a ComboBox (later).
 * Closed, it's a field: the same label, description, states and tokens as TextField.
 * Open, our list (React Aria Select) on mouse and keyboard devices, and the phone's own picker
 * (a real <select>) on touch devices. Styling from `.oz-select` in `@ozzyos/css`.
 */
export const Select = forwardRef<HTMLElement, SelectProps>(function Select(props, ref) {
  const { optional: optionalText } = useOzMessages();
  const {
    label,
    description,
    controlState: ownControlState = 'enabled',
    valueState: ownValueState = 'neutral',
    valueStateMessage: ownMessage,
    placeholder,
    isRequired,
    value: controlled,
    defaultValue = null,
    onChange,
    name,
    autoComplete,
    presentation: requestedPresentation = 'auto',
    children,
    id: idProp,
    className,
    'aria-describedby': describedBy,
  } = props;
  const presentation = usePresentation(requestedPresentation);
  // Inside a Form: its control state and its errors (by name) apply too.
  const { controlState, valueState: requested, valueStateMessage } = useFormField({ controlState: ownControlState, valueState: ownValueState, valueStateMessage: ownMessage, name });
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const descriptionId = useId();
  const messageId = useId();

  // Our own state, so the value survives the switch from our list to native after hydration.
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const value = controlled !== undefined ? controlled : uncontrolled;
  const change = (next: string | null) => {
    if (controlled === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  // Value states only combine with Enabled (UI element state rules); otherwise the field is neutral.
  const valueState = controlState === 'enabled' ? requested : 'neutral';
  const showMessage = valueState !== 'neutral' && valueStateMessage != null;
  const cls = ['oz-field', 'oz-select', className].filter(Boolean).join(' ');
  const labelContent = (
    <>
      {label}
      {!isRequired && <span className="oz-field__optional"> {optionalText}</span>}
    </>
  );
  const message = showMessage && (
    <ValueStateMessage id={messageId} state={valueState as Exclude<ValueState, 'neutral'>}>
      {valueStateMessage}
    </ValueStateMessage>
  );
  const labelId = useId();
  // The chosen option's text, for Read only and Display only.
  const shownValue = <ValueContext.Provider value={{ value }}>{children}</ValueContext.Provider>;

  if (controlState === 'displayOnly') {
    return (
      <div className={cls} data-control-state="display-only" data-value-state="neutral" data-field-name={name}>
        <span className="oz-field__label">{label}</span>
        <p className="oz-field__value">{shownValue}</p>
      </div>
    );
  }

  // Read only: the value in a read-only field. Focusable and selectable, no chevron, never opens.
  // The same on every device, so it doesn't depend on presentation. A read-only textbox rather than
  // an <input>, so the option's text renders on the server too.
  if (controlState === 'readOnly') {
    return (
      <div className={cls} data-control-state="read-only" data-value-state="neutral" data-field-name={name}>
        <span id={labelId} className="oz-field__label">
          {labelContent}
        </span>
        {description != null && (
          <p id={descriptionId} className="oz-field__description">
            {description}
          </p>
        )}
        <div
          ref={ref as Ref<HTMLDivElement>}
          id={id}
          role="textbox"
          aria-readonly="true"
          tabIndex={0}
          className="oz-field__input oz-select__read-only"
          aria-labelledby={labelId}
          aria-describedby={joinIds(description != null && descriptionId, describedBy)}
        >
          {shownValue}
        </div>
        {name != null && <input type="hidden" name={name} value={value ?? ''} />}
      </div>
    );
  }

  if (presentation === 'native') {
    return (
      <div className={cls} data-presentation="native" data-control-state={kebab(controlState)} data-value-state={valueState} data-field-name={name}>
        <label className="oz-field__label" htmlFor={id}>
          {labelContent}
        </label>
        {description != null && (
          <p id={descriptionId} className="oz-field__description">
            {description}
          </p>
        )}
        <span className="oz-select__control">
          <select
            ref={ref as Ref<HTMLSelectElement>}
            id={id}
            name={name}
            autoComplete={autoComplete}
            className="oz-field__input oz-select__trigger"
            value={value ?? ''}
            onChange={(e) => change(e.target.value === '' ? null : e.target.value)}
            disabled={controlState === 'disabled'}
            // The app validates (on submit) and sets valueState; the browser's own bubbles stay off.
            aria-required={isRequired || undefined}
            aria-invalid={valueState === 'error' || undefined}
            aria-describedby={joinIds(description != null && descriptionId, showMessage && messageId, describedBy)}
            data-placeholder={value == null || undefined}
          >
            {/* Nothing chosen yet: the placeholder, which can't be chosen back. */}
            {value == null && (
              <option value="" disabled>
                {placeholder ?? ''}
              </option>
            )}
            <NativeContext.Provider value={true}>{children}</NativeContext.Provider>
          </select>
          <Chevron />
        </span>
        {message}
      </div>
    );
  }

  return (
    <AriaSelect
      id={id}
      className={cls}
      data-presentation="custom"
      data-control-state={kebab(controlState)}
      data-value-state={valueState}
      data-field-name={name}
      value={value}
      onChange={(key) => change(key == null ? null : String(key))}
      name={name}
      autoComplete={autoComplete}
      placeholder={placeholder ?? ''}
      isDisabled={controlState === 'disabled'}
      isRequired={isRequired}
      isInvalid={valueState === 'error'}
      // The app validates (on submit) and sets valueState; the browser's own bubbles stay off.
      validationBehavior="aria"
      aria-describedby={joinIds(showMessage && messageId, describedBy)}
    >
      <Label className="oz-field__label">{labelContent}</Label>
      {description != null && (
        <Text slot="description" className="oz-field__description">
          {description}
        </Text>
      )}
      <Button ref={ref as Ref<HTMLButtonElement>} className="oz-field__input oz-select__trigger">
        <SelectValue className="oz-select__value" />
        <Chevron />
      </Button>
      {message}
      <Popover className="oz-select__popover" placement="bottom start" offset={4} containerPadding={8} maxHeight={LIST_MAX_HEIGHT}>
        <ListBox className="oz-select__list">{children}</ListBox>
      </Popover>
    </AriaSelect>
  );
});
