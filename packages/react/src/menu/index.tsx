import type { ReactNode } from 'react';
import {
  Header,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Popover,
  Separator,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuTriggerProps as AriaMenuTriggerProps,
  type PopoverProps,
} from 'react-aria-components';
import { Icon, type IconData } from '../icon/index.js';

export type MenuTriggerProps = AriaMenuTriggerProps;

/**
 * Wraps a `Button` and its `Menu`. Press, Enter, Space or Arrow Down opens it and focuses the first item;
 * Escape, Tab or a click outside closes it and returns focus to the button.
 * An icon-only trigger needs `aria-label` (and a Tooltip with the same words).
 */
export function MenuTrigger(props: MenuTriggerProps) {
  return <AriaMenuTrigger {...props} />;
}

type NoSelection = 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange' | 'disallowEmptySelection' | 'shouldFocusWrap';

export type MenuProps<T extends object = object> = Omit<AriaMenuProps<T>, 'className' | 'style' | NoSelection> & {
  /** Where the menu opens. Default `bottom start`; it flips to stay on screen. */
  placement?: PopoverProps['placement'];
  className?: string;
};

/**
 * A list of actions in a popover: `role="menu"`. Actions only, no selection and no submenus.
 * `onAction` gets the item's `id`. Styling from `.oz-menu` in `@ozzyos/css`; the popover matches Select's list.
 */
export function Menu<T extends object = object>({ className, placement = 'bottom start', ...props }: MenuProps<T>) {
  return (
    <Popover className="oz-menu__popover" placement={placement} offset={4} containerPadding={8}>
      <AriaMenu<T> {...props} className={className ? `oz-menu ${className}` : 'oz-menu'} />
    </Popover>
  );
}

export type MenuItemProps = Omit<AriaMenuItemProps, 'children' | 'className' | 'style' | 'isDisabled' | 'textValue'> & {
  /** The label: plain text, a verb first ("Duplicate", "Open in new tab"). */
  children: string;
  /** A second line under the label. Screen readers read it as part of the item's name, after the label. */
  description?: string;
  /** A 16px decorative icon before the label. Give every item in a group an icon, or none. */
  icon?: IconData;
  /** `destructive` colours the item red. Still confirm anything that can't be undone in an AlertDialog. */
  tone?: 'default' | 'destructive';
  /** `disabled` keeps the item in place but skips it. Prefer leaving out an action people can never use. */
  controlState?: 'enabled' | 'disabled';
  className?: string;
};

/** One action: `role="menuitem"`. With `href` it's a link. Pressing it runs `onAction` and closes the menu. */
export function MenuItem({ children, description, icon, tone = 'default', controlState = 'enabled', className, ...props }: MenuItemProps) {
  return (
    <AriaMenuItem
      {...props}
      textValue={children}
      isDisabled={controlState === 'disabled'}
      data-tone={tone === 'destructive' ? 'destructive' : undefined}
      className={['oz-option', 'oz-menu__item', className].filter(Boolean).join(' ')}
    >
      {icon && <Icon icon={icon} size="sm" />}
      {description ? (
        // Name = label + description, so the name holds all the visible text (WCAG 2.5.3) and starts with the label.
        <span className="oz-menu__item-text">
          <span>{children}</span>
          <span className="oz-menu__description">{description}</span>
        </span>
      ) : (
        children
      )}
    </AriaMenuItem>
  );
}

export type MenuSectionProps = {
  /** A short heading for the group. Without one, pass `aria-label`. */
  title?: string;
  'aria-label'?: string;
  children: ReactNode;
};

/** A labelled group of items. */
export function MenuSection({ title, children, ...rest }: MenuSectionProps) {
  return (
    <AriaMenuSection {...rest} className="oz-menu__section">
      {title && <Header className="oz-menu__section-heading">{title}</Header>}
      {children}
    </AriaMenuSection>
  );
}

/** A line between groups of items: `role="separator"`. */
export function MenuSeparator() {
  return <Separator className="oz-menu__separator" />;
}
