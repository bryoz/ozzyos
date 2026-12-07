import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextArea } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const label = 'Delivery instructions';

describe('TextArea', () => {
  it('renders a labelled textarea with 3 rows by default', () => {
    render(<TextArea label={label} description="Anything the courier should know." isRequired />);
    const area = screen.getByRole('textbox', { name: label }) as HTMLTextAreaElement;
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.rows).toBe(3);
    expect(area.className).toBe('oz-field__input');
  });

  it('never shows fewer than 2 rows', () => {
    render(<TextArea label={label} rows={1} isRequired />);
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).rows).toBe(2);
  });

  it('keeps line breaks when typing', async () => {
    const onChange = vi.fn();
    render(<TextArea label={label} onChange={onChange} isRequired />);
    await userEvent.type(screen.getByRole('textbox'), 'Side gate{enter}Ring once');
    expect(onChange).toHaveBeenLastCalledWith('Side gate\nRing once');
  });

  it('shows the value state message below and links it', () => {
    render(<TextArea label={label} valueState="error" valueStateMessage="Enter delivery instructions" isRequired />);
    const area = screen.getByRole('textbox');
    expect(area.getAttribute('aria-invalid')).toBe('true');
    expect(area.closest('.oz-field')!.lastElementChild!.textContent).toBe('Enter delivery instructions');
  });

  it('read only and disabled set the matching control state', () => {
    const { rerender } = render(<TextArea label={label} controlState="readOnly" defaultValue="x" isRequired />);
    const area = () => screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(area().readOnly).toBe(true);
    expect(area().closest('.oz-field')!.getAttribute('data-control-state')).toBe('read-only');
    rerender(<TextArea label={label} controlState="disabled" defaultValue="x" isRequired />);
    expect(area().disabled).toBe(true);
  });

  it('display only: renders the value as text', () => {
    render(<TextArea label={label} controlState="displayOnly" value={'Side gate\nRing once'} isRequired />);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText(/Side gate/).className).toBe('oz-field__value');
  });

  it('forwards the ref to the textarea', () => {
    const ref = { current: null as HTMLTextAreaElement | null };
    render(<TextArea label={label} ref={ref} isRequired />);
    expect(ref.current?.tagName).toBe('TEXTAREA');
  });

  it('has no axe violations in any state', async () => {
    const { container } = render(
      <form>
        <TextArea label="Enabled" description="Hint" isRequired />
        <TextArea label="Optional" />
        <TextArea label="Disabled" controlState="disabled" />
        <TextArea label="Read only" controlState="readOnly" defaultValue="x" />
        <TextArea label="Display only" controlState="displayOnly" value="x" />
        <TextArea label="Error" valueState="error" valueStateMessage="Fix this" />
      </form>,
    );
    await expectNoAxeViolations(container);
  });
});
