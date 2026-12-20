import { describe, expect, it } from 'vitest';
import { stripDraftText, stripDrafts } from '../src/middleware/hideDrafts.ts';
import { loadEnv } from '../src/config/env.ts';
import { appWithMailbox, env } from './helpers.ts';

// The draft phrases the page checker fails on in share mode (scripts/check-pages.mjs).
const BANNED = /to be confirmed|placeholder|needs client photo|\bTODO\b|sample review|\[response time|name to be confirmed/i;

describe('stripDraftText', () => {
  it('leaves finished text alone, including markdown links', () => {
    const text = 'Read the [visa page](https://example.org/visa) before you travel.';
    expect(stripDraftText(text)).toBe(text);
  });

  it('drops draft sentences and keeps the rest of the paragraph', () => {
    expect(stripDraftText('Our guides speak English. [Retention periods to be confirmed.] Ask us anything.')).toBe('Our guides speak English. Ask us anything.');
    expect(stripDraftText('Some fees may be non-refundable once paid. [To be confirmed.]')).toBe('Some fees may be non-refundable once paid.');
  });

  it('drops draft list items and an unconfirmed value on its own', () => {
    expect(stripDraftText('## Charges\n\n- Deposit on booking\n- [Between X and Y days: charge to be confirmed]')).toBe('## Charges\n\n- Deposit on booking');
    expect(stripDraftText('To be confirmed')).toBe('');
  });

  it('removes the [Draft] marker but keeps the copy it marks', () => {
    expect(stripDraftText('[Draft] The northern parks are close together.')).toBe('The northern parks are close together.');
  });

  it('drops a heading left with nothing under it', () => {
    expect(stripDraftText('Intro.\n\n## Outline\n\n[Placeholder article] Content to be written or approved by the client.')).toBe('Intro.');
  });
});

describe('stripDrafts', () => {
  it('drops placeholder people and photo slots, keeps pages and posts flagged as drafts', () => {
    const out = stripDrafts({
      slug: 'about',
      isPlaceholder: true,
      team: [{ name: 'Team member to be confirmed', role: 'Guide', bio: '', isPlaceholder: true }],
      photoSlots: ['Hadzabe community visit'],
      sections: [
        { id: 'a', heading: 'Text to be supplied', body: '[Placeholder] Our story will be added in our own words.' },
        { id: 'b', heading: 'Our fleet', body: 'Extended Land Cruisers with pop-up roofs.' },
      ],
      posts: [{ slug: 'x', title: 'Stone Town', isPlaceholder: true }],
    }) as Record<string, unknown>;
    expect(out.team).toEqual([]);
    expect(out).not.toHaveProperty('photoSlots');
    expect(out.sections).toEqual([{ id: 'b', heading: 'Our fleet', body: 'Extended Land Cruisers with pop-up roofs.' }]);
    expect(out.posts).toEqual([{ slug: 'x', title: 'Stone Town' }]);
    expect(out.slug).toBe('about');
  });
});

describe('SHOW_DRAFT_LABELS', () => {
  it('defaults to on outside production and off in production, and turns sample reviews off with it', () => {
    const base = { DATABASE_URL: 'file:./x.db', JWT_SECRET: 'x'.repeat(40) };
    expect(loadEnv({ ...base, NODE_ENV: 'development' }).SHOW_DRAFT_LABELS).toBe(true);
    expect(loadEnv({ ...base, NODE_ENV: 'production' }).SHOW_DRAFT_LABELS).toBe(false);
    const off = loadEnv({ ...base, NODE_ENV: 'development', SHOW_DRAFT_LABELS: 'false', SHOW_SAMPLE_REVIEWS: 'true' });
    expect(off.SHOW_DRAFT_LABELS).toBe(false);
    expect(off.SHOW_SAMPLE_REVIEWS).toBe(false);
  });

  it('serves the flag, the response time and the review count via /api/site', async () => {
    const on = await appWithMailbox().api().get('/api/site');
    expect(on.body.data).toMatchObject({ showDraftLabels: true, responseTime: null, facebook: null });
    expect(on.body.data.reviewCount).toBeGreaterThan(0); // sample reviews count while labels are on

    const { api } = appWithMailbox({}, { SHOW_DRAFT_LABELS: false, SHOW_SAMPLE_REVIEWS: false, RESPONSE_TIME_TEXT: 'within 24 hours', FACEBOOK_URL: 'https://www.facebook.com/example' });
    const off = await api().get('/api/site');
    expect(off.body.data).toMatchObject({ showDraftLabels: false, responseTime: 'within 24 hours', facebook: 'https://www.facebook.com/example', reviewCount: 0 });
  });

  it('rejects a Facebook URL that is not https on facebook.com', async () => {
    const { api } = appWithMailbox({}, { FACEBOOK_URL: 'http://evil.example/facebook.com' });
    expect((await api().get('/api/site')).body.data.facebook).toBeNull();
  });

  it('with labels off, no public API response contains a draft phrase', async () => {
    const { api } = appWithMailbox({}, { SHOW_DRAFT_LABELS: false, SHOW_SAMPLE_REVIEWS: false });
    const paths = [
      '/api/site',
      '/api/testimonials',
      '/api/tours',
      '/api/tours/serengeti-6-day-safari',
      '/api/parks/serengeti',
      '/api/kilimanjaro/routes',
      '/api/kilimanjaro/routes/lemosho',
      '/api/blog',
      '/api/blog/choosing-your-kilimanjaro-route',
      '/api/legal/terms',
      '/api/legal/privacy',
      '/api/legal/cancellation-policy',
      '/api/pages/about',
      '/api/pages/our-guides',
      '/api/pages/our-safari-vehicles',
      '/api/pages/cultural-experiences',
      '/api/pages/northern-circuit',
      '/api/pages/home',
    ];
    for (const p of paths) {
      const res = await api().get(p);
      expect(res.status, p).toBe(200);
      expect(JSON.stringify(res.body), p).not.toMatch(BANNED);
      // Bracketed draft notes in any text value (JSON's own array brackets are not text).
      const strings: string[] = [];
      JSON.stringify(res.body, (_k, v) => (typeof v === 'string' && strings.push(v), v));
      expect(strings.filter((s) => /\[(?![^\]]*\]\()[^\]]*\]/.test(s)), p).toEqual([]);
    }
    expect((await api().get('/api/testimonials')).body.data).toEqual([]);
  });

  it('with labels on (development), the drafts stay visible for the team', async () => {
    const res = await appWithMailbox().api().get('/api/pages/tailor-made');
    expect(JSON.stringify(res.body)).toMatch(/\[(Placeholder|Draft)\]/);
    expect(env.SHOW_DRAFT_LABELS).toBe(true);
  });
});
