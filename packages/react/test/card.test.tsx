import { render, screen } from '@testing-library/react';
import { Button, Card } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

describe('Card', () => {
  it('is a div with its content, default padding and no role', () => {
    render(<Card data-testid="c"><p>Hello</p></Card>);
    const c = screen.getByTestId('c');
    expect(c.tagName).toBe('DIV');
    expect(c.className).toBe('oz-card');
    expect(c.hasAttribute('data-padding')).toBe(false);
    expect(c.hasAttribute('role')).toBe(false);
    expect(c.tabIndex).toBe(-1);
    expect(screen.getByText('Hello')).toBeTruthy();
  });

  it('takes an element, padding, class and aria attributes', () => {
    render(
      <ul>
        <Card as="li" padding="none" className="x" aria-label="Episode" data-testid="c">Episode 42</Card>
      </ul>,
    );
    const c = screen.getByTestId('c');
    expect(c.tagName).toBe('LI');
    expect(c.getAttribute('data-padding')).toBe('none');
    expect(c.className).toBe('oz-card x');
    expect(c.getAttribute('aria-label')).toBe('Episode');
  });

  it('names a section by its heading', () => {
    render(
      <Card as="section" aria-labelledby="h" padding="lg">
        <h2 id="h">Notifications</h2>
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Notifications' }).getAttribute('data-padding')).toBe('lg');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Card as="section" aria-labelledby="n">
        <h2 id="n">Notifications</h2>
        <p>Choose what we email you about.</p>
        <Button>Save</Button>
      </Card>,
    );
    await expectNoAxeViolations(container);
  });
});
