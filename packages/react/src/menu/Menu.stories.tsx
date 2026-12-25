import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { allModes } from '../../../../apps/storybook/.storybook/modes.js';
import { forcedColors } from '../../../../apps/storybook/.storybook/forced-colors.jsx';
import { reflow } from '../../../../apps/storybook/.storybook/preferences.jsx';
import { Button } from '../button/index.js';
import { Icon, IconArrowRight, IconClose, IconCopy, IconExternalLink, IconMinus, IconMoreHorizontal, IconPlus } from '../icon/index.js';
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from './index.js';

const meta = {
  title: 'Components/Actions/Menu',
  // Fixed, so links keep working when the sidebar is regrouped.
  id: 'components-menu',
  component: Menu,
  decorators: [(Story) => <div style={{ minHeight: '22rem' }}><Story /></div>],
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

const Actions = ({ open }: { open?: boolean }) => (
  <MenuTrigger defaultOpen={open}>
    <Button variant="ghost" aria-label="More actions"><Icon icon={IconMoreHorizontal} /></Button>
    <Menu>
      <MenuItem id="edit" icon={IconCopy}>Edit</MenuItem>
      <MenuItem id="duplicate" icon={IconPlus}>Duplicate</MenuItem>
      <MenuItem id="archive" icon={IconMinus}>Archive</MenuItem>
      <MenuItem id="move" icon={IconArrowRight} controlState="disabled">Move to…</MenuItem>
      <MenuSeparator />
      <MenuItem id="delete" icon={IconClose} tone="destructive">Delete</MenuItem>
    </Menu>
  </MenuTrigger>
);

/** Secondary actions behind a "More actions" button. Arrow keys move, Enter runs, Escape closes. */
export const Default: Story = {
  render: () => <Actions />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'More actions' });
    await userEvent.click(trigger);
    const menu = await screen.findByRole('menu');
    await expect(within(menu).getAllByRole('menuitem')).toHaveLength(5);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** Icons, a disabled item, a separator and a destructive item, in every brand and mode. Hover an item to see its fill. */
export const AllStates: Story = {
  parameters: { chromatic: { modes: allModes } },
  render: () => <Actions open />,
};

/** Labelled groups, second lines and a link item. */
export const SectionsAndDescriptions: Story = {
  render: () => (
    <MenuTrigger defaultOpen>
      <Button variant="secondary">File</Button>
      <Menu>
        <MenuSection title="Edit">
          <MenuItem id="rename" description="Change the file name">Rename</MenuItem>
          <MenuItem id="share" description="Anyone with the link can view">Share</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuSection title="Open">
          <MenuItem id="tab" icon={IconExternalLink} href="https://example.com" target="_blank">Open in new tab</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  ),
};

/** With forced colours on, the popover keeps its border and the separator stays visible. */
export const ForcedColors: Story = {
  ...forcedColors,
  render: () => <Actions open />,
};

/** At 320 CSS px (400% zoom): nothing is cut off and nothing needs a sideways scroll. */
export const Reflow: Story = { ...Default, ...reflow };
