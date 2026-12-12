import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogTriggerProps,
  type ModalOverlayProps,
} from 'react-aria-components';
import { Button } from '../button/index.js';
import { FormActions } from '../form/index.js';
import { useOzMessages } from '../provider/index.js';

export { DialogTrigger };
export type { DialogTriggerProps };

type Close = { close: () => void };
/** Content, or a function of `close` (for buttons that close the dialog). */
export type DialogContent = ReactNode | ((opts: Close) => ReactNode);

type OverlayProps = Pick<ModalOverlayProps, 'isOpen' | 'defaultOpen' | 'onOpenChange'>;

export interface DialogProps extends OverlayProps {
  /** Required. Names the dialog. */
  title: ReactNode;
  /** Optional, below the title; linked with `aria-describedby`. */
  description?: ReactNode;
  /** The body. It scrolls; the header and footer stay put. */
  children?: DialogContent;
  /** The footer buttons, primary first. `<Button slot="close">` closes the dialog. */
  actions?: DialogContent;
  /** `dialog` (centred; a bottom sheet on phones) or `drawer` (a full-height sheet from the inline-end edge). */
  variant?: 'dialog' | 'drawer';
  /** Dialog width: sm 25rem, md 35rem (default), lg 50rem. A drawer is 30rem. */
  size?: 'sm' | 'md' | 'lg';
  /** Clicking the backdrop closes it. Default true; turn off when losing input would hurt. Escape and the close button still work. */
  isDismissable?: boolean;
  /** Accessible name of the close button. Default: the `close` word from OzProvider ("Close" in English). */
  closeLabel?: string;
  className?: string;
}

export interface AlertDialogProps extends OverlayProps {
  /** Required. Ask the question: "Delete “dowlsoft.com relaunch”?" */
  title: ReactNode;
  /** What happens, and that it can't be undone. */
  description?: ReactNode;
  /** Anything more, below the description. */
  children?: ReactNode;
  /** Names the action: "Delete project", not "OK". */
  confirmLabel: string;
  /** Default: the `cancel` word from OzProvider ("Cancel" in English). Focus starts here. */
  cancelLabel?: string;
  onConfirm: () => void;
  className?: string;
}

const render = (content: DialogContent, opts: Close) => (typeof content === 'function' ? content(opts) : content);

/** Fields that take first focus: the first one in the body that a person can type in or choose from. */
const FIELD = 'input, textarea, select, button[aria-haspopup="listbox"]';
const firstField = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(FIELD)].find(
    (el) => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"], [hidden], [inert]') && !(el as HTMLInputElement).disabled && (el as HTMLInputElement).type !== 'hidden',
  );

function Body({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Runs before React Aria's own effect, which focuses the dialog only if focus isn't already inside.
  useEffect(() => {
    const field = ref.current && firstField(ref.current);
    if (field) field.focus();
  }, []);
  // A body that scrolls must be reachable by keyboard, so it joins the tab order only while it overflows.
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must be focusable so keyboard users can scroll it (WCAG 2.1.1).
    <div className="oz-dialog__body" ref={ref} tabIndex={scrolls ? 0 : undefined}>
      {children}
    </div>
  );
}

function Panel({
  role,
  title,
  description,
  children,
  actions,
  close,
  closeLabel,
}: {
  role: 'dialog' | 'alertdialog';
  title: ReactNode;
  description?: ReactNode;
  children?: DialogContent;
  actions?: DialogContent;
  close: boolean;
  closeLabel: string;
}) {
  const descriptionId = useId();
  return (
    <AriaDialog role={role} className="oz-dialog" aria-describedby={description ? descriptionId : undefined}>
      {({ close: doClose }) => (
        <>
          <div className="oz-dialog__header">
            <div className="oz-dialog__heading">
              <Heading slot="title" level={2} className="oz-dialog__title">
                {title}
              </Heading>
              {description && (
                <p className="oz-dialog__description" id={descriptionId}>
                  {description}
                </p>
              )}
            </div>
            {close && (
              <AriaButton slot="close" className="oz-dialog__close" aria-label={closeLabel}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M2 2 14 14M14 2 2 14" />
                </svg>
              </AriaButton>
            )}
          </div>
          {children != null && <Body>{render(children, { close: doClose })}</Body>}
          {actions != null && <FormActions>{render(actions, { close: doClose })}</FormActions>}
        </>
      )}
    </AriaDialog>
  );
}

/**
 * A task or a message on top of the page, which waits until it's done. Always modal.
 * Put it inside `<DialogTrigger>` after the button that opens it, or control it with `isOpen`/`onOpenChange`.
 * Focus moves to the first field (or the dialog), stays inside, and returns to the trigger on close.
 */
export function Dialog({ title, description, children, actions, variant = 'dialog', size = 'md', isDismissable = true, closeLabel: ownCloseLabel, className, ...overlay }: DialogProps) {
  const messages = useOzMessages();
  const closeLabel = ownCloseLabel || messages.close;
  return (
    <ModalOverlay {...overlay} isDismissable={isDismissable} className={['oz-dialog-overlay', className].filter(Boolean).join(' ')} data-variant={variant}>
      <Modal className="oz-dialog-modal" data-variant={variant} data-size={variant === 'dialog' ? size : undefined}>
        <Panel role="dialog" title={title} description={description} actions={actions} close closeLabel={closeLabel}>
          {children}
        </Panel>
      </Modal>
    </ModalOverlay>
  );
}

/**
 * Confirms something that can't be undone. No close button; the backdrop doesn't close it;
 * Escape cancels; focus starts on Cancel. The confirm button names the action.
 */
export function AlertDialog({ title, description, children, confirmLabel, cancelLabel: ownCancelLabel, onConfirm, className, ...overlay }: AlertDialogProps) {
  const messages = useOzMessages();
  const cancelLabel = ownCancelLabel ?? messages.cancel;
  return (
    <ModalOverlay {...overlay} isDismissable={false} className={['oz-dialog-overlay', className].filter(Boolean).join(' ')} data-variant="dialog" data-role="alertdialog">
      <Modal className="oz-dialog-modal" data-variant="dialog" data-size="sm">
        <Panel
          role="alertdialog"
          title={title}
          description={description}
          close={false}
          closeLabel=""
          actions={({ close }) => (
            <>
              <Button
                onPress={() => {
                  onConfirm();
                  close();
                }}
              >
                {confirmLabel}
              </Button>
              {/* Approved decision: focus starts on the safe choice. */}
              {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
              <Button variant="secondary" slot="close" autoFocus>
                {cancelLabel}
              </Button>
            </>
          )}
        >
          {children}
        </Panel>
      </Modal>
    </ModalOverlay>
  );
}
