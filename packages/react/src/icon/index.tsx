import { createElement, forwardRef } from 'react';
import type { IconData } from './types.js';

export type { IconData } from './types.js';
export * from './icons.generated.js';

export type IconSize = 'sm' | 'md' | 'lg';
export type IconAnimation = 'spin' | 'draw' | 'rotate' | 'pulse';

export type IconProps = {
  /** The drawing: one of the `Icon*` exports, such as `IconCheck`. */
  icon: IconData;
  /** 16, 20 (default) or 24px. Matches the Figma `size` property. */
  size?: IconSize;
  /**
   * Only for an icon that stands alone and means something by itself. Gives it `role="img"` and this name.
   * Leave it out beside visible text: the icon is then hidden from assistive technology.
   */
  label?: string;
  /**
   * Movement, chosen by the app or component: `spin` (loaders), `draw` (strokes draw on once),
   * `rotate` (turned 180°, animated both ways; for open and closed) or `pulse`.
   * Under reduced motion they are still, except `spin`, which pulses slowly.
   */
  animation?: IconAnimation;
  className?: string;
};

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ');

/**
 * A small stroke drawing that supports a label: a status, a direction, an action.
 * It takes the colour of the text around it (currentColor): there's no colour prop.
 * Decorative by default; pass `label` only when it stands alone. An icon-only control is a
 * Button with `aria-label`, never an Icon on its own. Styling from `.oz-icon`.
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ icon, size = 'md', label, animation, className }, ref) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 24 24"
      className={cx('oz-icon', size !== 'md' && `oz-icon--${size}`, animation && `oz-icon--${animation}`, className)}
      data-icon={icon.name}
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {icon.elements.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
});
