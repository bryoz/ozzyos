import { render, screen } from '@testing-library/react';
import { Dialog, Modal, TextField, Input, Label } from 'react-aria-components';
import { Text } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Text', () => {
  it('with no props is body copy in a <p>', () => {
    render(<Text>We’ll email you when it ships.</Text>);
    const el = screen.getByText('We’ll email you when it ships.');
    expect(el.tagName).toBe('P');
    expect(el.className).toBe('oz-text oz-text-body-md');
  });

  it('variant sets the look and tag sets the element, independently', () => {
    render(<>
      <Text variant="heading-sm" tag="h2">Delivery details</Text>
      <Text variant="heading-md" tag="h4">Need help?</Text>
      <Text variant="display-md">£48.00</Text>
      <Text tag="h3">Plain-looking heading</Text>
    </>);
    const h2 = screen.getByRole('heading', { level: 2, name: 'Delivery details' });
    expect(h2.className).toBe('oz-text oz-text-heading-sm');
    expect(screen.getByRole('heading', { level: 4 }).className).toBe('oz-text oz-text-heading-md');
    const big = screen.getByText('£48.00');
    expect(big.tagName).toBe('P');
    expect(big.className).toBe('oz-text oz-text-display-md');
    expect(screen.getByRole('heading', { level: 3 }).className).toBe('oz-text oz-text-body-md');
  });

  it('renders span, div and code tags', () => {
    render(<>
      <Text tag="span" variant="overline">Order 4821</Text>
      <Text tag="div">Block</Text>
      <Text tag="code" variant="code">DOWL-4821-UK</Text>
    </>);
    expect(screen.getByText('Order 4821').tagName).toBe('SPAN');
    expect(screen.getByText('Block').tagName).toBe('DIV');
    expect(screen.getByText('DOWL-4821-UK').tagName).toBe('CODE');
  });

  it('tag="label" with htmlFor labels its field', () => {
    render(<><Text tag="label" variant="label-md" htmlFor="qty">Quantity</Text><input id="qty" /></>);
    expect(screen.getByLabelText('Quantity').id).toBe('qty');
  });

  it('tone adds its class; no tone inherits colour', () => {
    render(<><Text tone="muted">Updated 2 minutes ago.</Text><Text tone="error">Payment failed.</Text><Text>Plain</Text></>);
    expect(screen.getByText('Updated 2 minutes ago.').className).toBe('oz-text oz-text-body-md oz-text-tone-muted');
    expect(screen.getByText('Payment failed.').className).toContain('oz-text-tone-error');
    expect(screen.getByText('Plain').className).not.toContain('tone');
  });

  it('passes lang, dir, id and a className through', () => {
    render(<Text lang="ar" dir="rtl" id="greeting" className="extra">مرحبا</Text>);
    const el = screen.getByText('مرحبا');
    expect(el.getAttribute('lang')).toBe('ar');
    expect(el.getAttribute('dir')).toBe('rtl');
    expect(el.id).toBe('greeting');
    expect(el.className).toBe('oz-text oz-text-body-md extra');
  });

  it('an h tag fills a dialog’s title slot and names it', () => {
    render(<Modal isOpen><Dialog><Text tag="h2" variant="heading-md" slot="title">Delete project?</Text></Dialog></Modal>);
    expect(screen.getByRole('dialog', { name: 'Delete project?' })).toBeTruthy();
  });

  it('slot="description" describes a field, kept out of its name', () => {
    render(<TextField><Label>Email</Label><Input /><Text slot="description" tone="muted">We’ll only use it for receipts.</Text></TextField>);
    const input = screen.getByRole('textbox', { name: 'Email' });
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(describedBy)?.textContent).toBe('We’ll only use it for receipts.');
  });

  it('has no axe violations', async () => {
    const { container } = render(<main>
      <Text variant="heading-lg" tag="h1">Your orders</Text>
      <Text variant="heading-sm" tag="h2">Delivery details</Text>
      <Text>We’ll email you when it ships.</Text>
      <Text tone="muted" variant="body-sm">Prices include VAT.</Text>
      <Text tag="label" variant="label-md" htmlFor="q">Quantity</Text><input id="q" />
    </main>);
    await expectNoAxeViolations(container);
  });
});
