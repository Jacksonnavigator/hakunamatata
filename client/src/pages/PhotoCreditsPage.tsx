import { Seo } from '@/components/Seo';
import { Img, allPhotos } from '@/components/ui/Img';

/**
 * Attribution for photos whose licence requires it. Credits are recorded per image in
 * client/photos/credits.json and copied into the photo manifest by `npm run images:photos`.
 */
export default function PhotoCreditsPage() {
  const credited = allPhotos().filter(([, p]) => p.credit);
  return (
    <div className="container-page max-w-4xl py-12 md:py-16">
      <Seo title="Photo credits" description="Credits and licences for photographs used on the Hakuna Matata Tanzania website." />
      <h1 className="text-4xl md:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">
        We thank the photographers whose work appears on this site. Photos not listed here are our own or used under licences that do not require
        attribution.
      </p>
      {credited.length === 0 ? (
        <p className="mt-10 rounded-xl border border-sand-200 bg-white p-6 text-ink-700" data-no-credits>
          No photos on the site currently require attribution.
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {credited.map(([src, p]) => (
            <li key={src} className="flex gap-4 rounded-xl border border-sand-200 bg-white p-4">
              <Img src={src} alt="" sizes="128px" className="aspect-[4/3] w-32 shrink-0 rounded-lg" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink-900">Photo: {p.credit!.author}</p>
                {p.credit!.licence && <p className="text-ink-700">Licence: {p.credit!.licence}</p>}
                {p.credit!.url && (
                  <a href={p.credit!.url} target="_blank" rel="noopener noreferrer" className="break-all text-earth-700 underline">
                    Source<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
