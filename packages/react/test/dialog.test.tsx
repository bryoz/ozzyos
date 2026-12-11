import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { AlertDialog, Button, Dialog, DialogTrigger, Form, Select, SelectOption, TextField, type FormErrors } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const describedBy = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

function Rename({ isDismissable, variant }: { isDismissable?: boolean; variant?: 'dialog' | 'drawer' }) {
  return (
    <>
      <p>Page behind</p>
      <DialogTrigger>
        <Button>Rename</Button>
        <Dialog
          title="Rename project"
          description="The new name shows everywhere straight away."
          isDismissable={isDismissable}
          variant={variant}
          actions={
            <>
              <Button slot="close">Save</Button>
              <Button variant="secondary" slot="close">
                Cancel
              </Button>
            </>
          }
        >
          <TextField label="Project name" name="name" isRequired defaultValue="dowlsoft.com relaunch" />
          <Select label="Owner" name="owner" isRequired defaultValue="sam" presentation="custom">
            <SelectOption id="sam">Sam</SelectOption>
            <SelectOption id="alex">Alex</SelectOption>
            <SelectOption id="jo">Jo</SelectOption>
            <SelectOption id="ru">Ru</SelectOption>
            <SelectOption id="kim">Kim</SelectOption>
          </Select>
        </Dialog>
      </DialogTrigger>
    </>
  );
}

const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Rename' }));
  return screen.findByRole('dialog');
};

describe('Dialog', () => {
  it('is named by its title and described by its description, kept out of the name', async () => {
    render(<Rename />);
    const dialog = await open();
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy();
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Rename project');
    expect(within(dialog).getByRole('heading', { level: 2, name: 'Rename project' })).toBeTruthy();
    expect(describedBy(dialog)).toEqual(['The new name shows everywhere straight away.']);
    expect(dialog.closest('.oz-dialog-overlay')!.getAttribute('data-variant')).toBe('dialog');
    expect(dialog.closest('.oz-dialog-modal')!.getAttribute('data-size')).toBe('md');
  });

  it('focus moves to the first field, the page behind is hidden, and focus returns to the trigger', async () => {
    render(<Rename />);
    const dialog = await open();
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('textbox', { name: 'Project name' })));
    expect(screen.getByText('Page behind').closest('[aria-hidden="true"], [inert]')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename' })));
  });

  it('keeps focus inside: Tab from the last control wraps to the first', async () => {
    render(<Rename />);
    const dialog = await open();
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 8; i++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it('closes with the close button (named "Close") and with a slot="close" button', async () => {
    render(<Rename />);
    let dialog = await open();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    dialog = await open();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('clicking the backdrop closes it, unless isDismissable is false', async () => {
    const { unmount } = render(<Rename />);
    let dialog = await open();
    await userEvent.click(dialog.closest('.oz-dialog-overlay')!);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    unmount();
    render(<Rename isDismissable={false} />);
    dialog = await open();
    await userEvent.click(dialog.closest('.oz-dialog-overlay')!);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('with no fields, focus goes to the dialog itself, so the title is read', async () => {
    render(
      <DialogTrigger>
        <Button>About</Button>
        <Dialog title="About this report" actions={<Button slot="close">Done</Button>}>
          <p>Figures are from dowlsoft.com, updated hourly.</p>
        </Dialog>
      </DialogTrigger>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'About' }));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(document.activeElement).toBe(dialog));
  });

  it('drawer variant; controlled with isOpen', async () => {
    function Controlled() {
      const [isOpen, setOpen] = useState(true);
      return (
        <Dialog variant="drawer" title="Order #4821" isOpen={isOpen} onOpenChange={setOpen} actions={<Button slot="close">Close drawer</Button>}>
          <p>Placed today.</p>
        </Dialog>
      );
    }
    render(<Controlled />);
    const dialog = await screen.findByRole('dialog', { name: 'Order #4821' });
    expect(dialog.closest('.oz-dialog-modal')!.getAttribute('data-variant')).toBe('drawer');
    expect(dialog.closest('.oz-dialog-modal')!.getAttribute('data-size')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('holds a Form: errors and focus work as on a page', async () => {
    function EditInDialog() {
      const [errors, setErrors] = useState<FormErrors>({});
      return (
        <DialogTrigger>
          <Button>Edit</Button>
          <Dialog title="Edit contact">
            <Form
              aria-label="Edit contact"
              errors={errors}
              onSubmit={(e) => {
                e.preventDefault();
                setErrors({ phone: 'Enter a phone number, like 07700 900123' });
              }}
            >
              <TextField label="Email address" name="email" isRequired defaultValue="sam@dowlsoft.com" />
              <TextField label="Phone" name="phone" />
              <Button type="submit">Save</Button>
            </Form>
          </Dialog>
        </DialogTrigger>
      );
    }
    render(<EditInDialog />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('textbox', { name: /Phone/ })));
    expect(screen.getByText('Enter a phone number, like 07700 900123')).toBeTruthy();
  });

  it('has no axe violations when open', async () => {
    render(<Rename />);
    const dialog = await open();
    await expectNoAxeViolations(dialog.closest('.oz-dialog-overlay') as HTMLElement);
  });
});

describe('AlertDialog', () => {
  function Delete({ onConfirm }: { onConfirm: () => void }) {
    return (
      <DialogTrigger>
        <Button>Delete</Button>
        <AlertDialog title="Delete “dowlsoft.com relaunch”?" description="Its 14 tasks and files go too. You can’t undo this." confirmLabel="Delete project" onConfirm={onConfirm} />
      </DialogTrigger>
    );
  }

  it('is an alertdialog with no close button; focus starts on Cancel', async () => {
    render(<Delete onConfirm={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete “dowlsoft.com relaunch”?' });
    expect(within(dialog).queryByRole('button', { name: 'Close' })).toBeNull();
    expect(describedBy(dialog)).toEqual(['Its 14 tasks and files go too. You can’t undo this.']);
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Cancel' })));
    const buttons = within(dialog).getAllByRole('button').map((b) => b.textContent);
    expect(buttons).toEqual(['Delete project', 'Cancel']);
  });

  it('the backdrop does not close it; Escape cancels without confirming', async () => {
    const onConfirm = vi.fn();
    render(<Delete onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog');
    await userEvent.click(dialog.closest('.oz-dialog-overlay')!);
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    // jsdom drops focus to <body> on a backdrop click (a browser's focus scope keeps it inside), so focus Cancel again.
    within(dialog).getByRole('button', { name: 'Cancel' }).focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirming calls onConfirm and closes', async () => {
    const onConfirm = vi.fn();
    render(<Delete onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete project' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('has no axe violations', async () => {
    render(<Delete onConfirm={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog');
    await expectNoAxeViolations(dialog.closest('.oz-dialog-overlay') as HTMLElement);
  });
});
