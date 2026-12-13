import { Link } from 'react-router-dom';
import { Seo } from '@/components/Seo';

export function StaticUnavailablePage({ title, message }: { title: string; message: string }) {
  return (
    <div className="container-page max-w-3xl py-14 md:py-20">
      <Seo title={title} description={message} noindex />
      <h1 className="text-4xl md:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-ink-700">{message}</p>
      <p className="mt-6 text-ink-700">
        Please <Link to="/contact" className="text-earth-700 underline">contact us</Link> for assistance.
      </p>
    </div>
  );
}
