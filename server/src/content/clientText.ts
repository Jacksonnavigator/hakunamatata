// The client's own page texts (content/client/*.md), loaded word for word into the Page table so
// they are editable in the admin (Admin > Pages). Only structure is applied, never wording:
//
//   - the file's first line is the page title (shown as the page heading);
//   - a block (lines separated by a blank line) that is a single title line becomes a "## " heading:
//     a line that does not end in . : , or ; (e.g. "Commitment to Our Guests", "1. Protecting Our
//     Natural Heritage", "Ready to explore Tanzania?"), plus the slogan-style title lines listed in
//     EXTRA_HEADINGS, which end in a full stop;
//   - lines starting with "* " are list items (kept as they are; the shared parser reads "* ");
//   - every other line is a paragraph. A block with several lines keeps each line as its own
//     paragraph, so lines such as "Location: ..." / "Best combined with: ..." are not run together.
//
// The text itself is never changed: quirks such as "heritage ." and "local  knowledge" stay.
// test/client-text.test.ts compares the stored text, rendered to plain text, with the source files.
import { readFileSync } from 'node:fs';
import { parseRichText } from '../shared/richText.ts';

/** Source file (without .md) -> page slug (URL path). */
export const CLIENT_TEXT_FILES = {
  'about-us': 'about',
  'our-story': 'our-story',
  'purpose-mission-vision': 'responsible-tourism',
  'hadzabe-datoga': 'cultural-experiences',
  'camping-safaris': 'camping-safaris',
  // December 2026 documents from the client.
  'our-safari-guides': 'our-guides',
  'our-safari-vehicles': 'our-safari-vehicles',
  'private-safaris': 'private-safaris',
  'luxury-safaris': 'luxury-safaris',
} as const;

export type ClientTextFile = keyof typeof CLIENT_TEXT_FILES;
export const CLIENT_TEXT_SLUGS: ReadonlySet<string> = new Set(Object.values(CLIENT_TEXT_FILES));

/** Title lines that end in a full stop (slogans), listed so they are headings rather than paragraphs. */
const EXTRA_HEADINGS = new Set([
  'Rooted in Tanzania. Driven by Purpose. Inspired by Discovery.',
  'Travel With Purpose. Leave a Positive Legacy.',
  'Our Identity. Our Promise.',
  'Knowledgeable. Experienced. Passionate. Proudly Tanzanian.',
  'Built for the African Wild. Designed Around Your Comfort.',
  'Your Journey. Your Pace. Your Tanzania.',
  'Experience Tanzania in Exceptional Comfort and Style',
]);

export const clientTextDir = new URL('../../../content/client/', import.meta.url);

/** Reads a source file as UTF-8, without a BOM, with \n line endings. */
export function readClientText(file: ClientTextFile, dir: URL = clientTextDir): string {
  return readFileSync(new URL(`${file}.md`, dir), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

const isHeading = (line: string) => !/[.:,;]$/.test(line.trim()) || EXTRA_HEADINGS.has(line.trim());

export interface ClientPage {
  slug: string;
  title: string;
  /** Draft: the opening sentences of the first full paragraph, unchanged (see metaFrom). */
  metaDescription: string;
  body: string;
}

/** Source text -> page title and structured body (see the format notes in shared/richText.ts). */
export function toClientPage(file: ClientTextFile, source: string): ClientPage {
  const blocks = source
    .split(/\n[ \t]*\n/)
    .map((b) => b.split('\n').filter((l) => l.trim() !== ''))
    .filter((b) => b.length > 0);
  const first = blocks.shift();
  if (!first) throw new Error(`${file}.md is empty`);
  const title = first[0]!.trim();
  if (first.length > 1) blocks.unshift(first.slice(1));

  const out: string[] = [];
  for (const lines of blocks) {
    if (lines.every((l) => l.startsWith('* '))) {
      out.push(lines.join('\n'));
    } else if (lines.length === 1 && isHeading(lines[0]!)) {
      out.push(`## ${lines[0]!.trim()}`);
    } else {
      for (const l of lines) {
        // A paragraph must not start with a structure marker, or the parser would change its meaning.
        if (/^\s*(#{2,3}\s|[-*]\s)/.test(l)) throw new Error(`${file}.md: paragraph line starts with a structure marker: ${l}`);
        out.push(l);
      }
    }
  }
  const body = out.join('\n\n');
  return { slug: CLIENT_TEXT_FILES[file], title, metaDescription: metaFrom(body), body };
}

/**
 * Meta description: whole sentences from the first full paragraph (100+ characters and not a label line
 * such as "Location: ...", so taglines and trip facts are skipped), unchanged, up to 200 characters.
 */
function metaFrom(body: string): string {
  // Skips label lines such as "Location: ..." or "Best combined with: ...".
  const firstPara = parseRichText(body).find((b) => b.type === 'p' && b.text.length >= 100 && !/^[A-Z][^.:]{0,30}:\s/.test(b.text));
  if (!firstPara || firstPara.type !== 'p') return '';
  const sentences = firstPara.text.split(/(?<=[.!?])\s+/);
  let meta = sentences[0]!;
  for (const s of sentences.slice(1)) {
    if (`${meta} ${s}`.length > 200) break;
    meta = `${meta} ${s}`;
  }
  return meta;
}

export function loadClientPages(dir: URL = clientTextDir): ClientPage[] {
  return (Object.keys(CLIENT_TEXT_FILES) as ClientTextFile[]).map((f) => toClientPage(f, readClientText(f, dir)));
}

/** Plain text as a visitor reads it: the title, then every heading, paragraph and list item. */
export function renderedPlainText(page: Pick<ClientPage, 'title' | 'body'>): string {
  const parts = [page.title];
  for (const b of parseRichText(page.body)) parts.push(...(b.type === 'ul' ? b.items : [b.text]));
  return parts.join('\n');
}
