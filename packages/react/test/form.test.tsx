import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type FormEvent } from 'react';
import {
  Button,
  Checkbox,
  Form,
  FormActions,
  FormSection,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Switch,
  TextField,
  type ControlState,
  type FormErrors,
} from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const describedBy = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);

function Fields() {
  return (
    <>
      <FormSection legend="Contact details" description="We’ll only use these about this order.">
        <TextField label="Email address" name="email" isRequired defaultValue="sam@dowlsoft.com" />
        <TextField label="Phone" name="phone" defaultValue="07700 900123" />
      </FormSection>
      <FormSection legend="Delivery">
        <Select label="Delivery speed" name="speed" isRequired defaultValue="standard">
          <SelectOption id="standard">Standard</SelectOption>
          <SelectOption id="express">Express</SelectOption>
          <SelectOption id="next-day">Next day</SelectOption>
          <SelectOption id="collect">Collect in store</SelectOption>
          <SelectOption id="economy">Economy</SelectOption>
        </Select>
        <RadioGroup label="Leave it" name="leave" isRequired defaultValue="door">
          <Radio value="door">At the door</Radio>
          <Radio value="neighbour">With a neighbour</Radio>
        </RadioGroup>
        <Switch name="updates">Delivery updates by text</Switch>
        <Checkbox name="terms" value="yes">I accept the terms</Checkbox>
      </FormSection>
      <FormActions>
        <Button type="submit">Continue</Button>
        <Button variant="secondary">Back</Button>
      </FormActions>
    </>
  );
}

describe('Form layout', () => {
  it('is a form; sections are fieldsets named by their legend, with the description linked', () => {
    render(
      <Form aria-label="Checkout">
        <Fields />
      </Form>,
    );
    const form = screen.getByRole('form', { name: 'Checkout' });
    expect(form.classList.contains('oz-form')).toBe(true);
    const contact = screen.getByRole('group', { name: 'Contact details' });
    expect(contact.tagName).toBe('FIELDSET');
    expect(describedBy(contact)).toEqual(['We’ll only use these about this order.']);
    expect(within(contact).getByRole('textbox', { name: 'Email address' })).toBeTruthy();
    const actions = form.querySelector('.oz-form-actions')!;
    expect(actions.lastElementChild!.previousElementSibling!.textContent).toBe('Continue');
  });

  it('submits native form data; it keeps no values of its own', async () => {
    let data: Record<string, FormDataEntryValue> = {};
    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      data = Object.fromEntries(new FormData(e.currentTarget));
    };
    render(
      <Form aria-label="Checkout" onSubmit={onSubmit}>
        <Fields />
      </Form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(data).toMatchObject({ email: 'sam@dowlsoft.com', phone: '07700 900123', speed: 'standard', leave: 'door' });
  });
});

describe('Form controlState', () => {
  it('display only switches every field to text', () => {
    render(
      <Form aria-label="Checkout" controlState="displayOnly">
        <Fields />
      </Form>,
    );
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    const states = [...document.querySelectorAll('[data-field-name]')].map((el) => `${el.getAttribute('data-field-name')}:${el.getAttribute('data-control-state')}`);
    expect(states).toEqual(expect.arrayContaining(['email:display-only', 'phone:display-only', 'speed:display-only', 'leave:display-only']));
    expect(screen.getByText('sam@dowlsoft.com').className).toBe('oz-field__value');
    expect(screen.getByText('Off')).toBeTruthy();
    // A lone checkbox has no text form, so it reads as Read only.
    expect(screen.getByRole('checkbox', { name: 'I accept the terms' }).closest('[data-control-state]')!.getAttribute('data-control-state')).toBe('read-only');
  });

  it('read only and disabled apply to every field', () => {
    const { rerender } = render(
      <Form aria-label="Checkout" controlState="readOnly">
        <Fields />
      </Form>,
    );
    expect((screen.getByRole('textbox', { name: 'Email address' }) as HTMLInputElement).readOnly).toBe(true);
    expect(document.querySelector('[data-field-name="speed"]')!.getAttribute('data-control-state')).toBe('read-only');
    rerender(
      <Form aria-label="Checkout" controlState="disabled">
        <Fields />
      </Form>,
    );
    expect((screen.getByRole('textbox', { name: 'Email address' }) as HTMLInputElement).disabled).toBe(true);
    for (const radio of screen.getAllByRole('radio')) expect((radio as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('switch') as HTMLInputElement).disabled).toBe(true);
  });

  it('a field can be more restrictive than its form, never less', () => {
    const Two = ({ form, field }: { form: ControlState; field: ControlState }) => (
      <Form aria-label="Checkout" controlState={form}>
        <TextField label="Email address" name="email" isRequired controlState={field} defaultValue="sam@dowlsoft.com" />
      </Form>
    );
    const { rerender } = render(<Two form="enabled" field="readOnly" />);
    expect((screen.getByRole('textbox') as HTMLInputElement).readOnly).toBe(true);
    rerender(<Two form="displayOnly" field="enabled" />);
    expect(screen.queryByRole('textbox')).toBeNull();
    rerender(<Two form="readOnly" field="disabled" />);
    expect((screen.getByRole('textbox') as HTMLInputElement).disabled).toBe(true);
  });
});

describe('Form errors', () => {
  it('shows each error on the field with that name, linked to it', () => {
    render(
      <Form aria-label="Checkout" errors={{ email: 'Enter an email address', speed: 'Choose a delivery speed', leave: 'Choose where to leave it', terms: 'Accept the terms to continue', phone: '' }}>
        <Fields />
      </Form>,
    );
    const email = screen.getByRole('textbox', { name: 'Email address' });
    expect(email.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(email)).toContain('Enter an email address');
    expect(screen.getByRole('textbox', { name: /Phone/ }).getAttribute('aria-invalid')).toBeNull();
    expect(document.querySelector('[data-field-name="speed"]')!.getAttribute('data-value-state')).toBe('error');
    expect(screen.getByText('Choose a delivery speed')).toBeTruthy();
    expect(screen.getByRole('radiogroup').closest('[data-value-state]')!.getAttribute('data-value-state')).toBe('error');
    expect(document.querySelector('[data-field-name="terms"]')!.getAttribute('data-value-state')).toBe('error');
    expect(screen.getByText('Accept the terms to continue')).toBeTruthy();
  });

  it('ignores errors on fields that are not enabled', () => {
    render(
      <Form aria-label="Checkout" controlState="readOnly" errors={{ email: 'Enter an email address' }}>
        <Fields />
      </Form>,
    );
    expect(screen.queryByText('Enter an email address')).toBeNull();
  });

  /** Validates on submit, as an app (or React Hook Form) would. */
  function Checkout({ validate, errorSummary, delay }: { validate: (data: FormData) => FormErrors; errorSummary?: boolean; delay?: boolean }) {
    const [errors, setErrors] = useState<FormErrors>({});
    return (
      <Form
        aria-label="Checkout"
        errors={errors}
        errorSummary={errorSummary}
        onSubmit={(e) => {
          e.preventDefault();
          const next = validate(new FormData(e.currentTarget));
          if (delay) setTimeout(() => setErrors(next), 10);
          else setErrors(next);
        }}
      >
        <Fields />
      </Form>
    );
  }

  it('on a failed submit, focus moves to the first field in error, in page order', async () => {
    // Listed out of order on purpose: focus follows the page, not the object.
    render(<Checkout validate={() => ({ leave: 'Choose where to leave it', email: 'Enter an email address' })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Email address' }));
  });

  it('focuses the chosen radio when a radio group is the first error, and the Select button for a Select', async () => {
    const { unmount } = render(<Checkout validate={() => ({ leave: 'Choose where to leave it' })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'At the door' }));
    unmount();
    render(<Checkout validate={() => ({ speed: 'Choose a delivery speed' })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Delivery speed/ }));
  });

  it('moves focus when errors arrive later, as from a server', async () => {
    render(<Checkout delay validate={() => ({ phone: 'Enter a UK phone number' })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('textbox', { name: /Phone/ })));
  });

  it('doesn’t pull focus away once someone is typing', async () => {
    const validate = vi.fn((): FormErrors => ({}));
    render(<Checkout validate={validate} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    // A successful submit, then live validation while typing: focus stays where the person is.
    validate.mockReturnValue({ email: 'Enter an email address' });
    const phone = screen.getByRole('textbox', { name: /Phone/ });
    await userEvent.type(phone, '4');
    expect(document.activeElement).toBe(phone);
  });

  it('error summary: only after a failed submit, focused, errors in page order, links focus their field', async () => {
    render(<Checkout errorSummary validate={() => ({ speed: 'Choose a delivery speed', email: 'Enter an email address' })} />);
    expect(screen.queryByText('There’s a problem')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    const summary = screen.getByRole('group', { name: 'There’s a problem' });
    expect(document.activeElement).toBe(summary);
    expect(summary.parentElement!.firstElementChild).toBe(summary);
    const links = within(summary).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['Enter an email address', 'Choose a delivery speed']);
    await userEvent.click(links[1]);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Delivery speed/ }));
  });

  it('error summary goes when the errors are fixed', async () => {
    let fail = true;
    render(<Checkout errorSummary validate={() => (fail ? { email: 'Enter an email address' } : {})} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('There’s a problem')).toBeTruthy();
    fail = false;
    await act(async () => userEvent.click(screen.getByRole('button', { name: 'Continue' })));
    expect(screen.queryByText('There’s a problem')).toBeNull();
  });

  it('has no axe violations, editing, with errors and the summary, and in view mode', async () => {
    const { container, rerender } = render(<Checkout errorSummary validate={() => ({ email: 'Enter an email address', speed: 'Choose a delivery speed' })} />);
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await expectNoAxeViolations(container);
    rerender(
      <Form aria-label="Checkout" controlState="displayOnly">
        <Fields />
      </Form>,
    );
    await expectNoAxeViolations(container);
  });
});
