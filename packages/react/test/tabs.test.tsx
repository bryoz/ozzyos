import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tab, TabList, TabPanel, Tabs } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const Order = (props: { disabled?: boolean; onSelectionChange?: (k: unknown) => void; manual?: boolean; selectedKey?: string }) => (
  <Tabs
    onSelectionChange={props.onSelectionChange}
    keyboardActivation={props.manual ? 'manual' : undefined}
    selectedKey={props.selectedKey}
  >
    <TabList aria-label="Order details">
      <Tab id="overview">Overview</Tab>
      <Tab id="items" controlState={props.disabled ? 'disabled' : undefined}>Items</Tab>
      <Tab id="delivery">Delivery</Tab>
    </TabList>
    <TabPanel id="overview">Placed 2 December</TabPanel>
    <TabPanel id="items">
      <a href="/items/1">Linen shirt</a>
    </TabPanel>
    <TabPanel id="delivery">Arrives Friday</TabPanel>
  </Tabs>
);

describe('Tabs', () => {
  it('is a named tablist of tabs; the first is selected and its panel is named by it', () => {
    render(<Order />);
    const list = screen.getByRole('tablist', { name: 'Order details' });
    expect(list.className).toBe('oz-tabs__list');
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Overview', 'Items', 'Delivery']);
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    const panel = screen.getByRole('tabpanel', { name: 'Overview' });
    expect(panel.textContent).toContain('Placed 2 December');
    expect(panel.className).toBe('oz-tabs__panel');
    expect(list.closest('.oz-tabs')?.getAttribute('data-orientation')).toBe('horizontal');
  });

  it('Tab enters at the selected tab; arrows, Home and End move and select', async () => {
    const user = userEvent.setup();
    render(<Order />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Overview' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Items' })?.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel', { name: 'Items' })).toBeTruthy();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Delivery' })?.getAttribute('aria-selected')).toBe('true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Overview' })?.getAttribute('aria-selected')).toBe('true');
  });

  it('manual activation: arrows move focus, Enter selects', async () => {
    const user = userEvent.setup();
    render(<Order manual />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Items' }));
    expect(screen.getByRole('tab', { name: 'Overview' })?.getAttribute('aria-selected')).toBe('true');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Items' })?.getAttribute('aria-selected')).toBe('true');
  });

  it('selects with the mouse and reports the key, so the app can keep it in the URL', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Order onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByRole('tab', { name: 'Delivery' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith('delivery');
  });

  it('a disabled tab stays visible but the arrow keys skip it and clicking does nothing', async () => {
    const user = userEvent.setup();
    render(<Order disabled />);
    const items = screen.getByRole('tab', { name: 'Items' });
    expect(items?.getAttribute('aria-disabled')).toBe('true');
    expect(items?.getAttribute('data-control-state')).toBe('disabled');
    await user.click(items);
    expect(items?.getAttribute('aria-selected')).toBe('false');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Delivery' })?.getAttribute('aria-selected')).toBe('true');
  });

  it('a panel with nothing focusable is focusable itself; one with a link is not', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Order selectedKey="overview" />);
    expect(screen.getByRole('tabpanel')?.getAttribute('tabindex')).toBe('0');
    rerender(<Order selectedKey="items" />);
    await act(async () => {});
    expect(screen.getByRole('tabpanel').hasAttribute('tabindex')).toBe(false);
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Linen shirt' }));
  });

  it('has no axe violations, with a disabled tab', async () => {
    const { container } = render(<Order disabled />);
    await expectNoAxeViolations(container);
  });
});
