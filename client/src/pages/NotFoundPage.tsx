import { Seo } from '@/components/Seo';
import { ButtonLink } from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <section className="container-page py-28 text-center" data-page="not-found">
      <Seo title="Page not found" description="The page you were looking for could not be found." noindex />
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-4xl md:text-6xl">This trail goes nowhere.</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-ink-700">
        The page you were looking for has moved or never existed. Let us point you back to the plains.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <ButtonLink to="/">Back home</ButtonLink>
        <ButtonLink to="/safaris" variant="ghost">
          Browse safaris
        </ButtonLink>
      </div>
    </section>
  );
}
