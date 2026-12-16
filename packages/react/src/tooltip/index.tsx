import { forwardRef } from 'react';
import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components';

/** Hover delay in ms. Matches the `tooltip.delay` token. */
export const TOOLTIP_DELAY = 600;
/** Gap to the trigger in px. Matches the `tooltip.offset` token. */
export const TOOLTIP_OFFSET = 8;

export type TooltipTriggerProps = TooltipTriggerComponentProps;

/**
 * Wraps one focusable trigger (usually an icon-only `Button` with `aria-label`) and its `Tooltip`.
 * Opens on hover after 600ms and at once on keyboard focus; Escape, blur or the pointer leaving closes it.
 * Not on disabled controls: they can't take focus, so keyboard users would never see it.
 */
export function TooltipTrigger({ delay = TOOLTIP_DELAY, ...props }: TooltipTriggerProps) {
  return <AriaTooltipTrigger delay={delay} {...props} />;
}

export type TooltipProps = Omit<AriaTooltipProps, 'children' | 'className' | 'style' | 'offset'> & {
  /** Plain text, a few words, sentence case, no full stop. No links or buttons: use a Menu or Dialog. */
  children: string;
  className?: string;
};

/**
 * A short text label on hover or keyboard focus: `role="tooltip"`, linked to the trigger by `aria-describedby`.
 * Never the only place for information, because touch has no hover. Top by default, flips to stay on screen; no arrow.
 * Styling from `.oz-tooltip` in `@ozzyos/css`.
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip({ className, placement = 'top', ...props }, ref) {
  return (
    <AriaTooltip
      ref={ref}
      {...props}
      placement={placement}
      offset={TOOLTIP_OFFSET}
      containerPadding={8}
      className={className ? `oz-tooltip ${className}` : 'oz-tooltip'}
    />
  );
});
