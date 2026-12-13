import { Link } from 'react-router-dom';
import type { SiteInfo } from '@/lib/types';
import { ContactDetails } from './ContactDetails';

export function StaticContactNotice({ message, info }: { message: string; info?: SiteInfo }) {
  return (
    <section className="container-page max-w-3xl py-14 md:py-20" aria-labelledby="static-contact-heading">
      <h2 id="static-contact-heading" className="text-3xl md:text-4xl">Contact us directly</h2>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">{message}</p>
      {info ? (
        <div className="mt-8">
          <ContactDetails info={info} />
        </div>
      ) : (
        <p className="mt-6 text-ink-700">
          Please see the <Link to="/contact" className="text-earth-700 underline">contact page</Link> for our details.
        </p>
      )}
    </section>
  );
}
