import { forwardRef, useEffect, useRef, type ReactNode, type Ref } from 'react';
import {
  Tabs as AriaTabs,
  TabList as AriaTabList,
  Tab as AriaTab,
  TabPanel as AriaTabPanel,
  type TabsProps as AriaTabsProps,
  type TabListProps as AriaTabListProps,
  type TabProps as AriaTabProps,
  type TabPanelProps as AriaTabPanelProps,
} from 'react-aria-components';

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ');

export type TabsProps = Omit<AriaTabsProps, 'className' | 'style' | 'orientation' | 'isDisabled'> & {
  /** A TabList, then one TabPanel per tab. */
  children: ReactNode;
  className?: string;
};

/**
 * Views of one thing on one page, one view at a time: an order's Overview, Items and Delivery.
 * 2 to 6 tabs. Not for navigation between pages (use Link) or steps in a sequence.
 * The first tab is selected by default; use `defaultSelectedKey`, or `selectedKey` and
 * `onSelectionChange` to keep the selected tab in the URL. Arrow keys move and select;
 * `keyboardActivation="manual"` when a panel is slow to load. Horizontal only.
 * Behaviour from React Aria Tabs; styling from `.oz-tabs`.
 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs({ className, ...rest }, ref) {
  return <AriaTabs {...rest} ref={ref} orientation="horizontal" className={cx('oz-tabs', className)} />;
});

/** The list must be named: "Order details". */
type TabListName = { 'aria-label': string; 'aria-labelledby'?: string } | { 'aria-label'?: string; 'aria-labelledby': string };

export type TabListProps<T extends object = object> = Omit<AriaTabListProps<T>, 'className' | 'style' | 'aria-label' | 'aria-labelledby'> &
  TabListName & { className?: string };

function TabListInner<T extends object>({ className, ...rest }: TabListProps<T>, ref: Ref<HTMLDivElement>) {
  const own = useRef<HTMLDivElement | null>(null);
  const setRef = (el: HTMLDivElement | null) => {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  // Narrow screens: the list scrolls sideways, so keep the selected tab in view, also on first render.
  useEffect(() => {
    const list = own.current;
    if (!list) return;
    // Scroll only the list (never the page) so the selected tab is fully visible.
    const reveal = () => {
      const selected = list.querySelector<HTMLElement>('[data-selected]');
      if (!selected || list.scrollWidth <= list.clientWidth) return;
      const l = list.getBoundingClientRect();
      const t = selected.getBoundingClientRect();
      if (t.left < l.left) list.scrollLeft -= l.left - t.left;
      else if (t.right > l.right) list.scrollLeft += t.right - l.right;
    };
    reveal();
    // React Aria renders the tabs after the list mounts, and moves data-selected on every change.
    const observer = new MutationObserver(reveal);
    observer.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-selected'] });
    return () => observer.disconnect();
  }, []);
  return <AriaTabList {...(rest as AriaTabListProps<T>)} ref={setRef} className={cx('oz-tabs__list', className)} />;
}

/** The row of tabs. Needs `aria-label` or `aria-labelledby`. Scrolls sideways when the tabs don't fit; tabs never wrap. */
export const TabList = forwardRef(TabListInner) as <T extends object = object>(
  props: TabListProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReturnType<typeof TabListInner>;

export type TabProps = Omit<AriaTabProps, 'className' | 'style' | 'isDisabled' | 'children' | 'href'> & {
  /** Matches the TabPanel with the same `id`. */
  id: string;
  /** A short label in sentence case. Plain text: no icons or counts. */
  children: ReactNode;
  /** `disabled` keeps the tab visible, greyed out, and the arrow keys skip it. Prefer leaving the tab out. Default `enabled`. */
  controlState?: 'enabled' | 'disabled';
  className?: string;
};

/** One tab. Selected: a 2px indicator and the default text colour. */
export const Tab = forwardRef<HTMLDivElement, TabProps>(function Tab({ controlState = 'enabled', className, ...rest }, ref) {
  return (
    <AriaTab
      {...rest}
      ref={ref}
      isDisabled={controlState === 'disabled' || undefined}
      data-control-state={controlState}
      className={cx('oz-tabs__tab', className)}
    />
  );
});

export type TabPanelProps = Omit<AriaTabPanelProps, 'className' | 'style' | 'children'> & {
  /** Matches the Tab with the same `id`. */
  id: string;
  children: ReactNode;
  className?: string;
};

/**
 * The selected tab's content, named by its tab. No border, fill or padding: it sits below the list
 * and its content sets the layout. With nothing focusable inside, the panel itself takes focus.
 */
export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel({ className, ...rest }, ref) {
  return <AriaTabPanel {...rest} ref={ref} className={cx('oz-tabs__panel', className)} />;
});
