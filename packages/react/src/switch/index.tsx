import { forwardRef, useId, type ReactNode } from 'react';
import { Switch as AriaSwitch, type SwitchProps as AriaSwitchProps } from 'react-aria-components';
import { ChoiceText, joinIds } from '../choice/choice.js';
import { useFormField } from '../form/context.js';
import { kebab, type ControlState } from '../states.js';
import { useOzMessages } from '../provider/index.js';

type AriaOmit = 'children' | 'className' | 'style' | 'isDisabled' | 'isReadOnly';

export type SwitchProps = Omit<AriaSwitchProps, AriaOmit> & {
  /** Names the setting ("Email notifications"), never the action. The whole row is the target. */
  children: ReactNode;
  /** Optional hint under the label. Read after the label, not as part of its name. */
  description?: ReactNode;
  /** What the switch can do. Default `enabled`. Display only shows the label and "On" or "Off" as text. */
  controlState?: ControlState;
  /** Display only: the words for each value. Default: the `on` and `off` words from OzProvider ("On" and "Off" in English). */
  displayText?: { on: ReactNode; off: ReactNode };
  className?: string;
};

/**
 * One setting, on or off, that takes effect straight away. If the choice is saved when a form is
 * submitted, use a Checkbox. No value states: a switch always has a valid value; if saving fails,
 * flip it back and explain nearby. Behaviour from React Aria Switch; styling from `.oz-switch`.
 */
export const Switch = forwardRef<HTMLLabelElement, SwitchProps>(function Switch(props, ref) {
  const { children, description, controlState: ownControlState = 'enabled', displayText: ownDisplayText, className, ...rest } = props;
  const messages = useOzMessages();
  const displayText = { on: ownDisplayText?.on ?? messages.on, off: ownDisplayText?.off ?? messages.off };
  // Inside a Form: its control state applies too. A switch has no value states.
  const { controlState } = useFormField({ controlState: ownControlState, valueState: 'neutral' });
  const labelId = useId();
  const descriptionId = useId();

  if (controlState === 'displayOnly') {
    const on = rest.isSelected ?? rest.defaultSelected ?? false;
    return (
      <div className={['oz-field', className].filter(Boolean).join(' ')} data-control-state="display-only" data-value-state="neutral" data-field-name={rest.name}>
        <span className="oz-field__label">{children}</span>
        <span className="oz-field__value">{on ? displayText.on : displayText.off}</span>
      </div>
    );
  }

  return (
    <AriaSwitch
      {...rest}
      ref={ref}
      className={['oz-choice', 'oz-switch', className].filter(Boolean).join(' ')}
      data-control-state={kebab(controlState)}
      data-field-name={rest.name}
      isDisabled={controlState === 'disabled' || undefined}
      isReadOnly={controlState === 'readOnly' || undefined}
      aria-labelledby={description != null ? joinIds(rest['aria-labelledby'], labelId) : rest['aria-labelledby']}
      aria-describedby={joinIds(rest['aria-describedby'], description != null && descriptionId)}
    >
      <span className="oz-switch__track" aria-hidden="true">
        <span className="oz-switch__thumb">
          <svg className="oz-switch__check" viewBox="0 0 16 16" focusable="false">
            <path d="M4.5 8 7 10.5 11.5 5.5" />
          </svg>
        </span>
      </span>
      <ChoiceText description={description} labelId={labelId} descriptionId={descriptionId}>
        {children}
      </ChoiceText>
    </AriaSwitch>
  );
});
