import { createElement, forwardRef, type ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { Card } from '../../card/index.js';

export type PostPreviewProps = {
  /** Where the preview goes. Required: a preview without a destination is just a Card. */
  href: string;
  /** The title. It's the heading and the only link, so it names the preview for screen readers. */
  title: ReactNode;
  /** The title's heading level, to fit the page outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** A few words above the title: type and date ("News · 12 Dec 2026"). Plain text, not a link. */
  eyebrow?: ReactNode;
  /** Two or three lines about the item. */
  description?: ReactNode;
  /** Below the text: reading time, duration, venue. */
  meta?: ReactNode;
  /** An `<img>` (decorative by default: `alt=""`, because the title names the preview), cover art, or a Spotlight section such as a date block. */
  media?: ReactNode;
  /** The media's shape: `16/9` (default), `1/1` or `3/4`. Horizontal previews always use a square. */
  mediaRatio?: '16/9' | '1/1' | '3/4';
  /** `vertical` (default) for grids; `horizontal` for lists, which stacks when the preview is narrower than 24rem. */
  orientation?: 'vertical' | 'horizontal';
  /** `raised` (default) sits on a Card; `plain` has no Card, for dense lists on the page background. */
  surface?: 'raised' | 'plain';
  /** One extra action at most, such as an "Add to calendar" Button or Link. It stays its own target above the preview's link. */
  action?: ReactNode;
  /** The element. `article` (default), `div`, or `li` inside a `<ul>`. */
  as?: 'article' | 'div' | 'li';
  className?: string;
};

/**
 * A preview of one post, episode or event that links to it. The whole preview is clickable, but only the title is
 * the link, so a screen reader hears one link named by the title. Built on Card. Styling from `.oz-post-preview`.
 */
export const PostPreview = forwardRef<HTMLElement, PostPreviewProps>(function PostPreview(
  { href, title, headingLevel = 3, eyebrow, description, meta, media, mediaRatio, orientation = 'vertical', surface = 'raised', action, as = 'article', className },
  ref,
) {
  const cls = className ? `oz-post-preview ${className}` : 'oz-post-preview';
  const layout = (
    <div className="oz-post-preview__layout">
      {media != null && (
        <div className="oz-post-preview__media" data-ratio={mediaRatio && mediaRatio !== '16/9' ? mediaRatio : undefined}>
          {media}
        </div>
      )}
      <div className="oz-post-preview__body">
        {eyebrow != null && <p className="oz-post-preview__eyebrow">{eyebrow}</p>}
        {createElement(
          `h${headingLevel}`,
          { className: 'oz-post-preview__title' },
          <AriaLink href={href} className="oz-post-preview__link">
            {title}
          </AriaLink>,
        )}
        {description != null && <div className="oz-post-preview__description">{description}</div>}
        {meta != null && <p className="oz-post-preview__meta">{meta}</p>}
        {action != null && <div className="oz-post-preview__action">{action}</div>}
      </div>
    </div>
  );
  if (surface === 'plain') return createElement(as, { ref, className: cls, 'data-orientation': orientation }, layout);
  return (
    <Card ref={ref} as={as} padding="none" className={cls} data-orientation={orientation}>
      {layout}
    </Card>
  );
});
