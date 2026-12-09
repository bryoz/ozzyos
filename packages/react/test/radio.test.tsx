import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Radio, RadioGroup } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const Speed = (props: Partial<React.ComponentProps<typeof RadioGroup>>) => (
  <RadioGroup label="Delivery speed" isRequired {...props}>
    <Radio value="standard" description="3–5 working days.">Standard</Radio>
    <Radio value="express">Express</Radio>
  </RadioGroup>
);

describe('RadioGroup', () => {
  it('is a labelled radiogroup with options stacked by default', () => {
    render(<Speed />);
    const group = screen.getByRole('radiogroup', { name: 'Delivery speed' });
    expect(group.getAttribute('aria-orientation')).toBe('vertical');
    expect(group.getAttribute('data-orientation')).toBe('vertical');
    expect(screen.getAllByRole('radio').map((r) => (r as HTMLInputElement).checked)).toEqual([false, false]);
  });

  it('one tab stop; arrow keys move and select', async () => {
    const onChange = vi.fn();
    render(<Speed onChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Standard' })).toBe(document.activeElement);
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('express');
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it('the group owns the error', () => {
    render(<Speed valueState="error" valueStateMessage="Choose a delivery speed" />);
    const group = screen.getByRole('radiogroup');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.lastElementChild!.textContent).toBe('Choose a delivery speed');
  });

  it('read only: not changeable', async () => {
    const onChange = vi.fn();
    render(<Speed controlState="readOnly" defaultValue="standard" onChange={onChange} />);
    await userEvent.click(screen.getByText('Express'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('display only: the selected label as text', () => {
    render(<Speed controlState="displayOnly" value="express" />);
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getByText('Express').closest('.oz-field__value')).toBeTruthy();
    expect(screen.queryByText('Standard')).toBeNull();
  });

  it('has no axe violations in any state', async () => {
    const { container } = render(
      <form>
        <Speed />
        <Speed isRequired={false} />
        <Speed controlState="disabled" />
        <Speed controlState="readOnly" defaultValue="standard" />
        <Speed controlState="displayOnly" value="standard" />
        <Speed valueState="error" valueStateMessage="Choose one" />
        <Speed orientation="horizontal" />
      </form>,
    );
    await expectNoAxeViolations(container);
  });
});
