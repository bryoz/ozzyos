import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Switch', () => {
  it('is a switch named by its label, off by default', () => {
    render(<Switch>Email notifications</Switch>);
    const input = screen.getByRole('switch', { name: 'Email notifications' }) as HTMLInputElement;
    expect(input.checked).toBe(false);
    expect(input.closest('.oz-switch')?.getAttribute('data-control-state')).toBe('enabled');
  });

  it('toggles with click and Space, and reports the value', async () => {
    const onChange = vi.fn();
    render(<Switch onChange={onChange}>Email notifications</Switch>);
    await userEvent.click(screen.getByText('Email notifications'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('reads the description after the name, not as part of it', () => {
    render(<Switch description="Weekly, at most.">Email notifications</Switch>);
    const input = screen.getByRole('switch', { name: 'Email notifications' });
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(['Weekly, at most.']);
  });

  it('does not change when read only', async () => {
    const onChange = vi.fn();
    render(<Switch controlState="readOnly" defaultSelected onChange={onChange}>Email notifications</Switch>);
    const input = screen.getByRole('switch') as HTMLInputElement;
    await userEvent.click(screen.getByText('Email notifications'));
    expect(onChange).not.toHaveBeenCalled();
    expect(input.checked).toBe(true);
    expect(input.closest('.oz-switch')?.hasAttribute('data-readonly')).toBe(true);
  });

  it('is disabled', () => {
    render(<Switch controlState="disabled">Email notifications</Switch>);
    expect((screen.getByRole('switch') as HTMLInputElement).disabled).toBe(true);
  });

  it('shows the setting as text when display only', () => {
    const { rerender } = render(<Switch controlState="displayOnly" isSelected>Email notifications</Switch>);
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.getByText('On')).toBeTruthy();
    rerender(<Switch controlState="displayOnly">Email notifications</Switch>);
    expect(screen.getByText('Off')).toBeTruthy();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Switch description="Weekly, at most.">Email notifications</Switch>
        <Switch defaultSelected controlState="readOnly">Two-step sign in</Switch>
        <Switch controlState="disabled">Beta features</Switch>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
