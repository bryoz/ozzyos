import { forwardRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';

type Common = {
  children: ReactNode;
  /** `inline` (default) takes the size of the text around it; `standalone` is a link on its own line (label-md). */
  variant?: 'inline' | 'standalone';
  /** Read by screen readers after a link that opens in a new tab. Default "(opens in new tab)". */
  newTabLabel?: string;
  className?: string;
};

/** With href: a link, rendered as `<a>`. Enter follows it; screen readers say "link". */
type AsLink = Common & Omit<AriaLinkProps, 'children' | 'className' | 'style' | 'isDisabled'> & { href: string };
/** Without href: an action that looks like a link, rendered as `<button>`. Enter and Space press it. */
type AsButton = Common & Omit<AriaButtonProps, 'children' | 'className' | 'style' | 'isDisabled'> & { href?: undefined };

export type LinkProps = AsLink | AsButton;

export const linkClassName = ({ variant = 'inline', className }: Pick<Common, 'variant' | 'className'>) =>
  ['oz-link', variant === 'standalone' && 'oz-link--standalone', className].filter(Boolean).join(' ');

/**
 * A link. What it does decides the element; the component decides the look:
 * `href` renders an `<a>` (navigation), no `href` renders a `<button>` (an action styled as a link).
 * For navigation that looks like a button, use `<Button href>`.
 * Always underlined, with no disabled state: a link that can't be followed is removed or explained.
 * Client-side routing works through React Aria's RouterProvider.
 */
export const Link = forwardRef<HTMLAnchorElement | HTMLButtonElement, LinkProps>(function Link(props, ref) {
  const { variant, className, children, newTabLabel = '(opens in new tab)', ...rest } = props;
  const cls = linkClassName({ variant, className });

  if (rest.href !== undefined) {
    const { target, rel, ...link } = rest as AriaLinkProps;
    const newTab = target === '_blank';
    return (
      <AriaLink {...link} target={target} rel={newTab ? (rel ?? 'noopener noreferrer') : rel} className={cls} ref={ref as React.Ref<HTMLAnchorElement>}>
        {children}
        {newTab && (
          <>
            <span className="oz-link__new-tab" aria-hidden="true">↗</span>
            <span className="oz-visually-hidden"> {newTabLabel}</span>
          </>
        )}
      </AriaLink>
    );
  }
  return (
    <AriaButton type="button" {...(rest as AriaButtonProps)} className={cls} ref={ref as React.Ref<HTMLButtonElement>}>
      {children}
    </AriaButton>
  );
});
