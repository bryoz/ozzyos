import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { Button } from '../button/index.js';
import { Select, SelectOption } from '../select/index.js';
import { TextArea } from '../text-area/index.js';
import { TextField } from '../text-field/index.js';
import { AlertDialog, Dialog, DialogTrigger } from './index.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reducedMotion, reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';

const Fields = () => (
  <>
    <TextField label="Project name" name="name" isRequired defaultValue="dowlsoft.com relaunch" description="Shown to everyone in the team." />
    <Select label="Owner" name="owner" isRequired defaultValue="sam" presentation="custom">
      <SelectOption id="sam">Sam</SelectOption>
      <SelectOption id="alex">Alex</SelectOption>
      <SelectOption id="jo">Jo</SelectOption>
      <SelectOption id="ru">Ru</SelectOption>
      <SelectOption id="kim">Kim</SelectOption>
    </Select>
  </>
);

const Actions = ({ primary = 'Save', secondary = 'Cancel' }) => (
  <>
    <Button slot="close">{primary}</Button>
    <Button variant="secondary" slot="close">
      {secondary}
    </Button>
  </>
);

const meta = {
  title: 'Components/Overlays/Dialog',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-dialog',
  component: Dialog,
  args: {
    title: 'Rename project',
    description: 'The new name shows everywhere straight away.',
    variant: 'dialog',
    size: 'md',
    isDismissable: true,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['dialog', 'drawer'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ padding: '2rem' }}>
      <DialogTrigger defaultOpen={args.defaultOpen}>
        <Button>Rename project</Button>
        <Dialog {...args} defaultOpen={undefined} actions={<Actions />}>
          <Fields />
        </Dialog>
      </DialogTrigger>
    </div>
  ),
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Opens from its button. Focus moves to the first field, stays inside, and returns to the button on close. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Rename project' });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog', { name: 'Rename project' });
    await waitFor(() => expect(within(dialog).getByRole('textbox', { name: 'Project name' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/** Open, in every brand and mode. */
export const AllStates: Story = {
  args: { defaultOpen: true },
  parameters: { chromatic: { modes: allModes } },
};

/** A full-height sheet from the inline-end edge, for longer tasks or details that relate to the page. */
export const Drawer: Story = {
  args: { defaultOpen: true, variant: 'drawer', title: 'Order #4821', description: 'Placed today at 09:14 by sam@dowlsoft.com.' },
  render: (args) => (
    <DialogTrigger defaultOpen={args.defaultOpen}>
      <Button>Open order</Button>
      <Dialog {...args} defaultOpen={undefined} actions={<Actions primary="Save changes" secondary="Close" />}>
        <Fields />
        <TextArea label="Delivery instructions" name="instructions" rows={4} />
      </Dialog>
    </DialogTrigger>
  ),
};

/** The body scrolls; the header and footer stay put. */
export const LongContent: Story = {
  args: { defaultOpen: true, title: 'Terms of service', description: 'Last updated 1 December 2026.', size: 'lg' },
  render: (args) => (
    <DialogTrigger defaultOpen={args.defaultOpen}>
      <Button>Read the terms</Button>
      <Dialog {...args} defaultOpen={undefined} actions={<Actions primary="Accept" secondary="Close" />}>
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} className="oz-text-body-md">
            {i + 1}. These terms cover your use of dowlsoft.com and the services we provide through it. Please read them carefully: they explain what you can expect
            from us and what we expect from you.
          </p>
        ))}
      </Dialog>
    </DialogTrigger>
  ),
};

/** Confirms something that can't be undone. No close button; focus starts on Cancel; the backdrop doesn't close it. */
export const Alert: Story = {
  render: () => (
    <div style={{ padding: '2rem' }}>
      <DialogTrigger defaultOpen>
        <Button variant="secondary">Delete project</Button>
        <AlertDialog title="Delete “dowlsoft.com relaunch”?" description="Its 14 tasks and files go too. You can’t undo this." confirmLabel="Delete project" onConfirm={() => {}} />
      </DialogTrigger>
    </div>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog');
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus());
  },
};

/** Forced colours (Windows High Contrast): every part stays visible and every state told apart. Chromatic snapshots it with forced colours on; see Foundations › Forced colours. */
export const ForcedColors: Story = {
  ...AllStates,
  parameters: { ...forcedColors.parameters },
  decorators: forcedColors.decorators,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };

/** With reduced motion on, nothing slides, fades or spins: changes happen at once (the loader pulses slowly instead). */
export const ReducedMotion: Story = { ...AllStates, ...reducedMotion };
