import { forwardRef, type ReactNode } from 'react';
import {
  Button,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel,
  Heading,
  type DisclosureGroupProps as AriaDisclosureGroupProps,
  type DisclosureProps as AriaDisclosureProps,
} from 'react-aria-components';
import { Icon, IconChevronDown } from '../icon/index.js';

export type DisclosureProps = Omit<AriaDisclosureProps, 'children' | 'className' | 'style' | 'isDisabled' | 'slot'> & {
  /** The trigger's label: plain text, a few words or a question. */
  title: string;
  /** The heading level that wraps the trigger, to fit the page outline. Default 3. Changes structure, not the look. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** `disabled` stops it opening or closing. Rare: prefer leaving the item out. */
  controlState?: 'enabled' | 'disabled';
  /** The panel: any content. Hidden when closed, but find-in-page still finds and opens it. */
  children: ReactNode;
  className?: string;
};

/**
 * A heading with a button that shows or hides the content under it. The button is inside the heading, so the
 * section stays in a screen reader's list of headings. Enter or Space toggles it; `aria-expanded` says which.
 * `defaultExpanded` or `isExpanded` + `onExpandedChange`. Styling from `.oz-disclosure` in `@ozzyos/css`.
 */
export const Disclosure = forwardRef<HTMLDivElement, DisclosureProps>(function Disclosure(
  { title, headingLevel = 3, controlState = 'enabled', children, className, ...props },
  ref,
) {
  return (
    <AriaDisclosure
      ref={ref}
      {...props}
      isDisabled={controlState === 'disabled'}
      className={className ? `oz-disclosure ${className}` : 'oz-disclosure'}
    >
      {({ isExpanded }) => (
        <>
          <Heading level={headingLevel} className="oz-disclosure__heading">
            <Button slot="trigger" className="oz-disclosure__trigger">
              <span className="oz-disclosure__title">{title}</span>
              <Icon icon={IconChevronDown} animation={isExpanded ? 'rotate' : undefined} className="oz-disclosure__chevron" />
            </Button>
          </Heading>
          <DisclosurePanel className="oz-disclosure__panel">{children}</DisclosurePanel>
        </>
      )}
    </AriaDisclosure>
  );
});

export type DisclosureGroupProps = Omit<AriaDisclosureGroupProps, 'className' | 'style' | 'allowsMultipleExpanded'> & {
  /** Several items open at once (default). `false` keeps one open at a time: use it rarely. */
  allowsMultipleExpanded?: boolean;
  className?: string;
};

/**
 * Several Disclosures in a row: an accordion. Several can be open at once unless `allowsMultipleExpanded={false}`.
 * Each child `Disclosure` needs an `id` for `expandedKeys` / `defaultExpandedKeys`.
 */
export const DisclosureGroup = forwardRef<HTMLDivElement, DisclosureGroupProps>(function DisclosureGroup(
  { allowsMultipleExpanded = true, className, ...props },
  ref,
) {
  return (
    <AriaDisclosureGroup
      ref={ref}
      {...props}
      allowsMultipleExpanded={allowsMultipleExpanded}
      className={className ? `oz-disclosure-group ${className}` : 'oz-disclosure-group'}
    />
  );
});
