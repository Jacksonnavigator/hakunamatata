import { parseRichText } from '@shared/richText';

/**
 * Renders admin-entered long-form text (blog posts, legal pages) from the structured text format.
 * Every block becomes a React element with text children, so React escapes it: markup such as
 * <script> or onerror= in the body is displayed as inert text. There is no HTML injection path.
 */
export function RichText({ body, className = '' }: { body: string; className?: string }) {
  return (
    <div className={`space-y-5 text-lg text-ink-700 ${className}`}>
      {parseRichText(body).map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} id={b.id} className="scroll-mt-24 pt-4 text-3xl text-ink-900">
                {b.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} id={b.id} className="scroll-mt-24 pt-2 text-2xl text-ink-900">
                {b.text}
              </h3>
            );
          case 'ul':
            return (
              <ul key={i} className="list-disc space-y-2 pl-6">
                {b.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          default:
            return <p key={i}>{b.text}</p>;
        }
      })}
    </div>
  );
}
