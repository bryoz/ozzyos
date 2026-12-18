import { render, screen, within } from '@testing-library/react';
import { Button, PostPreview } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';

const base = {
  href: '/news/riverside-park',
  title: 'City council approves a new riverside park',
  eyebrow: 'News · 12 Dec 2026',
  description: 'Work starts in spring on 12 acres of former dockland.',
  meta: '4 min read',
};

describe('PostPreview', () => {
  it('has one link, named by the title, inside a level 3 heading', () => {
    render(<PostPreview {...base} media={<img src="data:," alt="" />} />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute('href')).toBe(base.href);
    expect(links[0]!.textContent).toBe(base.title);
    const h = screen.getByRole('heading', { level: 3 });
    expect(within(h).getByRole('link')).toBe(links[0]);
  });

  it('is a raised Card article by default, with text in reading order', () => {
    const { container } = render(<PostPreview {...base} media={<img src="data:," alt="" />} />);
    const root = container.firstElementChild!;
    expect(root.tagName).toBe('ARTICLE');
    expect(root.className).toBe('oz-card oz-post-preview');
    expect(root.getAttribute('data-padding')).toBe('none');
    expect(root.getAttribute('data-orientation')).toBe('vertical');
    const order = [...root.querySelectorAll('[class^="oz-post-preview__"]')].map((n) => n.className.replace('oz-post-preview__', ''));
    expect(order).toEqual(['layout', 'media', 'body', 'eyebrow', 'title', 'link', 'description', 'meta']);
  });

  it('takes a heading level, orientation, ratio, plain surface and element', () => {
    const { container } = render(
      <ul>
        <PostPreview {...base} as="li" headingLevel={2} orientation="horizontal" surface="plain" mediaRatio="1/1" media={<span>art</span>} />
      </ul>,
    );
    const root = container.querySelector('li')!;
    expect(root.className).toBe('oz-post-preview');
    expect(root.hasAttribute('data-padding')).toBe(false);
    expect(root.getAttribute('data-orientation')).toBe('horizontal');
    expect(root.querySelector('.oz-post-preview__media')!.getAttribute('data-ratio')).toBe('1/1');
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
  });

  it('leaves out empty parts', () => {
    const { container } = render(<PostPreview href="/a" title="Only a title" />);
    expect(container.querySelector('.oz-post-preview__media')).toBeNull();
    expect(container.querySelector('.oz-post-preview__eyebrow')).toBeNull();
    expect(container.querySelector('.oz-post-preview__meta')).toBeNull();
  });

  it('keeps one extra action outside the link', () => {
    render(<PostPreview {...base} action={<Button variant="secondary" size="sm">Add to calendar</Button>} />);
    const action = screen.getByRole('button', { name: 'Add to calendar' });
    expect(action.closest('a')).toBeNull();
    expect(action.closest('.oz-post-preview__action')).toBeTruthy();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('has no axe violations in a list', async () => {
    const { container } = render(
      <ul>
        <PostPreview {...base} as="li" media={<img src="data:," alt="" />} />
        <PostPreview {...base} as="li" href="/b" title="Second story" surface="plain" orientation="horizontal" />
      </ul>,
    );
    await expectNoAxeViolations(container);
  });
});
