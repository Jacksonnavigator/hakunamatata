import { paragraphs } from '@/lib/format';

/** Renders plain API text as paragraphs. Text is never injected as HTML. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 text-lg text-ink-700 ${className}`}>
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}
