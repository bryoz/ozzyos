import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Button', () => {
  it('renders a native button with an accessible name and the shared CSS classes', () => {
    render(<Button variant="secondary" size="lg">Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn.tagName).toBe('BUTTON');
    expect(btn).toHaveProperty('type', 'button');
    expect(btn.className).toBe('oz-button oz-button--secondary oz-button--lg');
  });

  it('activates with Enter and Space', async () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    await userEvent.tab();
    expect(screen.getByRole('button')).toBe(document.activeElement);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('marks focus-visible on keyboard focus only', async () => {
    render(<Button>Go</Button>);
    await userEvent.tab();
    expect(screen.getByRole('button').hasAttribute('data-focus-visible')).toBe(true);
  });

  it('does not activate or take focus when disabled', async () => {
    const onPress = vi.fn();
    render(<Button controlState="disabled" onPress={onPress}>Go</Button>);
    const btn = screen.getByRole('button');
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    await userEvent.tab();
    expect(btn).not.toBe(document.activeElement);
    await userEvent.click(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('exposes the control state as a data attribute', () => {
    render(<><Button>On</Button><Button controlState="disabled">Off</Button></>);
    expect(screen.getByRole('button', { name: 'On' }).getAttribute('data-control-state')).toBe('enabled');
    expect(screen.getByRole('button', { name: 'Off' }).getAttribute('data-control-state')).toBe('disabled');
  });

  it('still renders a link when href is set, and warns once in development (deprecated: use Link variant="button")', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<><Button href="/docs">Docs</Button><Button href="/help">Help</Button></>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.className).toBe('oz-button');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('removed in 0.16.0');
    warn.mockRestore();
  });

  it('supports icon-only buttons via aria-label', () => {
    render(<Button aria-label="Close"><svg aria-hidden="true" /></Button>);
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('has no axe violations in any state', async () => {
    const { container } = render(
      <div>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button controlState="disabled">Disabled</Button>
        <p>3 items. <Button variant="link">Show details</Button></p>
        <Button aria-label="Close"><svg aria-hidden="true" /></Button>
      </div>
    );
    await expectNoAxeViolations(container);
  });
});

// Type-level check: an accessible name is required.
// @ts-expect-error - icon-only button without aria-label must not compile
export const missingName = <Button />;
