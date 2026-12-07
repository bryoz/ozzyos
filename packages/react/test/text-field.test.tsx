import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const describedBy = (el: HTMLElement) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

describe('TextField', () => {
  it('labels the input and puts the description before it', () => {
    render(<TextField label="Email address" description="For your receipt." isRequired />);
    const input = screen.getByRole('textbox', { name: 'Email address' });
    const field = input.closest('.oz-field')!;
    const parts = [...field.children].map((c) => c.className);
    expect(parts).toEqual(['oz-field__label', 'oz-field__description', 'oz-field__input']);
    expect(describedBy(input)).toEqual(['For your receipt.']);
    expect(field.getAttribute('data-control-state')).toBe('enabled');
    expect(field.getAttribute('data-value-state')).toBe('neutral');
  });

  it('marks fields that are not required as optional', () => {
    const { rerender } = render(<TextField label="Phone" />);
    expect(screen.getByRole('textbox', { name: 'Phone (optional)' })).toBeTruthy();
    rerender(<TextField label="Phone" isRequired />);
    const input = screen.getByRole('textbox', { name: 'Phone' });
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('shows the value state message below the input and links it', () => {
    render(
      <TextField
        label="Email address"
        description="For your receipt."
        valueState="error"
        valueStateMessage="Enter an email address in the correct format"
        isRequired
      />,
    );
    const input = screen.getByRole('textbox');
    const field = input.closest('.oz-field')!;
    expect(field.lastElementChild!.className).toBe('oz-field__message');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(input)).toEqual(['For your receipt.', 'Enter an email address in the correct format']);
    expect(field.getAttribute('data-value-state')).toBe('error');
  });

  it('marks success and information without making the field invalid', () => {
    render(<TextField label="Email" valueState="success" valueStateMessage="Verified." isRequired />);
    const input = screen.getByRole('textbox');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(describedBy(input)).toEqual(['Verified.']);
  });

  it('ignores value states unless the control state is enabled', () => {
    render(<TextField label="Email" controlState="readOnly" valueState="error" valueStateMessage="Nope" isRequired />);
    const input = screen.getByRole('textbox');
    expect(input.closest('.oz-field')!.getAttribute('data-value-state')).toBe('neutral');
    expect(screen.queryByText('Nope')).toBeNull();
  });

  it('read only: focusable and selectable, not editable', async () => {
    render(<TextField label="Email" controlState="readOnly" defaultValue="sam@dowlsoft.com" isRequired />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.closest('.oz-field')!.getAttribute('data-control-state')).toBe('read-only');
    await userEvent.tab();
    expect(input).toBe(document.activeElement);
    await userEvent.keyboard('x');
    expect(input.value).toBe('sam@dowlsoft.com');
  });

  it('disabled: not focusable or editable', async () => {
    render(<TextField label="Email" controlState="disabled" isRequired />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.disabled).toBe(true);
    await userEvent.tab();
    expect(input).not.toBe(document.activeElement);
  });

  it('display only: renders the value as text, with no input', () => {
    render(<TextField label="Customer ID" controlState="displayOnly" value="C-1042" isRequired />);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText('C-1042').className).toBe('oz-field__value');
  });

  it('types and reports changes', async () => {
    const onChange = vi.fn();
    render(<TextField label="Name" onChange={onChange} isRequired />);
    await userEvent.type(screen.getByRole('textbox'), 'Sam');
    expect(onChange).toHaveBeenLastCalledWith('Sam');
  });

  it('has no axe violations in any state', async () => {
    const { container } = render(
      <form>
        <TextField label="Enabled" description="Hint" isRequired />
        <TextField label="Optional" />
        <TextField label="Disabled" controlState="disabled" />
        <TextField label="Read only" controlState="readOnly" defaultValue="x" />
        <TextField label="Display only" controlState="displayOnly" value="x" />
        <TextField label="Error" valueState="error" valueStateMessage="Fix this" />
        <TextField label="Success" valueState="success" valueStateMessage="Done" />
        <TextField label="Information" valueState="information" valueStateMessage="Note" />
      </form>,
    );
    await expectNoAxeViolations(container);
  });
});
