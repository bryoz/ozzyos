import { forwardRef, useContext, useId, type ReactNode } from 'react';
import {
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioProps as AriaRadioProps,
  type RadioGroupProps as AriaRadioGroupProps,
} from 'react-aria-components';
import { ChoiceControl, ChoiceText, DisplayContext, DisplayOnlyGroup, joinIds, useChoiceGroup, type ChoiceGroupProps } from '../choice/choice.js';
import type { ControlState } from '../states.js';

export type RadioProps = Omit<AriaRadioProps, 'children' | 'className' | 'style' | 'isDisabled'> & {
  /** The option label. The whole row, label included, is the target. */
  children: ReactNode;
  /** Optional hint under the label. */
  description?: ReactNode;
  /** The group's control state applies to every option; set `disabled` here to disable one option. */
  controlState?: Extract<ControlState, 'enabled' | 'disabled'>;
  className?: string;
};

/** One option in a RadioGroup. */
export const Radio = forwardRef<HTMLLabelElement, RadioProps>(function Radio(props, ref) {
  const { children, description, controlState = 'enabled', className, ...rest } = props;
  const display = useContext(DisplayContext);
  const descriptionId = useId();
  const labelId = useId();

  if (display) return display.has(rest.value) ? <>{children}</> : null;

  return (
    <AriaRadio
      {...rest}
      ref={ref}
      className={['oz-choice', 'oz-choice--radio', className].filter(Boolean).join(' ')}
      isDisabled={controlState === 'disabled' || undefined}
      aria-labelledby={description != null ? joinIds(rest['aria-labelledby'], labelId) : rest['aria-labelledby']}
      aria-describedby={joinIds(rest['aria-describedby'], description != null && descriptionId)}
    >
      <ChoiceControl kind="radio" />
      <ChoiceText description={description} labelId={labelId} descriptionId={descriptionId}>
        {children}
      </ChoiceText>
    </AriaRadio>
  );
});

export type RadioGroupProps = ChoiceGroupProps &
  Omit<AriaRadioGroupProps, 'children' | 'className' | 'style' | 'isDisabled' | 'isReadOnly' | 'isInvalid' | 'isRequired' | 'validationBehavior' | 'validate' | 'orientation'>;

/**
 * One choice from a short list, laid out as a field: legend and description above, value state
 * message below. Don't preselect an option unless it's a safe default.
 * Behaviour (arrow keys, one tab stop) comes from React Aria RadioGroup; styling from `.oz-choice-group`.
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(props, ref) {
  const { label, children } = props;
  const { rest, controlState, orientation, rootProps, ariaProps, legend, hint, message } = useChoiceGroup(props);

  if (controlState === 'displayOnly') {
    const value = rest.value ?? rest.defaultValue;
    return (
      <DisplayOnlyGroup label={label} selected={new Set(value == null ? [] : [value])} multiple={false} className={props.className} name={rest.name}>
        {children}
      </DisplayOnlyGroup>
    );
  }

  return (
    <AriaRadioGroup {...rest} {...rootProps} {...ariaProps} orientation={orientation} ref={ref}>
      {legend}
      {hint}
      <div className="oz-choice-group__options">{children}</div>
      {message}
    </AriaRadioGroup>
  );
});
