import { createElement, forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type CardPadding = 'md' | 'lg' | 'none';

export type CardProps = Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children' | 'onClick'> & {
  /** Any content: text, buttons, fields, images, other components. Card adds no heading or actions of its own. */
  children: ReactNode;
  /** The element. `div` (default), `section` (give it `aria-labelledby` pointing at a heading inside), `article`, or `li` inside a `<ul>`. */
  as?: 'div' | 'section' | 'article' | 'li';
  /** `md` (default), `lg`, or `none` for content that sets its own, such as media that runs to the edges. */
  padding?: CardPadding;
  className?: string;
};

/**
 * A raised surface that holds any content. Never interactive: no href, onPress or hover.
 * For a preview that links to a post, use PostPreview from the Blog set (@ozzyos/react/blog). Don't put a Card inside a Card. Styling from `.oz-card`.
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card({ as = 'div', padding = 'md', className, children, ...rest }, ref) {
  return createElement(
    as,
    { ...rest, ref, className: className ? `oz-card ${className}` : 'oz-card', 'data-padding': padding === 'md' ? undefined : padding },
    children,
  );
});
