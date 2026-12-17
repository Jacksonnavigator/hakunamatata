import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { paragraphs } from '@/lib/format';

interface Item {
  question: string;
  answer: string;
}

/**
 * Accessible accordion (WAI-ARIA pattern): each header is a real <button> inside a heading, with
 * aria-expanded and aria-controls, so it works with Tab, Enter and Space. Panels are labelled
 * regions; collapsed panels use `hidden` so they are removed from the accessibility tree.
 */
export function Accordion({ id, items, headingLevel = 3 }: { id: string; items: Item[]; headingLevel?: 2 | 3 }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white">
      {items.map((item, i) => {
        const btn = `${id}-q${i}`;
        const panel = `${id}-a${i}`;
        const expanded = open.has(i);
        return (
          <div key={btn}>
            <H className="!font-sans text-base">
              <button
                type="button"
                id={btn}
                aria-expanded={expanded}
                aria-controls={panel}
                onClick={() => toggle(i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink-900 hover:bg-sand-50"
              >
                <span>{item.question}</span>
                <ChevronDown aria-hidden="true" size={20} className={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>
            </H>
            <div id={panel} role="region" aria-labelledby={btn} hidden={!expanded} className="space-y-3 px-5 pb-5 text-ink-700">
              {paragraphs(item.answer).map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
