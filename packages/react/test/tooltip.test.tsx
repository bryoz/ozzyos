import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Icon, IconCopy, Tooltip, TooltipTrigger, type TooltipTriggerProps } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

function Copy(props: Partial<TooltipTriggerProps>) {
  return (
    <>
      <TooltipTrigger {...props}>
        <Button variant="ghost" aria-label="Copy link"><Icon icon={IconCopy} /></Button>
        <Tooltip>Copy link</Tooltip>
      </TooltipTrigger>
      <Button>Next</Button>
    </>
  );
}

describe('Tooltip', () => {
  // First: React Aria opens later tooltips at once for a short while after one has shown.
  it('opens on hover only after the delay', async () => {
    const user = userEvent.setup();
    render(<Copy />);
    // React Aria only opens on hover once the pointer is the last input used.
    await user.hover(document.body);
    await user.hover(screen.getByRole('button', { name: 'Copy link' }));
    await act(() => new Promise((r) => setTimeout(r, 400)));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(await screen.findByRole('tooltip', {}, { timeout: 1000 })).toBeTruthy();
    await user.unhover(screen.getByRole('button', { name: 'Copy link' }));
  });

  it('is hidden until the trigger is focused by keyboard, then shows at once', async () => {
    const user = userEvent.setup();
    render(<Copy />);
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.tab();
    const tip = screen.getByRole('tooltip');
    expect(tip.textContent).toBe('Copy link');
    expect(tip.className).toBe('oz-tooltip');
    expect(tip.getAttribute('data-placement')).toBe('top');
    const trigger = screen.getByRole('button', { name: 'Copy link' });
    expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
  });

  it('closes on Escape and when focus moves on', async () => {
    const user = userEvent.setup();
    render(<Copy />);
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.tab({ shift: true });
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await user.tab();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('does not open when isDisabled', async () => {
    const user = userEvent.setup();
    render(<Copy isDisabled />);
    await user.tab();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('adds a className and has no axe violations when open', async () => {
    const { container } = render(
      <TooltipTrigger defaultOpen>
        <Button aria-label="Copy link"><Icon icon={IconCopy} /></Button>
        <Tooltip className="x" placement="bottom">Copy link</Tooltip>
      </TooltipTrigger>,
    );
    const tip = screen.getByRole('tooltip');
    expect(tip.className).toBe('oz-tooltip x');
    await expectNoAxeViolations(container);
    await expectNoAxeViolations(tip);
  });
});
