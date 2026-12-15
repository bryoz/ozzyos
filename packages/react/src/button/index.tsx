import type { ControlState } from '../states.js';
import { forwardRef, type ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';

type Variant = 'primary' | 'secondary' | 'ghost' | 'link';
type Size = 'sm' | 'md' | 'lg';

/** An accessible name is mandatory: visible children, or aria-label for icon-only buttons. */
type AccessibleName =
  | { children: ReactNode; 'aria-label'?: string }
  | { children?: ReactNode; 'aria-label': string };

type Common = AccessibleName & {
  /**
   * Visual style. Matches the Figma `variant` property.
   * `link` looks like an inline link but stays a `<button>`, for an action inside text such as "Show details".
   * `size` and `fullWidth` don't apply to it.
   */
  variant?: Variant;
  /** Control size. Matches the Figma `size` property. */
  size?: Size;
  /** Stretch to the container width. */
  fullWidth?: boolean;
  /**
   * What the button can do. Default `enabled`. Matches the Figma `Control state` property.
   * Buttons support `enabled` and `disabled`; to hide one, don't render it.
   */
  controlState?: Extract<ControlState, 'enabled' | 'disabled'>;
  className?: string;
};

export type ButtonProps = Common & Omit<AriaButtonProps, 'children' | 'className' | 'style' | 'isDisabled'>;

export const buttonClassName = ({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
}: Pick<Common, 'variant' | 'size' | 'fullWidth' | 'className'>) =>
  variant === 'link'
    ? ['oz-link', className].filter(Boolean).join(' ')
    : [
    'oz-button',
    variant !== 'primary' && `oz-button--${variant}`,
    size !== 'md' && `oz-button--${size}`,
    fullWidth && 'oz-button--full',
    className,
  ]
    .filter(Boolean)
    .join(' ');

/**
 * Action control. Renders a `<button>`: screen readers say "button"; Enter and Space press it.
 * `variant="link"` makes it look like a link. For navigation, use `Link` (`variant="button"` to look like this).
 * Behaviour (press, keyboard, focus-visible, disabled) comes from React Aria;
 * styling comes from `.oz-button` in `@ozzyos/css`.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const { variant, size, fullWidth, className, controlState, ...rest } = props;
  const cls = buttonClassName({ variant, size, fullWidth, className });
  const state = controlState ?? 'enabled';
  const common = { className: cls, isDisabled: state === 'disabled', 'data-control-state': state };

  return (
    <AriaButton type="button" {...rest} {...common} ref={ref} />
  );
});
