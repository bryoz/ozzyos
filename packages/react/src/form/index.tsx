import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Form as AriaForm, type FormProps as AriaFormProps } from 'react-aria-components';
import { kebab, type ControlState } from '../states.js';
import { FormContext, isError, type FormErrors } from './context.js';
import { useOzMessages } from '../provider/index.js';

export type { FormErrors } from './context.js';

export type FormProps = Omit<AriaFormProps, 'validationBehavior' | 'validationErrors' | 'className' | 'style' | 'children'> & {
  /**
   * Applies to every field in the form, to switch between edit (`enabled`) and view (`displayOnly`),
   * or to lock it (`readOnly`, `disabled`). A field can be more restrictive than its form, never less.
   */
  controlState?: ControlState;
  /**
   * Error messages by field `name`. Each named field shows Value state Error and its message.
   * The app validates; Form only shows what it's given. Empty values are ignored.
   */
  errors?: FormErrors;
  /** Show a summary of the errors at the top after a failed submit, and move focus to it. For forms with more than one section or five fields. */
  errorSummary?: boolean;
  /** Heading of the error summary. Default: the `errorSummaryTitle` word from OzProvider ("There’s a problem" in English). */
  errorSummaryTitle?: ReactNode;
  children: ReactNode;
  className?: string;
};

const NO_ERRORS: FormErrors = {};

/** Where focus goes in a field: the chosen radio, or the first thing a person can focus. */
const FOCUSABLE = [
  'input:not([type="hidden"]):not(:disabled):not([tabindex="-1"])',
  'select:not(:disabled):not([tabindex="-1"])',
  'textarea:not(:disabled)',
  'button:not(:disabled)',
  '[tabindex="0"]',
].join(', ');

function fieldTarget(form: HTMLFormElement | null, name: string) {
  const root = form?.querySelector(`[data-field-name="${CSS.escape(name)}"]`);
  return root?.querySelector<HTMLElement>('input[type="radio"]:checked:not(:disabled)') ?? root?.querySelector<HTMLElement>(FOCUSABLE) ?? null;
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/**
 * A form: one column of fields, sections and actions. A thin wrapper on React Aria Form that keeps
 * no values and runs no validation, so it works with native form data or with React Hook Form.
 * It applies `controlState` to every field, shows `errors` by field name, and on a failed submit
 * moves focus to the error summary or to the first field in error. Styling from `.oz-form`.
 */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(props, ref) {
  const {
    controlState = 'enabled',
    errors = NO_ERRORS,
    errorSummary = false,
    errorSummaryTitle: ownErrorSummaryTitle,
    className,
    children,
    onSubmit,
    ...rest
  } = props;
  const messages = useOzMessages();
  const errorSummaryTitle = ownErrorSummaryTitle ?? messages.errorSummaryTitle;
  const formRef = useRef<HTMLFormElement | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [submits, setSubmits] = useState(0);
  // Set on submit; focus moves when the errors that follow arrive (straight away, or from a server).
  const focusPending = useRef(false);

  const names = Object.keys(errors).filter((name) => isError(errors[name]));
  const namesKey = names.join('\u0000');

  // Field order on the page, so the summary lists errors in the order people meet them.
  const [order, setOrder] = useState<string[]>([]);
  useLayoutEffect(() => {
    const found = [...(formRef.current?.querySelectorAll('[data-field-name]') ?? [])].map((el) => el.getAttribute('data-field-name') ?? '');
    setOrder((prev) => (prev.join('\u0000') === found.join('\u0000') ? prev : found));
  }, [namesKey]);
  const sorted = useMemo(() => {
    const at = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);
    return namesKey === '' ? [] : namesKey.split('\u0000').sort((a, b) => at(a) - at(b));
  }, [namesKey, order]);

  const showSummary = errorSummary && submits > 0 && sorted.length > 0;

  const focusField = useCallback((name: string) => fieldTarget(formRef.current, name)?.focus(), []);

  useEffect(() => {
    if (!focusPending.current || sorted.length === 0) return;
    focusPending.current = false;
    if (showSummary) summaryRef.current?.focus();
    else focusField(sorted[0]);
  }, [submits, sorted, showSummary, focusField]);

  // Someone is typing: errors that arrive now (live validation) shouldn't pull focus away.
  useEffect(() => {
    const form = formRef.current;
    const typing = () => {
      focusPending.current = false;
    };
    form?.addEventListener('input', typing);
    return () => form?.removeEventListener('input', typing);
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    focusPending.current = true;
    setSubmits((n) => n + 1);
    onSubmit?.(e);
  };

  const context = useMemo(() => ({ controlState, errors }), [controlState, errors]);

  return (
    <FormContext.Provider value={context}>
      <AriaForm
        {...rest}
        ref={(el) => {
          formRef.current = el;
          setRef(ref, el);
        }}
        className={['oz-form', className].filter(Boolean).join(' ')}
        data-control-state={kebab(controlState)}
        // Fields show the app's errors; the browser's own bubbles stay off.
        validationBehavior="aria"
        onSubmit={handleSubmit}
      >
        {showSummary && (
          <div ref={summaryRef} className="oz-form-summary" tabIndex={-1} role="group" aria-labelledby={titleId}>
            <h2 id={titleId} className="oz-form-summary__title">
              {errorSummaryTitle}
            </h2>
            <ul className="oz-form-summary__list">
              {sorted.map((name) => (
                <li key={name}>
                  <a
                    className="oz-form-summary__link"
                    href={`#${name}`}
                    onClick={(e) => {
                      e.preventDefault();
                      focusField(name);
                    }}
                  >
                    {errors[name]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {children}
      </AriaForm>
    </FormContext.Provider>
  );
});

export type FormSectionProps = {
  /** The section's heading, read with every field in it. */
  legend: ReactNode;
  /** Optional hint under the legend. */
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** A group of related fields: a fieldset with a legend and an optional description. */
export function FormSection({ legend, description, children, className }: FormSectionProps) {
  const descriptionId = useId();
  return (
    <fieldset className={['oz-form-section', className].filter(Boolean).join(' ')} aria-describedby={description != null ? descriptionId : undefined}>
      <legend className="oz-form-section__legend">{legend}</legend>
      {description != null && (
        <p id={descriptionId} className="oz-form-section__description">
          {description}
        </p>
      )}
      {children}
    </fieldset>
  );
}

export type FormActionsProps = {
  /** Buttons, primary first. They stack full width on narrow screens, primary on top. */
  children: ReactNode;
  className?: string;
};

/** The buttons at the end of a form. */
export function FormActions({ children, className }: FormActionsProps) {
  return <div className={['oz-form-actions', className].filter(Boolean).join(' ')}>{children}</div>;
}
