// Structured text format for admin-entered long-form content (blog posts, legal pages).
// Deliberately not Markdown or HTML: the body is parsed into plain-text blocks that the client
// renders as React elements, so any markup in the text (e.g. <script>, onerror=) stays inert text.
//
//   ## Heading            -> h2
//   ### Subheading        -> h3
//   - item / * item       -> bullet list (consecutive lines)
//   anything else         -> paragraph (blocks separated by blank lines; single newlines join)
//
// Self-contained (no imports) so both the Vite and Node builds can compile it.

export type RichBlock =
  | { type: 'h2' | 'h3'; text: string; id: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

/** URL-safe anchor id from heading text. */
export const anchorId = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'section';

export function parseRichText(body: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  const used = new Map<string, number>();
  const uniqueId = (text: string) => {
    const base = anchorId(text);
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };

  for (const chunk of body.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    let para: string[] = [];
    let list: string[] = [];
    const flush = () => {
      if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
      if (list.length) blocks.push({ type: 'ul', items: list });
      para = [];
      list = [];
    };
    for (const line of lines) {
      const heading = /^(#{2,3})\s+(.+)$/.exec(line);
      const item = /^[-*]\s+(.+)$/.exec(line);
      if (heading) {
        flush();
        const text = heading[2]!.trim();
        blocks.push({ type: heading[1] === '##' ? 'h2' : 'h3', text, id: uniqueId(text) });
      } else if (item) {
        if (para.length) {
          blocks.push({ type: 'p', text: para.join(' ') });
          para = [];
        }
        list.push(item[1]!.trim());
      } else {
        if (list.length) {
          blocks.push({ type: 'ul', items: list });
          list = [];
        }
        para.push(line);
      }
    }
    flush();
  }
  return blocks;
}

/** Plain text of a body (for search snippets and word counts). */
export const richTextPlain = (body: string): string =>
  parseRichText(body)
    .map((b) => (b.type === 'ul' ? b.items.join(' ') : b.text))
    .join(' ');

/** Minutes to read at ~220 words per minute, at least 1. */
export function readingMinutes(body: string): number {
  const words = richTextPlain(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
