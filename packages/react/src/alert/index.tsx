import { createElement, forwardRef, useRef, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { useOzMessages } from '../provider/index.js';
import { Icon, IconAlertCircle, IconCheckCircle, IconClose, IconInfo, type IconData } from '../icon/index.js';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

export type AlertProps = {
  /** What happened and what to do. A sentence or two; paragraphs are fine. */
  children: ReactNode;
  /** `info` (default), `success`, `warning` or `error`. Each has its own icon. Matches the Figma `Tone` property. */
  tone?: AlertTone;
  /** A few words, shown above the body. Not a heading unless `headingLevel` is set. */
  title?: ReactNode;
  /** Makes the title a heading (h2–h6), when the Alert starts a section of the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** One action at most: a `<Link>` or a `<Button variant="ghost">`. Two actions mean the message needs a page or a Dialog. */
  action?: ReactNode;
  /**
   * Shows a dismiss button. The app removes the Alert here; focus then moves to the next focusable element
   * after it, so keyboard users keep their place.
   */
  onDismiss?: () => void;
  /** The dismiss button's accessible name. Default from OzProvider messages: "Close". */
  closeLabel?: string;
  /**
   * Set when the Alert appears after something the person did, so screen readers read it:
   * `role="status"` (politely), or `role="alert"` (at once) for an error. Leave it off for an Alert present on load.
   */
  announce?: boolean;
  className?: string;
};

/** The status icon's glyph: the circle comes from CSS, so take the drawing without its outer circle. */
const glyph = (icon: IconData): IconData => ({ name: `${icon.name}-glyph`, elements: icon.elements.slice(1) });
const glyphs: Record<AlertTone, IconData> = {
  info: glyph(IconInfo),
  success: glyph(IconCheckCircle),
  warning: glyph(IconAlertCircle),
  error: glyph(IconAlertCircle),
};

const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** The first focusable element after `el` in document order, outside it. */
function nextFocusable(el: HTMLElement): HTMLElement | null {
  for (const candidate of el.ownerDocument.querySelectorAll<HTMLElement>(TABBABLE)) {
    if (el.contains(candidate)) continue;
    if (candidate.closest('[hidden], [inert], [aria-hidden="true"]')) continue;
    if (el.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING) return candidate;
  }
  return null;
}

/**
 * A message in the page about the page or a task: a problem, a warning, a confirmation. A raised card with
 * a status icon and accent. Silent unless `announce` is set. Not for field errors (they go on the field),
 * a failed submit (Form's error summary) or a short-lived "Saved" (Toast, later). Styling from `.oz-alert`.
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { children, tone = 'info', title, headingLevel, action, onDismiss, closeLabel, announce, className },
  ref,
) {
  const messages = useOzMessages();
  const own = useRef<HTMLDivElement | null>(null);
  const role = announce ? (tone === 'error' ? 'alert' : 'status') : undefined;

  const dismiss = () => {
    const next = own.current ? nextFocusable(own.current) : null;
    onDismiss?.();
    next?.focus();
  };

  return (
    <div
      ref={(node) => {
        own.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      className={className ? `oz-alert ${className}` : 'oz-alert'}
      data-tone={tone}
      role={role}
    >
      <span className="oz-alert__icon">
        <Icon icon={glyphs[tone]} />
      </span>
      <div className="oz-alert__main">
        <div className="oz-alert__text">
          {title != null && createElement(headingLevel ? `h${headingLevel}` : 'p', { className: 'oz-alert__title' }, title)}
          <div className="oz-alert__body">{children}</div>
        </div>
        {action != null && <div className="oz-alert__action">{action}</div>}
      </div>
      {onDismiss && (
        <AriaButton className="oz-alert__dismiss" aria-label={closeLabel || messages.close} onPress={dismiss}>
          <Icon icon={IconClose} size="sm" />
        </AriaButton>
      )}
    </div>
  );
});
