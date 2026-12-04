interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
  id?: string;
}

export function SectionHeading({ eyebrow, title, intro, align = 'left', as: Tag = 'h2', id }: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : '';
  return (
    <header className={`max-w-2xl ${alignment}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Tag id={id} className={Tag === 'h1' ? 'text-4xl md:text-6xl' : 'text-3xl md:text-5xl'}>
        {title}
      </Tag>
      {intro && <p className="mt-5 text-lg text-ink-700">{intro}</p>}
    </header>
  );
}
