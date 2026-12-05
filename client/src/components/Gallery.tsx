import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import type { GalleryImage } from '@/lib/types';

/**
 * Photo grid with a keyboard-friendly lightbox built on the native modal <dialog>
 * (focus is trapped and Escape closes it). Left/Right arrows (and Home/End) move between photos;
 * focus returns to the thumbnail that opened it. Alt text comes from the database.
 */
export function Gallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const count = images.length;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  const open = (i: number, el: HTMLButtonElement) => {
    openerRef.current = el;
    setIndex(i);
  };
  const close = () => {
    setIndex(null);
    openerRef.current?.focus();
  };
  const go = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + count) % count));

  function onKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Home') setIndex(0);
    else if (e.key === 'End') setIndex(count - 1);
    else return;
    e.preventDefault();
  }

  const current = index === null ? null : images[index];
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {images.map((g, i) => (
          <li key={g.src} className={i === 0 && count > 2 ? 'col-span-2 row-span-2' : ''}>
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group relative block h-full w-full overflow-hidden rounded-xl focus-visible:ring-4 focus-visible:ring-sunset-400 focus-visible:outline-none"
              aria-label={`View photo ${i + 1} of ${count}: ${g.alt}`}
              data-gallery-thumb
            >
              <Img
                src={g.src}
                alt=""
                sizes={i === 0 ? '(min-width: 768px) 520px, 100vw' : '(min-width: 768px) 260px, 50vw'}
                className="aspect-[4/3] h-full w-full transition-transform duration-500 motion-safe:group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => index !== null && close()}
        onKeyDown={onKeyDown}
        aria-label={`${title} photos`}
        className="m-auto h-full max-h-none w-full max-w-none bg-ink-900/95 p-0 text-sand-50 backdrop:bg-ink-900/80"
        data-lightbox
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 p-3 md:p-4">
              <p aria-live="polite" className="text-sm text-sand-200" data-lightbox-counter>
                Photo {index! + 1} of {count}
              </p>
              <button type="button" onClick={close} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-50/10" aria-label="Close gallery">
                <X aria-hidden="true" />
              </button>
            </div>
            <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-3 pb-4 md:px-20">
              <Img key={current.src} src={current.src} alt={current.alt} sizes="100vw" priority className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain" />
              <figcaption className="text-center text-sand-100">{current.alt}</figcaption>
            </figure>
            {count > 1 && (
              <div className="flex justify-center gap-3 pb-5 md:pointer-events-none md:absolute md:inset-x-4 md:top-1/2 md:-translate-y-1/2 md:justify-between md:pb-0">
                <button type="button" onClick={() => go(-1)} className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-sand-50/15 hover:bg-sand-50/25" aria-label="Previous photo">
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-sand-50/15 hover:bg-sand-50/25" aria-label="Next photo">
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
