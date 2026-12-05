import { Seo } from '@/components/Seo';
import { Img, allPhotos } from '@/components/ui/Img';

/** Credit fields written by scripts/fetch-photos.mjs into client/photos/credits.json. */
interface Credit {
  author: string;
  licence?: string;
  url?: string;
  title?: string;
  licenceUrl?: string;
  attribution?: string;
}

/**
 * Attribution for the photos used on the site. Credits are recorded per image in
 * client/photos/credits.json and copied into the photo manifest by `npm run images:photos`.
 */
export default function PhotoCreditsPage() {
  const credited = allPhotos()
    .filter(([, p]) => p.credit)
    .map(([src, p]) => [src, p.credit as Credit] as const);
  const hasShareAlike = credited.some(([, c]) => /BY-SA/i.test(c.licence ?? ''));
  return (
    <div className="container-page max-w-4xl py-12 md:py-16">
      <Seo title="Photo credits" description="Credits and licences for photographs used on the Hakuna Matata Tanzania website." />
      <h1 className="text-4xl md:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">
        We thank the photographers whose work appears on this site. Photos not listed here are our own or used under licences that do not require
        attribution.
      </p>
      {hasShareAlike && (
        <p className="mt-4 max-w-2xl text-ink-700" data-share-alike-note>
          The site shows resized versions of these photos. Resized versions of photos licensed under CC BY-SA are shared under the same licence as the
          original.
        </p>
      )}
      {credited.length === 0 ? (
        <p className="mt-10 rounded-xl border border-sand-200 bg-white p-6 text-ink-700" data-no-credits>
          No photos on the site currently require attribution.
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {credited.map(([src, c]) => (
            <li key={src} className="flex min-w-0 gap-4 rounded-xl border border-sand-200 bg-white p-4">
              <Img src={src} alt="" sizes="128px" className="aspect-[4/3] w-32 shrink-0 rounded-lg" />
              <div className="min-w-0 text-sm [overflow-wrap:anywhere]">
                {c.title && <p className="font-semibold break-words text-ink-900">{c.title}</p>}
                <p className="text-ink-700">Photo: {c.author}</p>
                {c.licence && (
                  <p className="text-ink-700">
                    Licence:{' '}
                    {c.licenceUrl ? (
                      <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer license" className="text-earth-700 underline">
                        {c.licence}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      c.licence
                    )}
                  </p>
                )}
                {c.url && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="break-all text-earth-700 underline">
                    Source<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {c.attribution && <p className="mt-2 text-xs break-words text-ink-700">{c.attribution}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
