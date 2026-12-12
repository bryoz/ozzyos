import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Heading as AriaHeading, Text as AriaText } from 'react-aria-components';

/** The text styles, by look. Figma names them Display L … Code. */
export type TextVariant =
  | 'display-lg' | 'display-md'
  | 'heading-lg' | 'heading-md' | 'heading-sm' | 'heading-xs'
  | 'body-lg' | 'body-md' | 'body-sm'
  | 'label-md' | 'label-sm'
  | 'overline' | 'code';

/** The HTML element: the page outline and SEO only, never the look. */
export type TextTag = 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'label' | 'code';

/** The existing fg colours. With no tone, text inherits its colour. */
export type TextTone = 'default' | 'muted' | 'error' | 'success';

type TextBaseProps = Omit<HTMLAttributes<HTMLElement>, 'className' | 'children' | 'slot'> & {
  /** The look. Default "body-md". Never inferred from tag. */
  variant?: TextVariant;
  /** Colour from the existing fg tokens. Never the only way meaning is shown (WCAG 1.4.1). */
  tone?: TextTone;
  /** Fills a React Aria slot, e.g. slot="description" in a field or dialog. */
  slot?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Props for Text. `tag` defaults to "p". A heading look needs an h tag (tag="h1"–"h6"), or screen readers
 * won't find it in the heading list (WCAG 1.3.1). tag="label" needs htmlFor, so the label is linked to its field.
 */
export type TextProps = TextBaseProps & (
  | { tag: 'label'; htmlFor: string }
  | { tag?: Exclude<TextTag, 'label'>; htmlFor?: never }
);

const HEADING_LEVEL = { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 } as const;

/**
 * Text: headings, body copy, labels and small print. `variant` sets the look; `tag` sets the element.
 * With neither it's body copy in a <p>. No margins: spacing comes from the layout.
 *
 *   <Text>We'll email you when it ships.</Text>
 *   <Text variant="heading-sm" tag="h2">Delivery details</Text>
 *   <Text variant="label-md" tag="label" htmlFor="qty">Quantity</Text>
 */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(props, ref) {
  const { variant = 'body-md', tag = 'p', tone, className, ...rest } = props;
  const classes = ['oz-text', `oz-text-${variant}`, tone && `oz-text-tone-${tone}`, className].filter(Boolean).join(' ');
  if (tag in HEADING_LEVEL) {
    // React Aria Heading: inside a Dialog it becomes the dialog's title.
    return <AriaHeading ref={ref as never} level={HEADING_LEVEL[tag as keyof typeof HEADING_LEVEL]} className={classes} {...rest} />;
  }
  // React Aria Text: slot="description" links it as a description.
  return <AriaText ref={ref} elementType={tag} className={classes} {...(rest as HTMLAttributes<HTMLElement>)} />;
});
