import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Button, Icon, IconCopy, IconMoreHorizontal, IconPlus, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger,
} from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

function Actions({ onAction = () => {} }: { onAction?: (key: string) => void }) {
  return (
    <MenuTrigger>
      <Button variant="ghost" aria-label="More actions"><Icon icon={IconMoreHorizontal} /></Button>
      <Menu onAction={(k) => onAction(String(k))}>
        <MenuItem id="edit" icon={IconCopy}>Edit</MenuItem>
        <MenuItem id="duplicate" icon={IconPlus}>Duplicate</MenuItem>
        <MenuItem id="move" icon={IconPlus} controlState="disabled">Move to…</MenuItem>
        <MenuSeparator />
        <MenuItem id="delete" icon={IconCopy} tone="destructive">Delete</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

describe('Menu', () => {
  it('opens from the button and lists its items', async () => {
    const user = userEvent.setup();
    render(<Actions />);
    const trigger = screen.getByRole('button', { name: 'More actions' });
    expect(trigger.getAttribute('aria-haspopup')).toBe('true');
    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const menu = screen.getByRole('menu');
    expect(menu.className).toBe('oz-menu');
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((i) => i.textContent)).toEqual(['Edit', 'Duplicate', 'Move to…', 'Delete']);
    expect(items[0]!.className).toBe('oz-option oz-menu__item');
    expect(items[0]!.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(items[2]!.getAttribute('aria-disabled')).toBe('true');
    expect(items[3]!.getAttribute('data-tone')).toBe('destructive');
    expect(within(menu).getByRole('separator')).toBeTruthy();
  });

  it('runs an action by keyboard, closes and returns focus to the button', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Actions onAction={onAction} />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.activeElement!.textContent).toBe('Edit');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement!.textContent).toBe('Duplicate');
    // The disabled item is skipped.
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement!.textContent).toBe('Delete');
    await user.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledWith('delete');
    expect(screen.queryByRole('menu')).toBeNull();
    // React Aria restores focus after the popover unmounts, a frame later.
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'More actions' })));
  });

  // Focus return after a click-open is checked in the browser (the Default story).
  it('closes on Escape and returns focus', async () => {
    const user = userEvent.setup();
    render(<Actions />);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menu')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    // React Aria restores focus after the popover unmounts, a frame later.
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'More actions' })));
  });

  it('supports sections, descriptions and links', async () => {
    const user = userEvent.setup();
    render(
      <MenuTrigger>
        <Button>File</Button>
        <Menu>
          <MenuSection title="Share">
            <MenuItem id="share" description="Anyone with the link can view">Share</MenuItem>
            <MenuItem id="open" href="https://example.com/doc">Open in new tab</MenuItem>
          </MenuSection>
        </Menu>
      </MenuTrigger>,
    );
    await user.click(screen.getByRole('button', { name: 'File' }));
    const group = screen.getByRole('group', { name: 'Share' });
    // The description is part of the name, after the label.
    expect(within(group).getByRole('menuitem', { name: 'Share Anyone with the link can view' })).toBeTruthy();
    const link = within(group).getByRole('menuitem', { name: 'Open in new tab' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('https://example.com/doc');
  });

  it('has no axe violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<Actions />);
    await user.click(screen.getByRole('button', { name: 'More actions' }));
    await expectNoAxeViolations(container);
    await expectNoAxeViolations(screen.getByRole('menu'));
  });
});
