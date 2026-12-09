import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox, CheckboxGroup } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const describedBy = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

const Contact = (props: Partial<React.ComponentProps<typeof CheckboxGroup>>) => (
  <CheckboxGroup label="Contact preferences" description="Choose how we can reach you." isRequired {...props}>
    <Checkbox value="email">Email</Checkbox>
    <Checkbox value="phone">Phone</Checkbox>
  </CheckboxGroup>
);

describe('CheckboxGroup', () => {
  it('is a labelled group: legend and description above the options', () => {
    render(<Contact />);
    const group = screen.getByRole('group', { name: 'Contact preferences' });
    expect([...group.children].map((c) => c.className)).toEqual(['oz-field__label', 'oz-field__description', 'oz-choice-group__options']);
    expect(describedBy(group)).toEqual(['Choose how we can reach you.']);
    expect(group.getAttribute('data-control-state')).toBe('enabled');
    expect(group.getAttribute('data-orientation')).toBe('vertical');
  });

  it('marks groups that are not required as optional', () => {
    render(<Contact isRequired={false} />);
    expect(screen.getByRole('group', { name: 'Contact preferences (optional)' })).toBeTruthy();
  });

  it('selects with click and Space, and reports the values', async () => {
    const onChange = vi.fn();
    render(<Contact onChange={onChange} />);
    await userEvent.click(screen.getByText('Email'));
    expect(onChange).toHaveBeenLastCalledWith(['email']);
    await userEvent.tab(); // focus is on Email after the click
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(['email', 'phone']);
  });

  it('the group owns the error: message below the options, linked, every option invalid', () => {
    render(<Contact valueState="error" valueStateMessage="Choose at least one way to contact you" />);
    const group = screen.getByRole('group');
    expect(group.lastElementChild!.className).toBe('oz-field__message');
    expect(describedBy(group)).toContain('Choose at least one way to contact you');
    for (const box of screen.getAllByRole('checkbox')) expect(box.closest('.oz-choice')!.hasAttribute('data-invalid')).toBe(true);
  });

  it('ignores value states unless the control state is enabled', () => {
    render(<Contact controlState="readOnly" valueState="error" valueStateMessage="Nope" />);
    expect(screen.getByRole('group').getAttribute('data-value-state')).toBe('neutral');
    expect(screen.queryByText('Nope')).toBeNull();
  });

  it('read only: focusable, not changeable', async () => {
    const onChange = vi.fn();
    render(<Contact controlState="readOnly" defaultValue={['email']} onChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole('checkbox', { name: 'Email' })).toBe(document.activeElement);
    await userEvent.keyboard(' ');
    await userEvent.click(screen.getByText('Phone'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disabled: not focusable', async () => {
    render(<Contact controlState="disabled" />);
    for (const box of screen.getAllByRole('checkbox')) expect((box as HTMLInputElement).disabled).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it('display only: the selected labels as text, no controls', () => {
    render(<Contact controlState="displayOnly" value={['phone']} />);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Phone']);
  });

  it('links an option description to its checkbox', () => {
    render(
      <CheckboxGroup label="Updates" isRequired>
        <Checkbox value="news" description="Once a month.">Newsletter</Checkbox>
      </CheckboxGroup>,
    );
    expect(describedBy(screen.getByRole('checkbox', { name: 'Newsletter' }))).toEqual(['Once a month.']);
  });
});

describe('Checkbox (standalone)', () => {
  it('takes its own error message below it', () => {
    render(
      <Checkbox valueState="error" valueStateMessage="Accept the terms to continue" isRequired>
        I accept the terms
      </Checkbox>,
    );
    const box = screen.getByRole('checkbox', { name: 'I accept the terms' });
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(box)).toEqual(['Accept the terms to continue']);
  });

  it('indeterminate is exposed as mixed', () => {
    render(<Checkbox isIndeterminate>All channels</Checkbox>);
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box.closest('.oz-choice')!.hasAttribute('data-indeterminate')).toBe(true);
  });

  it('has no axe violations in any state', async () => {
    const { container } = render(
      <form>
        <Contact />
        <Contact isRequired={false} />
        <Contact controlState="disabled" />
        <Contact controlState="readOnly" defaultValue={['email']} />
        <Contact controlState="displayOnly" value={['email']} />
        <Contact valueState="error" valueStateMessage="Fix this" />
        <Contact orientation="horizontal" />
        <Checkbox valueState="error" valueStateMessage="Accept the terms">I accept the terms</Checkbox>
        <Checkbox isIndeterminate>All channels</Checkbox>
      </form>,
    );
    await expectNoAxeViolations(container);
  });
});
