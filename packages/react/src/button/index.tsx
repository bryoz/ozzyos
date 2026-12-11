import type { ControlState } from '../states.js';
import { forwardRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';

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
  /** @deprecated Use `controlState="disabled"`. Removed in the next minor release. */
  isDisabled?: boolean;
  className?: string;
};

type AsButton = Common & Omit<AriaButtonProps, 'children' | 'className' | 'style' | 'isDisabled'> & { href?: undefined };
/** @deprecated Use `<Link variant="button">` for a link that looks like a button. Removed in the next minor release. */
type AsLink = Common & Omit<AriaLinkProps, 'children' | 'className' | 'style' | 'isDisabled'> & {
  /** @deprecated Use `<Link href variant="button">`. Removed in the next minor release. */
  href: string;
};

export type ButtonProps = AsButton | AsLink;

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
 * `href` still renders an `<a>` but is deprecated in favour of `<Link variant="button">`.
 * Behaviour (press, keyboard, focus-visible, disabled) comes from React Aria;
 * styling comes from `.oz-button` in `@ozzyos/css`.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const { variant, size, fullWidth, className, controlState, isDisabled: legacyDisabled, ...rest } = props;
  const cls = buttonClassName({ variant, size, fullWidth, className });
  // controlState wins; isDisabled is the deprecated spelling of the same state.
  const state = controlState ?? (legacyDisabled ? 'disabled' : 'enabled');
  const common = { className: cls, isDisabled: state === 'disabled', 'data-control-state': state };

  if (rest.href !== undefined) {
    return <AriaLink {...(rest as AriaLinkProps)} {...common} ref={ref as React.Ref<HTMLAnchorElement>} />;
  }
  return (
    <AriaButton type="button" {...(rest as AriaButtonProps)} {...common} ref={ref as React.Ref<HTMLButtonElement>} />
  );
});
