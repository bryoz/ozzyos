import { forwardRef, type ReactNode } from 'react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { buttonClassName } from '../button/index.js';
import { useOzMessages } from '../provider/index.js';

type Common = {
  children: ReactNode;
  /** Read by screen readers after a link that opens in a new tab. Default: the `opensInNewTab` word from OzProvider ("(opens in new tab)" in English). */
  newTabLabel?: string;
  className?: string;
};

type TextLink = {
  /** `inline` (default) takes the size of the text around it; `standalone` is a link on its own line (label-md). */
  variant?: 'inline' | 'standalone';
  buttonVariant?: never;
  size?: never;
  fullWidth?: never;
};

type ButtonLink = {
  /** `button`: a link that looks like a button, for navigation such as "Get started". Still an `<a>`. */
  variant: 'button';
  /** The Button style. Default `primary`. */
  buttonVariant?: 'primary' | 'secondary' | 'ghost';
  /** The Button size. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** Stretch to the container width. */
  fullWidth?: boolean;
};

export type LinkProps = Common & (TextLink | ButtonLink) & Omit<AriaLinkProps, 'children' | 'className' | 'style' | 'isDisabled'> & { href: string };

export const linkClassName = ({ variant = 'inline', className }: { variant?: 'inline' | 'standalone'; className?: string }) =>
  ['oz-link', variant === 'standalone' && 'oz-link--standalone', className].filter(Boolean).join(' ');

/**
 * A link: always an `<a>` that goes somewhere, so screen readers say "link" and Enter follows it.
 * `inline` and `standalone` are underlined text; `button` looks like a Button.
 * For an action that looks like a link, use `<Button variant="link">`.
 * No disabled state: a link that can't be followed is removed or explained.
 * Client-side routing works through React Aria's RouterProvider.
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const { variant, buttonVariant, size, fullWidth, className, children, newTabLabel: ownNewTabLabel, target, rel, ...rest } = props;
  const messages = useOzMessages();
  const newTabLabel = ownNewTabLabel || messages.opensInNewTab;
  const cls =
    variant === 'button'
      ? buttonClassName({ variant: buttonVariant, size, fullWidth, className })
      : linkClassName({ variant, className });
  const newTab = target === '_blank';
  return (
    <AriaLink {...rest} target={target} rel={newTab ? (rel ?? 'noopener noreferrer') : rel} className={cls} ref={ref}>
      {children}
      {newTab && (
        <>
          <span className="oz-link__new-tab" aria-hidden="true">↗</span>
          <span className="oz-visually-hidden"> {newTabLabel}</span>
        </>
      )}
    </AriaLink>
  );
});
