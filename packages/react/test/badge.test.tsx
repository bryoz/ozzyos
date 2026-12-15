import { render, screen } from '@testing-library/react';
import { Badge } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Badge', () => {
  it('is a plain span with its text; neutral has no tone attribute and no icon', () => {
    render(<Badge showIcon>Draft</Badge>);
    const b = screen.getByText('Draft');
    expect(b.tagName).toBe('SPAN');
    expect(b.className).toBe('oz-badge');
    expect(b.hasAttribute('data-tone')).toBe(false);
    expect(b.querySelector('svg')).toBeNull();
  });

  it('sets the tone and adds a decorative icon with showIcon', () => {
    render(<Badge tone="error" showIcon className="x">Overdue</Badge>);
    const b = screen.getByText('Overdue');
    expect(b.getAttribute('data-tone')).toBe('error');
    expect(b.className).toBe('oz-badge x');
    const icon = b.querySelector('svg')!;
    expect(icon.getAttribute('data-icon')).toBe('alert-circle');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no icon without showIcon, and is never focusable', () => {
    render(<Badge tone="success">Paid</Badge>);
    const b = screen.getByText('Paid');
    expect(b.querySelector('svg')).toBeNull();
    expect(b.tabIndex).toBe(-1);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>Invoice <Badge tone="warning" showIcon>Due soon</Badge> <Badge>Draft</Badge></p>,
    );
    await expectNoAxeViolations(container);
  });
});
