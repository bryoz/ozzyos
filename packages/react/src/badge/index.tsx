import { forwardRef, type ReactNode } from 'react';
import { Icon, IconAlertCircle, IconAlertTriangle, IconCheckCircle, IconInfo, type IconData } from '../icon/index.js';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export type BadgeProps = {
  /** The status, in one to three words. Colour supports the word; it never replaces it. */
  children: ReactNode;
  /** `neutral` (default), `info`, `success`, `warning` or `error`. Matches the Figma `tone` property. */
  tone?: BadgeTone;
  /** Shows the tone's icon before the label. Ignored for `neutral`, which has none. */
  showIcon?: boolean;
  className?: string;
};

const icons: Record<Exclude<BadgeTone, 'neutral'>, IconData> = {
  info: IconInfo,
  success: IconCheckCircle,
  warning: IconAlertTriangle,
  error: IconAlertCircle,
};

/**
 * A short, read-only status label: "Paid", "Draft", "Overdue". A `<span>`, never interactive:
 * for an action use a Button, for a filter use a Checkbox. No counters. Styling from `.oz-badge`.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ children, tone = 'neutral', showIcon, className }, ref) {
  return (
    <span ref={ref} className={className ? `oz-badge ${className}` : 'oz-badge'} data-tone={tone === 'neutral' ? undefined : tone}>
      {showIcon && tone !== 'neutral' && <Icon icon={icons[tone]} size="sm" />}
      {children}
    </span>
  );
});
