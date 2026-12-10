import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select, SelectOption, SelectSection, type SelectProps } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const describedBy = (el: HTMLElement) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

function Speed(props: Partial<SelectProps>) {
  return (
    <Select label="Delivery speed" isRequired {...props}>
      <SelectOption id="economy">Economy</SelectOption>
      <SelectOption id="standard">Standard</SelectOption>
      <SelectOption id="express">Express</SelectOption>
      <SelectOption id="next-day">Next day</SelectOption>
      <SelectOption id="collect">Collect in store</SelectOption>
    </Select>
  );
}

/** Pretends the main input is touch (or not) for the `auto` presentation. */
function mockTouch(touch: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: touch,
    media: '(hover: none) and (pointer: coarse)',
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  window.matchMedia = vi.fn(() => query) as unknown as typeof window.matchMedia;
  return {
    set(next: boolean) {
      query.matches = next;
      listeners.forEach((fn) => fn());
    },
  };
}

afterEach(() => {
  // jsdom has no matchMedia; put it back the way it was.
  delete (window as { matchMedia?: unknown }).matchMedia;
});

describe('Select (our list)', () => {
  it('is a field: label, description above, chevron button, linked description', () => {
    render(<Speed description="We’ll email you the date." />);
    const trigger = screen.getByRole('button', { name: /Delivery speed/ });
    const field = trigger.closest('.oz-select')!;
    expect(field.getAttribute('data-presentation')).toBe('custom');
    expect(field.getAttribute('data-control-state')).toBe('enabled');
    expect(field.getAttribute('data-value-state')).toBe('neutral');
    expect(trigger.classList.contains('oz-field__input')).toBe(true);
    expect(describedBy(trigger)).toContain('We’ll email you the date.');
  });

  it('marks a Select that is not required as optional', () => {
    render(<Speed isRequired={false} />);
    expect(screen.getByText('(optional)')).toBeTruthy();
  });

  it('opens with the mouse, shows a check on the selected option and reports the value', async () => {
    const onChange = vi.fn();
    render(<Speed defaultValue="standard" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /Delivery speed/ }));
    const list = screen.getByRole('listbox');
    const selected = within(list).getByRole('option', { name: 'Standard' });
    expect(selected.getAttribute('aria-selected')).toBe('true');
    expect(selected.querySelector('.oz-option__check')).toBeTruthy();
    expect(within(list).getByRole('option', { name: 'Express' }).querySelector('.oz-option__check')).toBeNull();
    await userEvent.click(within(list).getByRole('option', { name: 'Express' }));
    expect(onChange).toHaveBeenLastCalledWith('express');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('button', { name: /Delivery speed/ }).textContent).toContain('Express');
  });

  it('opens with the keyboard and chooses with arrows and Enter', async () => {
    const onChange = vi.fn();
    render(<Speed placeholder="Choose…" onChange={onChange} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Delivery speed/ }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeTruthy();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('standard');
  });

  it('finds an option by typing, on the closed field', async () => {
    const onChange = vi.fn();
    render(<Speed placeholder="Choose…" onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('ne');
    expect(onChange).toHaveBeenLastCalledWith('next-day');
  });

  it('closes on Escape and returns focus to the field', async () => {
    const onChange = vi.fn();
    render(<Speed defaultValue="standard" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /Delivery speed/ });
    await userEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    // React Aria restores focus after the list has gone.
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows the placeholder only while nothing is chosen', () => {
    render(<Speed placeholder="Choose…" />);
    const value = document.querySelector('.oz-select__value')!;
    expect(value.textContent).toBe('Choose…');
    expect(value.hasAttribute('data-placeholder')).toBe(true);
  });

  it('announces the error: invalid, with the message in the description', () => {
    render(<Speed description="We’ll email you the date." valueState="error" valueStateMessage="Choose a delivery speed" />);
    const trigger = screen.getByRole('button', { name: /Delivery speed/ });
    const field = trigger.closest('.oz-select')!;
    expect(field.getAttribute('data-value-state')).toBe('error');
    expect(field.hasAttribute('data-invalid')).toBe(true);
    expect(describedBy(trigger)).toEqual(expect.arrayContaining(['We’ll email you the date.', 'Choose a delivery speed']));
    expect(screen.getByText('Choose a delivery speed').closest('.oz-field__message')).toBeTruthy();
  });

  it('ignores value states unless the control state is enabled', () => {
    render(<Speed controlState="disabled" valueState="error" valueStateMessage="Nope" />);
    expect(document.querySelector('.oz-select')!.getAttribute('data-value-state')).toBe('neutral');
    expect(screen.queryByText('Nope')).toBeNull();
  });

  it('is disabled: does not open', async () => {
    render(<Speed controlState="disabled" defaultValue="standard" />);
    const trigger = screen.getByRole('button', { name: /Delivery speed/ });
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(trigger);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('groups options under a heading', async () => {
    render(
      <Select label="Office" isRequired>
        <SelectSection title="Europe">
          <SelectOption id="ams">Amsterdam</SelectOption>
          <SelectOption id="lis">Lisbon</SelectOption>
        </SelectSection>
        <SelectSection title="Asia">
          <SelectOption id="sgp">Singapore</SelectOption>
        </SelectSection>
      </Select>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Office/ }));
    const groups = screen.getAllByRole('group');
    expect(groups).toHaveLength(2);
    expect(within(groups[0]).getByRole('option', { name: 'Lisbon' })).toBeTruthy();
  });
});

describe('Select (read only and display only)', () => {
  it('read only: the value in a read-only field, no chevron, never opens', async () => {
    render(<Speed controlState="readOnly" defaultValue="express" name="speed" description="Set by your plan." />);
    const input = screen.getByRole('textbox', { name: 'Delivery speed' });
    expect(input.getAttribute('aria-readonly')).toBe('true');
    expect(input.tabIndex).toBe(0);
    expect(input.textContent).toBe('Express');
    expect(describedBy(input)).toEqual(['Set by your plan.']);
    const field = input.closest('.oz-select')!;
    expect(field.getAttribute('data-control-state')).toBe('read-only');
    expect(field.querySelector('.oz-select__chevron')).toBeNull();
    await userEvent.click(input);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect((field.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe('express');
  });

  it('finds the chosen option however the options are wrapped', () => {
    const Wrapped = () => (
      <>
        <SelectOption id="a">Amsterdam</SelectOption>
        <SelectSection title="More">
          {['Lisbon'].map((city) => (
            <SelectOption key={city} id={city.toLowerCase()}>{city}</SelectOption>
          ))}
        </SelectSection>
      </>
    );
    render(
      <>
        <Select label="Office" isRequired controlState="readOnly" defaultValue="lisbon"><Wrapped /></Select>
        <Select label="Home" isRequired controlState="displayOnly" defaultValue="a"><Wrapped /></Select>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Office' }).textContent).toBe('Lisbon');
    expect(document.querySelector('[data-control-state="display-only"] .oz-field__value')!.textContent).toBe('Amsterdam');
  });

  it('display only: label and value as text, no control', () => {
    render(<Speed controlState="displayOnly" value="next-day" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('combobox')).toBeNull();
    const field = document.querySelector('.oz-select')!;
    expect(field.getAttribute('data-control-state')).toBe('display-only');
    expect(field.querySelector('.oz-field__value')!.textContent).toBe('Next day');
  });
});

describe('Select (native, touch devices)', () => {
  it('auto uses a real <select> when the main input is touch', () => {
    mockTouch(true);
    render(<Speed defaultValue="standard" />);
    const select = screen.getByRole('combobox', { name: 'Delivery speed' }) as HTMLSelectElement;
    expect(select.tagName).toBe('SELECT');
    expect(select.value).toBe('standard');
    expect(select.closest('.oz-select')!.getAttribute('data-presentation')).toBe('native');
  });

  it('auto uses our list with a mouse, and switches when the input changes, keeping the value', async () => {
    const touch = mockTouch(false);
    render(<Speed defaultValue="express" />);
    expect(screen.getByRole('button', { name: /Delivery speed/ })).toBeTruthy();
    act(() => touch.set(true));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('express');
  });

  it('chooses an option and reports it', async () => {
    const onChange = vi.fn();
    render(<Speed presentation="native" placeholder="Choose…" onChange={onChange} />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('');
    expect(select.hasAttribute('data-placeholder')).toBe(true);
    const placeholder = within(select).getByRole('option', { name: 'Choose…' }) as HTMLOptionElement;
    expect(placeholder.disabled).toBe(true);
    await userEvent.selectOptions(select, 'next-day');
    expect(onChange).toHaveBeenLastCalledWith('next-day');
    expect(select.value).toBe('next-day');
    // Once chosen, the placeholder goes: it can't be chosen back.
    expect(within(select).queryByRole('option', { name: 'Choose…' })).toBeNull();
  });

  it('has the same label, description, optional text and error as our list', () => {
    render(
      <Speed
        presentation="native"
        isRequired={false}
        description="We’ll email you the date."
        valueState="error"
        valueStateMessage="Choose a delivery speed"
      />,
    );
    const select = screen.getByRole('combobox', { name: 'Delivery speed (optional)' });
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(select)).toEqual(['We’ll email you the date.', 'Choose a delivery speed']);
    expect(select.closest('.oz-select')!.getAttribute('data-value-state')).toBe('error');
  });

  it('turns sections into optgroups, and is disabled', () => {
    render(
      <Select label="Office" presentation="native" controlState="disabled" isRequired>
        <SelectSection title="Europe">
          <SelectOption id="ams">Amsterdam</SelectOption>
        </SelectSection>
      </Select>,
    );
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.disabled).toBe(true);
    expect(select.querySelector('optgroup')!.label).toBe('Europe');
  });

  it('read only and display only are the same as with our list', () => {
    render(<Speed presentation="native" controlState="readOnly" defaultValue="standard" />);
    expect(screen.getByRole('textbox').textContent).toBe('Standard');
    expect(screen.queryByRole('combobox')).toBeNull();
  });
});

describe('Select accessibility', () => {
  it('has no axe violations, closed, open and native', async () => {
    const { container } = render(
      <>
        <Speed description="We’ll email you the date." />
        <Speed defaultValue="standard" valueState="error" valueStateMessage="Choose a delivery speed" />
        <Speed controlState="disabled" defaultValue="standard" />
        <Speed controlState="readOnly" defaultValue="standard" />
        <Speed controlState="displayOnly" defaultValue="standard" />
        <Speed presentation="native" description="We’ll email you the date." placeholder="Choose…" />
      </>,
    );
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getAllByRole('button', { name: /Delivery speed/ })[0]);
    await expectNoAxeViolations(document.body);
  });
});
