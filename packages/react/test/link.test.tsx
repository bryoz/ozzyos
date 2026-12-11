import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Link } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Link', () => {
  it('is an <a> named by its text, inline by default', () => {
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
    expect(screen.getByRole('link', { name: 'dowlsoft.com (nouvel onglet)' }).getAttribute('rel')).toBe('external');
  });

  it('does not add new-tab text to links that open in place', () => {
    render(<Link href="/help">Help</Link>);
    expect(screen.getByRole('link', { name: 'Help' }).getAttribute('rel')).toBeNull();
  });
});

describe('Link variant="button": a link that looks like a button', () => {
  it('is still an <a>, with the Button classes for the chosen style and size', async () => {
    const onPress = vi.fn();
    render(<Link href="#start" variant="button" buttonVariant="secondary" size="lg" onPress={onPress}>Get started</Link>);
    const link = screen.getByRole('link', { name: 'Get started' });
    expect(link.tagName).toBe('A');
    expect(link.className).toBe('oz-button oz-button--secondary oz-button--lg');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('defaults to a primary, medium button', () => {
    render(<Link href="#start" variant="button">Get started</Link>);
    expect(screen.getByRole('link').className).toBe('oz-button');
  });
});

describe('Button variant="link": an action that looks like a link', () => {
  it('is still a <button type="button">, with the link class', () => {
    render(<Button variant="link" onPress={() => {}}>Show details</Button>);
    const btn = screen.getByRole('button', { name: 'Show details' });
    expect(btn.tagName).toBe('BUTTON');
    expect(btn).toHaveProperty('type', 'button');
    expect(btn.className).toBe('oz-link');
  });

  it('presses with Enter and Space, and can be disabled like any button', async () => {
    const onPress = vi.fn();
    const { rerender } = render(<Button variant="link" onPress={onPress}>Show details</Button>);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onPress).toHaveBeenCalledTimes(2);
    rerender(<Button variant="link" controlState="disabled" onPress={onPress}>Show details</Button>);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('Link accessibility', () => {
  it('has no axe violations: inline, standalone, new tab, link as button, button as link', async () => {
    const { container } = render(
      <main>
        <p>Read our <Link href="/privacy">privacy notice</Link> first.</p>
        <Link href="/orders" variant="standalone">View all orders</Link>
        <p>Docs live on <Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link>.</p>
        <Link href="/start" variant="button">Get started</Link>
        <p>3 items. <Button variant="link">Show details</Button></p>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
