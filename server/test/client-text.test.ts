// The client's own page texts must appear on the site word for word. For each source file in
// content/client/, the text the site serves (GET /api/pages/:slug, the stored title and body rendered
// to plain text with the same parser the pages use) must equal the source after normalising
// whitespace. Any added, dropped or changed character fails.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLIENT_TEXT_FILES, clientTextDir, renderedPlainText, type ClientTextFile } from '../src/content/clientText.ts';
import { api } from './helpers.ts';

/** Word counts given by the client (split on whitespace, standalone dashes counted). */
const EXPECTED_WORDS: Record<ClientTextFile, number> = {
  'about-us': 464,
  'camping-safaris': 1886,
  'hadzabe-datoga': 712,
  'our-story': 750,
  'purpose-mission-vision': 708,
  'our-safari-guides': 510,
  'our-safari-vehicles': 527,
  'private-safaris': 1543,
  'luxury-safaris': 443,
};

/** Source as a reader sees it: "* " list markers are layout, not words; whitespace collapsed. */
const normaliseSource = (s: string) =>
  s
    .replace(/^\uFEFF/, '')
    .replace(/^\* /gm, '')
    .replace(/\s+/g, ' ')
    .trim();
const normalise = (s: string) => s.replace(/\s+/g, ' ').trim();

/** First differing position, with context, so a failure says exactly what changed. */
function firstDifference(a: string, b: string): string {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return `at character ${i}:\n  source: …${a.slice(Math.max(0, i - 40), i + 40)}…\n  site:   …${b.slice(Math.max(0, i - 40), i + 40)}…`;
}

describe('client texts are shown verbatim', () => {
  for (const [file, slug] of Object.entries(CLIENT_TEXT_FILES) as [ClientTextFile, string][]) {
    it(`${file}.md -> /${slug}`, async () => {
      const raw = readFileSync(new URL(`${file}.md`, clientTextDir), 'utf8');
      expect(raw.replace(/^\uFEFF/, '').split(/\s+/).filter(Boolean).length, `${file}.md word count`).toBe(EXPECTED_WORDS[file]);

      const res = await api().get(`/api/pages/${slug}`);
      expect(res.status).toBe(200);
      const page = res.body.data as { title: string; body?: string };
      expect(page.body, `/api/pages/${slug} serves the stored client text`).toBeTypeOf('string');

      const source = normaliseSource(raw);
      const site = normalise(renderedPlainText({ title: page.title, body: page.body! }));
      if (site !== source) expect.fail(`/${slug} differs from ${file}.md ${firstDifference(source, site)}`);
    });
  }

  it('keeps the quirks of the original text exactly (no corrections)', async () => {
    const story = (await api().get('/api/pages/our-story')).body.data;
    expect(story.body).toContain('nature and heritage .');
    expect(story.body).toContain('local  knowledge');
    const commitments = (await api().get('/api/pages/responsible-tourism')).body.data;
    expect(commitments.body).toContain('## 1. Protecting Our Natural Heritage');
  });

  it('serves a unique title and meta description per page', async () => {
    const seen = new Set<string>();
    for (const slug of Object.values(CLIENT_TEXT_FILES)) {
      const p = (await api().get(`/api/pages/${slug}`)).body.data;
      expect(p.metaDescription.length, `${slug} meta`).toBeGreaterThan(50);
      for (const key of [`title:${p.metaTitle}`, `meta:${p.metaDescription}`]) {
        expect(seen.has(key), `${slug} duplicate ${key}`).toBe(false);
        seen.add(key);
      }
    }
  });
});
