import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Button } from '../button/index.js';
import { Checkbox } from '../checkbox/index.js';
import { Radio, RadioGroup } from '../radio/index.js';
import { Select, SelectOption } from '../select/index.js';
import { Switch } from '../switch/index.js';
import { TextField } from '../text-field/index.js';
import type { ControlState } from '../states.js';
import { Form, FormActions, FormSection, type FormErrors } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

function Fields({ actions = true }: { actions?: boolean }) {
  return (
    <>
      <FormSection legend="Contact details" description="We’ll only use these about this order.">
        <TextField label="Email address" name="email" type="email" isRequired defaultValue="sam@dowlsoft.com" />
        <TextField label="Phone" name="phone" type="tel" description="For the courier, if they can’t find you." />
      </FormSection>
      <FormSection legend="Delivery">
        <Select label="Delivery speed" name="speed" isRequired defaultValue="standard" presentation="custom">
          <SelectOption id="economy">Economy</SelectOption>
          <SelectOption id="standard">Standard</SelectOption>
          <SelectOption id="express">Express</SelectOption>
          <SelectOption id="next-day">Next day</SelectOption>
          <SelectOption id="collect">Collect in store</SelectOption>
        </Select>
        <RadioGroup label="If you’re out" name="leave" isRequired defaultValue="door">
          <Radio value="door">Leave it at the door</Radio>
          <Radio value="neighbour">Leave it with a neighbour</Radio>
        </RadioGroup>
        <Switch name="updates" defaultSelected>
          Delivery updates by text
        </Switch>
        <Checkbox name="terms" value="yes">
          I accept the dowlsoft.com terms
        </Checkbox>
      </FormSection>
      {actions && (
        <FormActions>
          <Button type="submit">Continue</Button>
          <Button variant="secondary">Back</Button>
        </FormActions>
      )}
    </>
  );
}

const meta = {
  title: 'Components/Forms/Form',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-form',
  component: Form,
  args: { controlState: 'enabled', errorSummary: false, 'aria-label': 'Checkout' },
  argTypes: {
    controlState: { control: 'inline-radio', options: ['enabled', 'disabled', 'readOnly', 'displayOnly'] },
  },
  render: (args) => (
    <Form {...args} onSubmit={(e) => e.preventDefault()}>
      <Fields />
    </Form>
  ),
} satisfies Meta<typeof Form>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One column, at most 40rem. Sections are fieldsets; actions put the primary button first. */
export const Default: Story = {};

/** `controlState` on the Form applies to every field: switch a whole form between edit and view. */
export const EditAndView: Story = {
  render: function Render() {
    const [state, setState] = useState<ControlState>('displayOnly');
    const editing = state === 'enabled';
    return (
      <Form aria-label="Checkout" controlState={state} onSubmit={(e) => (e.preventDefault(), setState('displayOnly'))}>
        <Fields actions={false} />
        <FormActions>
          {editing ? (
            <>
              <Button type="submit">Save</Button>
              <Button variant="secondary" onPress={() => setState('displayOnly')}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="secondary" onPress={() => setState('enabled')}>
              Edit
            </Button>
          )}
        </FormActions>
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('textbox')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await expect(canvas.getByRole('textbox', { name: 'Email address' })).toBeEnabled();
  },
};

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!String(data.get('email') ?? '').includes('@')) errors.email = 'Enter an email address, like sam@dowlsoft.com';
  const phone = String(data.get('phone') ?? '').trim();
  if (phone && !/^[\d\s+()-]{7,}$/.test(phone)) errors.phone = 'Enter a phone number, like 07700 900123';
  if (!data.get('terms')) errors.terms = 'Accept the terms to continue';
  return errors;
}

/** Errors by field name. On a failed submit, focus moves to the summary; each link moves to its field. */
export const Errors: Story = {
  render: function Render() {
    const [errors, setErrors] = useState<FormErrors>({});
    return (
      <Form
        aria-label="Checkout"
        errorSummary
        errors={errors}
        onSubmit={(e) => {
          e.preventDefault();
          setErrors(validate(new FormData(e.currentTarget)));
        }}
      >
        <Fields />
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(canvas.getByRole('textbox', { name: 'Email address' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    const summary = await canvas.findByRole('group', { name: 'There’s a problem' });
    await waitFor(() => expect(summary).toHaveFocus());
  },
};

/** Every control state, with errors on the enabled form. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => (
    <div style={{ display: 'grid', gap: '4rem' }}>
      {(['enabled', 'readOnly', 'disabled', 'displayOnly'] as const).map((state) => (
        <Form
          key={state}
          aria-label={`Checkout, ${state}`}
          controlState={state}
          errors={state === 'enabled' ? { email: 'Enter an email address, like sam@dowlsoft.com', terms: 'Accept the terms to continue' } : undefined}
        >
          <Fields actions={state === 'enabled'} />
        </Form>
      ))}
    </div>
  ),
};

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  ...Errors,
  play: Errors.play,
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
