// While SHOW_DRAFT_LABELS is off (share mode, production), nothing in the public API says "to be
// confirmed", "placeholder", "TODO" and the like, and no bracketed draft notes are sent. Missing
// information is never invented: the draft sentence, list item, section or placeholder person is
// left out, and the client omits blocks that end up empty. Admin routes are not filtered.
import type { RequestHandler } from 'express';
import type { Env } from '../config/env.ts';

/** Draft wording. Bracketed text counts too, except markdown links ([text](url)). */
export const DRAFT_TEXT =
  /to be (?:confirmed|supplied|provided|written|added|replaced)|placeholder|\bTODO\b|sample review|needs client photo|awaiting confirmation|will be added|\[(?![^\]]*\]\()[^\]]*\]/i;

const LIST_ITEM = /^\s*(?:[-*+]|\d+\.)\s/;
const HEADING = /^\s*#{1,6}\s/;
/** Keys that never hold visitor-facing prose. */
const SKIP_KEYS = new Set(['slug', 'id', 'url', 'href', 'image', 'heroImage', 'coverImage', 'src', 'mapUrl', 'category']);

/** "[Draft]" marks real copy awaiting the client's review: the marker goes, the sentence stays. */
const DRAFT_MARKER = /\[Draft\]\s*/gi;

/** Text without its draft parts: whole list items, whole sentences, then empty headings. */
export function stripDraftText(input: string): string {
  const text = input.replace(DRAFT_MARKER, '');
  if (!DRAFT_TEXT.test(text)) return text;
  const blocks: string[] = [];
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n').filter((l) => !(LIST_ITEM.test(l) && DRAFT_TEXT.test(l)));
    let kept = lines.join('\n');
    if (DRAFT_TEXT.test(kept)) {
      kept = lines
        .map((line) => line.split(/(?<=[.!?:]|[.!?:]\])\s+/).filter((s) => !DRAFT_TEXT.test(s)).join(' '))
        .filter((l) => l.trim() !== '')
        .join('\n');
    }
    if (kept.trim()) blocks.push(kept.trim());
  }
  // A heading left with nothing under it (before the next heading or the end) goes too.
  const out = blocks.filter((b, i) => !(HEADING.test(b) && !b.includes('\n') && (i === blocks.length - 1 || HEADING.test(blocks[i + 1]!))));
  return out.join('\n\n');
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date);

/** Copy of `value` without draft text, placeholder people or "needs client photo" slots, at any depth. */
export function stripDrafts(value: unknown): unknown {
  if (typeof value === 'string') return stripDraftText(value);
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) {
      // Placeholder people (team members, sample reviews) are dropped. Pages and posts (with a slug) stay.
      if (isRecord(item) && item.isPlaceholder === true && !('slug' in item)) continue;
      const cleaned = stripDrafts(item);
      // A section whose body was all draft text goes with its heading.
      if (isRecord(item) && typeof item.body === 'string' && item.body.trim() && isRecord(cleaned) && cleaned.body === '') continue;
      if (typeof item === 'string' && item.trim() && cleaned === '') continue;
      out.push(cleaned);
    }
    return out;
  }
  if (isRecord(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      // Draft-only fields: the slots for client photos, and the flag that labels placeholder content.
      if (k === 'photoSlots' || k === 'isPlaceholder') continue;
      out[k] = SKIP_KEYS.has(k) ? v : stripDrafts(v);
    }
    return out;
  }
  return value;
}

export function hideDrafts(env: Env): RequestHandler {
  return (req, res, next) => {
    if (env.SHOW_DRAFT_LABELS || req.path.startsWith('/admin')) return next();
    const json = res.json.bind(res);
    res.json = (body: unknown) => json(stripDrafts(body));
    next();
  };
}
