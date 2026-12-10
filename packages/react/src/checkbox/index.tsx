import { forwardRef, useContext, useId, type ReactNode } from 'react';
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  CheckboxGroupStateContext,
  type CheckboxProps as AriaCheckboxProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from 'react-aria-components';
import { ValueStateMessage } from '../field/field.js';
import { ChoiceControl, ChoiceText, DisplayContext, DisplayOnlyGroup, joinIds, useChoiceGroup, type ChoiceGroupProps } from '../choice/choice.js';
import { useFormField } from '../form/context.js';
import { kebab, type ControlState, type ValueState } from '../states.js';

type AriaOmit = 'children' | 'className' | 'style' | 'isDisabled' | 'isReadOnly' | 'isInvalid' | 'validationBehavior' | 'validate';

export type CheckboxProps = Omit<AriaCheckboxProps, AriaOmit> & {
  /** The option label. The whole row, label included, is the target. */
  children: ReactNode;
  /** Optional hint under the label. */
  description?: ReactNode;
  /**
   * What the checkbox can do. Default `enabled`. In a group, the group's control state applies to
   * every option; set `disabled` here to disable one option. Display only is a group state.
   */
  controlState?: Exclude<ControlState, 'displayOnly'>;
  /** Standalone only (accept terms). In a group, the group owns the value state. */
  valueState?: ValueState;
  /** Standalone only. Temporary message below the checkbox. */
  valueStateMessage?: ReactNode;
  className?: string;
};

/**
 * A checkbox and its label. Use it inside a CheckboxGroup, or alone for a single yes/no
 * (accept terms), where it takes its own value state message.
 * `isIndeterminate` is only for a "select all" parent that controls a list of checkboxes.
 */
export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox(props, ref) {
  const { children, description, controlState: ownControlState = 'enabled', valueState: ownValueState = 'neutral', valueStateMessage: ownMessage, className, ...rest } = props;
  const inGroup = useContext(CheckboxGroupStateContext) != null;
  // Standalone inside a Form: its control state and its errors (by name) apply. Display only has no
  // text form for a lone checkbox, so it reads as Read only. In a group, the group takes the form's state.
  const resolved = useFormField({ controlState: ownControlState as ControlState, valueState: ownValueState, valueStateMessage: ownMessage, name: inGroup ? undefined : rest.name });
  const controlState = inGroup ? ownControlState : resolved.controlState === 'displayOnly' ? 'readOnly' : resolved.controlState;
  const { valueState: requested, valueStateMessage } = resolved;
  const display = useContext(DisplayContext);
  const descriptionId = useId();
  const labelId = useId();
  const messageId = useId();

  if (display) return display.has(String(rest.value)) ? <li>{children}</li> : null;

  const valueState = !inGroup && controlState === 'enabled' ? requested : 'neutral';
  const showMessage = valueState !== 'neutral' && valueStateMessage != null;

  const checkbox = (
    <AriaCheckbox
      {...rest}
      ref={ref}
      className={['oz-choice', !inGroup && className].filter(Boolean).join(' ')}
      data-control-state={inGroup ? undefined : kebab(controlState)}
      isDisabled={controlState === 'disabled' || undefined}
      isReadOnly={controlState === 'readOnly' || undefined}
      isInvalid={inGroup ? undefined : valueState === 'error'}
      validationBehavior="aria"
      aria-labelledby={description != null ? joinIds(rest['aria-labelledby'], labelId) : rest['aria-labelledby']}
      aria-describedby={joinIds(rest['aria-describedby'], description != null && descriptionId, showMessage && messageId)}
    >
      <ChoiceControl kind="checkbox" />
      <ChoiceText description={description} labelId={labelId} descriptionId={descriptionId}>
        {children}
      </ChoiceText>
    </AriaCheckbox>
  );

  if (inGroup) return checkbox;
  return (
    <div className={['oz-choice-single', className].filter(Boolean).join(' ')} data-value-state={valueState} data-field-name={rest.name}>
      {checkbox}
      {showMessage && (
        <ValueStateMessage id={messageId} state={valueState as Exclude<ValueState, 'neutral'>}>
          {valueStateMessage}
        </ValueStateMessage>
      )}
    </div>
  );
});

export type CheckboxGroupProps = ChoiceGroupProps &
  Omit<AriaCheckboxGroupProps, AriaOmit | 'isRequired'>;

/**
 * A set of checkboxes laid out as a field: legend and description above, value state message
 * below. Behaviour comes from React Aria CheckboxGroup; styling from `.oz-choice-group` in `@ozzyos/css`.
 */
export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(props, ref) {
  const { label, children } = props;
  const { rest, controlState, rootProps, ariaProps, legend, hint, message } = useChoiceGroup(props);

  if (controlState === 'displayOnly') {
    const selected = new Set(rest.value ?? rest.defaultValue ?? []);
    return (
      <DisplayOnlyGroup label={label} selected={selected} multiple className={props.className} name={rest.name}>
        {children}
      </DisplayOnlyGroup>
    );
  }

  return (
    <AriaCheckboxGroup {...rest} {...rootProps} {...ariaProps} ref={ref}>
      {legend}
      {hint}
      <div className="oz-choice-group__options">{children}</div>
      {message}
    </AriaCheckboxGroup>
  );
});
