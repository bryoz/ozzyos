import { forwardRef } from 'react';
import { PostPreview as BlogPostPreview, type PostPreviewProps } from '../blog/post-preview/index.js';
import { warnDeprecated } from '../deprecated.js';

export type { PostPreviewProps };

/**
 * PostPreview moved to the Blog component set.
 * @deprecated Use PostPreview from @ozzyos/react/blog. Removed in 0.24.0.
 */
export const PostPreview = forwardRef<HTMLElement, PostPreviewProps>(function PostPreview(props, ref) {
  warnDeprecated(
    'post-preview-import',
    'PostPreview from @ozzyos/react or @ozzyos/react/post-preview is deprecated. Use PostPreview from @ozzyos/react/blog. Removed in 0.24.0.',
  );
  return <BlogPostPreview ref={ref} {...props} />;
});
