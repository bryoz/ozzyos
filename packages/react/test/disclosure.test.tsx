import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Disclosure, DisclosureGroup, type DisclosureGroupProps } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

function Faq(props: Partial<DisclosureGroupProps>) {
  return (
    <DisclosureGroup {...props}>
      <Disclosure id="refunds" title="How do refunds work?">Refunds go back to the card you paid with.</Disclosure>
      <Disclosure id="plan" title="Can I change my plan?">Yes, at any time.</Disclosure>
      <Disclosure id="old" title="Legacy plans" controlState="disabled">Not offered.</Disclosure>
    </DisclosureGroup>
  );
}

describe('Disclosure', () => {
  it('puts the trigger button inside a level 3 heading, closed by default', () => {
    render(<Faq />);
    const heading = screen.getByRole('heading', { level: 3, name: 'How do refunds work?' });
    const button = screen.getByRole('button', { name: 'How do refunds work?' });
    expect(heading.contains(button)).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
    expect(panel.hidden).toBe(true);
    expect(panel.textContent).toBe('Refunds go back to the card you paid with.');
    expect(button.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('opens and closes with a click or the keyboard, and turns the chevron', async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const button = screen.getByRole('button', { name: 'How do refunds work?' });
    await user.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.querySelector('svg')!.classList.contains('oz-icon--rotate')).toBe(true);
    expect(screen.getByText('Refunds go back to the card you paid with.')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    await user.keyboard(' ');
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps several open by default, one at a time when asked', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Faq />);
    await user.click(screen.getByRole('button', { name: 'How do refunds work?' }));
    await user.click(screen.getByRole('button', { name: 'Can I change my plan?' }));
    expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(2);
    unmount();
    render(<Faq allowsMultipleExpanded={false} />);
    await user.click(screen.getByRole('button', { name: 'How do refunds work?' }));
    await user.click(screen.getByRole('button', { name: 'Can I change my plan?' }));
    expect(screen.getAllByRole('button', { expanded: true }).map((b) => b.textContent)).toEqual(['Can I change my plan?']);
  });

  it('takes a heading level, defaultExpanded and a disabled state', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Disclosure title="Payment details" headingLevel={2} defaultExpanded className="x">Card ending 4242</Disclosure>
        <Faq />
      </>,
    );
    const b = screen.getByRole('button', { name: 'Payment details' });
    expect(screen.getByRole('heading', { level: 2, name: 'Payment details' })).toBeTruthy();
    expect(b.getAttribute('aria-expanded')).toBe('true');
    expect(b.closest('.oz-disclosure')!.className).toBe('oz-disclosure x');
    const legacy = screen.getByRole('button', { name: 'Legacy plans' });
    expect(legacy.hasAttribute('disabled')).toBe(true);
    await user.click(legacy);
    expect(legacy.getAttribute('aria-expanded')).toBe('false');
  });

  it('has no axe violations, open and closed', async () => {
    const user = userEvent.setup();
    const { container } = render(<Faq />);
    await user.click(screen.getByRole('button', { name: 'How do refunds work?' }));
    await expectNoAxeViolations(container);
  });
});
