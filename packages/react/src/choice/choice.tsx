// Shared by Checkbox, CheckboxGroup and RadioGroup: the group laid out as a field, the drawn
// control and the option text. Not exported from the package.
import { createContext, useId, type ReactNode } from 'react';
import { Label, Text } from 'react-aria-components';
import { ValueStateMessage } from '../field/field.js';
import { useFormField } from '../form/context.js';
import { kebab, type ControlState, type ValueState } from '../states.js';
import { useOzMessages } from '../provider/index.js';

export type ChoiceGroupProps = {
  /** Visible legend for the group. Always shown. */
  label: ReactNode;
  /** Permanent hint, shown above the options. */
  description?: ReactNode;
  /** What the group can do. Default `enabled`. Matches the Figma `Control state` property. */
  controlState?: ControlState;
  /** Result of validation. Default `neutral`. Applies only when `controlState` is `enabled`. */
  valueState?: ValueState;
  /** Temporary message below the options. Shown only when `valueState` isn't `neutral`. The group owns it, not one option. */
  valueStateMessage?: ReactNode;
  /** Vertical by default. Horizontal only for two or three short options. */
  orientation?: 'vertical' | 'horizontal';
  /** Required is an additional state. Groups that aren't required show "(optional)" after the legend. */
  isRequired?: boolean;
  children: ReactNode;
  className?: string;
};

/** Display only: the selected values, so each option can render itself as text or not at all. */
export const DisplayContext = createContext<ReadonlySet<string> | null>(null);

/** Works out the props a React Aria group needs, and the parts every group renders. */
export function useChoiceGroup<P extends ChoiceGroupProps & { 'aria-describedby'?: string }>(props: P) {
  const { optional: optionalText } = useOzMessages();
  /* eslint-disable-next-line @typescript-eslint/no-unused-vars -- children render inside the group */
  const { label, description, controlState: ownControlState = 'enabled', valueState: ownValueState = 'neutral', valueStateMessage: ownMessage, orientation = 'vertical', isRequired, className, children, ...rest } = props;
  // Inside a Form: its control state and its errors (by name) apply too.
  const name = (rest as { name?: string }).name;
  const { controlState, valueState: requested, valueStateMessage } = useFormField({ controlState: ownControlState, valueState: ownValueState, valueStateMessage: ownMessage, name });
  const messageId = useId();
  // Value states only combine with Enabled (UI element state rules); otherwise the group is neutral.
  const valueState = controlState === 'enabled' ? requested : 'neutral';
  const showMessage = valueState !== 'neutral' && valueStateMessage != null;

  const rootProps = {
    className: ['oz-field', 'oz-choice-group', className].filter(Boolean).join(' '),
    'data-control-state': kebab(controlState),
    'data-value-state': valueState,
    'data-orientation': orientation,
    'data-field-name': name,
  };

  const ariaProps = {
    isDisabled: controlState === 'disabled',
    isReadOnly: controlState === 'readOnly',
    isRequired,
    isInvalid: valueState === 'error',
    // The app validates (on submit) and sets valueState; the browser's own bubbles stay off.
    validationBehavior: 'aria' as const,
    'aria-describedby': [props['aria-describedby'], showMessage ? messageId : undefined].filter(Boolean).join(' ') || undefined,
  };

  const legend = (
    <Label className="oz-field__label">
      {label}
      {!isRequired && <span className="oz-field__optional"> {optionalText}</span>}
    </Label>
  );
  const hint = description != null && (
    <Text slot="description" className="oz-field__description">
      {description}
    </Text>
  );
  const message = showMessage && (
    <ValueStateMessage id={messageId} state={valueState as Exclude<ValueState, 'neutral'>}>
      {valueStateMessage}
    </ValueStateMessage>
  );

  return { rest: rest as Omit<P, keyof ChoiceGroupProps>, controlState, orientation, rootProps, ariaProps, legend, hint, message };
}

/** Display only: legend and the selected labels as text. No controls. */
export function DisplayOnlyGroup({ label, selected, multiple, children, className, name }: { label: ReactNode; selected: ReadonlySet<string>; multiple: boolean; children: ReactNode; className?: string; name?: string }) {
  const List = multiple ? 'ul' : 'div';
  return (
    <div className={['oz-field', 'oz-choice-group', className].filter(Boolean).join(' ')} data-control-state="display-only" data-value-state="neutral" data-field-name={name}>
      <span className="oz-field__label">{label}</span>
      <List className="oz-field__value oz-choice-group__values">
        <DisplayContext.Provider value={selected}>{children}</DisplayContext.Provider>
      </List>
    </div>
  );
}

/** The drawn control. The real input is React Aria's hidden one. */
export function ChoiceControl({ kind }: { kind: 'checkbox' | 'radio' }) {
  return (
    <span className="oz-choice__control" aria-hidden="true">
      <svg className="oz-choice__mark" viewBox="0 0 20 20" focusable="false">
        {kind === 'radio' ? (
          <circle className="oz-choice__dot" cx="10" cy="10" r="4" />
        ) : (
          <>
            <path className="oz-choice__check" d="M5 10.5 8.5 14 15 6.5" />
            <path className="oz-choice__dash" d="M5 10h10" />
          </>
        )}
      </svg>
    </span>
  );
}

/** The description sits inside the clickable row, so the input is named by the label alone (aria-labelledby). */
export function ChoiceText({ children, description, labelId, descriptionId }: { children: ReactNode; description?: ReactNode; labelId: string; descriptionId: string }) {
  return (
    <span className="oz-choice__text">
      <span id={labelId} className="oz-choice__label">{children}</span>
      {description != null && (
        <span id={descriptionId} className="oz-choice__description">
          {description}
        </span>
      )}
    </span>
  );
}

export const joinIds = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(' ') || undefined;
