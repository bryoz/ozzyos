import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Link } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Link', () => {
  it('with href is an <a> named by its text, inline by default', () => {
    render(<p>Read our <Link href="/privacy">privacy notice</Link> first.</p>);
    const link = screen.getByRole('link', { name: 'privacy notice' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/privacy');
    expect(link.className).toBe('oz-link');
  });

  it('standalone adds its class', () => {
    render(<Link href="/orders" variant="standalone">View all orders</Link>);
    expect(screen.getByRole('link').className).toBe('oz-link oz-link--standalone');
  });

  it('follows with Enter, not Space, and shows focus-visible on keyboard focus', async () => {
    const onPress = vi.fn();
    render(<Link href="#orders" onPress={onPress}>Orders</Link>);
    await userEvent.tab();
    const link = screen.getByRole('link');
    expect(link).toBe(document.activeElement);
    expect(link.hasAttribute('data-focus-visible')).toBe(true);
    await userEvent.keyboard(' ');
    expect(onPress).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('opening in a new tab adds rel, an arrow hidden from screen readers, and words that are not', () => {
    render(<Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link>);
    const link = screen.getByRole('link', { name: 'dowlsoft.com (opens in new tab)' });
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.querySelector('.oz-link__new-tab')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps a rel it is given, and takes a translated new-tab label', () => {
    render(<Link href="https://dowlsoft.com" target="_blank" rel="external" newTabLabel="(nouvel onglet)">dowlsoft.com</Link>);
    const link = screen.getByRole('link', { name: 'dowlsoft.com (nouvel onglet)' });
    expect(link.getAttribute('rel')).toBe('external');
  });

  it('does not add new-tab text to links that open in place', () => {
    render(<Link href="/help">Help</Link>);
    expect(screen.getByRole('link', { name: 'Help' }).getAttribute('rel')).toBeNull();
  });
});

describe('Link without href: a button that looks like a link', () => {
  it('is a <button type="button"> with the link classes', () => {
    render(<Link onPress={() => {}}>Show details</Link>);
    const btn = screen.getByRole('button', { name: 'Show details' });
    expect(btn.tagName).toBe('BUTTON');
    expect(btn).toHaveProperty('type', 'button');
    expect(btn.className).toBe('oz-link');
  });

  it('presses with Enter and Space', async () => {
    const onPress = vi.fn();
    render(<Link onPress={onPress}>Show details</Link>);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onPress).toHaveBeenCalledTimes(2);
  });
});

describe('Button with href: a link that looks like a button', () => {
  it('is an <a> with the button classes, followed with Enter', async () => {
    const onPress = vi.fn();
    render(<Button href="#start" onPress={onPress}>Get started</Button>);
    const link = screen.getByRole('link', { name: 'Get started' });
    expect(link.tagName).toBe('A');
    expect(link.className).toBe('oz-button');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Link accessibility', () => {
  it('has no axe violations: inline, standalone, new tab, as a button, and Button as a link', async () => {
    const { container } = render(
      <main>
        <p>Read our <Link href="/privacy">privacy notice</Link> first.</p>
        <Link href="/orders" variant="standalone">View all orders</Link>
        <p>Docs live on <Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link>.</p>
        <p>3 items. <Link onPress={() => {}}>Show details</Link></p>
        <Button href="/start">Get started</Button>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
