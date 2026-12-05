import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichText } from './RichText';
import { reviewJsonLd } from '@/pages/ReviewsPage';
import { shareLinks } from '@/pages/BlogPostPage';
import type { Testimonial } from '@/lib/types';

describe('RichText (admin-entered post bodies)', () => {
  it('renders <script> and onerror attributes as inert, escaped text', () => {
    const body = [
      'Intro <script>alert("xss")</script> text',
      '<img src=x onerror="alert(1)">',
      '## Heading <b onmouseover="alert(2)">bold</b>',
      '- item <iframe src="javascript:alert(3)"></iframe>',
      '<a href="javascript:alert(4)">click</a>',
    ].join('\n\n');
    const html = renderToStaticMarkup(<RichText body={body} />);

    // No live elements or attributes were created from the text…
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<img/i);
    expect(html).not.toMatch(/<iframe/i);
    expect(html).not.toMatch(/<b /i);
    expect(html).not.toMatch(/<a /i);
    // No event-handler or javascript: attributes on any real element (inspect tags only, not text).
    const tags = html.match(/<[a-z][^>]*>/gi) ?? [];
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(tag).not.toMatch(/\son\w+=|javascript:/i);
    // …the markup is shown as text instead.
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    // Structure still works.
    expect(html).toMatch(/<h2 id="heading-b-onmouseoveralert2boldb"[^>]*>Heading &lt;b/);
    expect(html).toMatch(/<ul[^>]*><li>item &lt;iframe/);
  });

  it('renders paragraphs, headings and lists', () => {
    const html = renderToStaticMarkup(<RichText body={'Para one\n\n## Packing\n\n- Hat\n- Boots'} />);
    expect(html).toContain('<p>Para one</p>');
    expect(html).toMatch(/<h2 id="packing"[^>]*>Packing<\/h2>/);
    expect(html).toMatch(/<ul[^>]*><li>Hat<\/li><li>Boots<\/li><\/ul>/);
  });
});

const review = (over: Partial<Testimonial>): Testimonial => ({
  id: 'r', name: 'Guest', country: null, rating: 5, quote: 'Great trip', tripName: null, travelDate: null,
  isPlaceholder: false, verified: false, ...over,
});

describe('Review structured data', () => {
  it('is not produced for placeholder or unverified reviews', () => {
    expect(reviewJsonLd([review({ isPlaceholder: true }), review({ verified: false })])).toBeNull();
    expect(reviewJsonLd([review({ isPlaceholder: true, verified: true })])).toBeNull();
  });

  it('includes only verified, non-placeholder reviews', () => {
    const ld = reviewJsonLd([review({ name: 'Real Guest', verified: true, rating: 4 }), review({ name: 'Sample', isPlaceholder: true })]);
    expect(ld?.review).toHaveLength(1);
    expect(ld?.review[0]?.author.name).toBe('Real Guest');
    expect(ld?.aggregateRating).toMatchObject({ ratingValue: '4.0', reviewCount: 1 });
  });
});

describe('share links', () => {
  it('are plain, encoded URLs (no scripts)', () => {
    const links = shareLinks('https://example.com/blog/a b', 'Title & more');
    expect(links.map((l) => l.label)).toEqual(['WhatsApp', 'Facebook', 'X', 'LinkedIn', 'Email']);
    for (const l of links) expect(l.href).toMatch(/^(https:\/\/|mailto:)/);
    expect(links[1]?.href).toBe('https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.com%2Fblog%2Fa%20b');
  });
});
