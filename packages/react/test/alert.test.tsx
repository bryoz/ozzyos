import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Alert, Button, Link, OzProvider } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Alert', () => {
  it('is silent by default: no role, info tone, title as a paragraph', () => {
    const { container } = render(<Alert title="Planned maintenance">Billing is read-only on Sunday.</Alert>);
    const alert = container.querySelector('.oz-alert')!;
    expect(alert.getAttribute('role')).toBeNull();
    expect(alert.getAttribute('data-tone')).toBe('info');
    expect(screen.getByText('Planned maintenance').tagName).toBe('P');
    expect(screen.queryByRole('heading')).toBeNull();
    expect(alert.querySelector('.oz-alert__icon svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('announce gives role="status", or role="alert" for an error', () => {
    render(
      <>
        <Alert tone="success" announce>Card updated.</Alert>
        <Alert tone="error" announce>Payment failed.</Alert>
      </>,
    );
    expect(screen.getByRole('status').textContent).toContain('Card updated.');
    expect(screen.getByRole('alert').textContent).toContain('Payment failed.');
  });

  it('headingLevel makes the title a heading', () => {
    render(<Alert title="Payment failed" headingLevel={2} tone="error">Update your card.</Alert>);
    expect(screen.getByRole('heading', { level: 2, name: 'Payment failed' }).className).toBe('oz-alert__title');
  });

  it('has no dismiss button without onDismiss', () => {
    render(<Alert>Text</Alert>);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('dismiss is named "Close", calls onDismiss and moves focus to the next focusable element', async () => {
    const Page = () => {
      const [shown, setShown] = useState(true);
      return (
        <>
          <button type="button">Before</button>
          {shown && <Alert tone="success" onDismiss={() => setShown(false)} action={<Link href="/billing">View billing</Link>}>Card updated.</Alert>}
          <button type="button">After</button>
        </>
      );
    };
    render(<Page />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Card updated.')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('takes closeLabel, or the OzProvider word', () => {
    render(
      <OzProvider messages={{ close: 'Fermer' }}>
        <Alert onDismiss={() => {}}>Un</Alert>
        <Alert onDismiss={() => {}} closeLabel="Dismiss message">Two</Alert>
      </OzProvider>,
    );
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dismiss message' })).toBeTruthy();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <main>
        <Alert tone="warning" title="Your trial ends in 3 days" action={<Button variant="ghost">Add payment method</Button>} onDismiss={() => {}}>
          Add a payment method to keep your projects and data.
        </Alert>
        <Alert tone="error" announce headingLevel={2} title="Payment failed">We couldn’t charge the card ending 4242.</Alert>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
