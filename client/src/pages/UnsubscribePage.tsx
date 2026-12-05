import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { UNSUBSCRIBE_TOKEN } from '@shared/forms';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { ApiError, apiPost } from '@/lib/api';

/**
 * Unsubscribe confirmation. The email link only opens this page; the unsubscribe happens on a POST
 * when the reader presses the button, so link scanners and prefetchers cannot unsubscribe anyone.
 */
export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const valid = UNSUBSCRIBE_TOKEN.test(token);
  const [state, setState] = useState<{ status: 'idle' | 'busy' | 'done' | 'error'; message?: string }>({ status: 'idle' });

  async function unsubscribe() {
    setState({ status: 'busy' });
    try {
      const res = await apiPost<{ data: { message: string } }>('/newsletter/unsubscribe', { token });
      setState({ status: 'done', message: res.data.message });
    } catch (err) {
      setState({
        status: 'error',
        message:
          err instanceof ApiError && (err.status === 404 || err.status === 400)
            ? err.message
            : 'We could not process your request. Please try again.',
      });
    }
  }

  return (
    <div className="container-page max-w-2xl py-16 md:py-24">
      <Seo title="Unsubscribe" description="Unsubscribe from the Hakuna Matata Tanzania newsletter." noindex />
      <h1 className="text-4xl">Unsubscribe from our newsletter</h1>
      {!valid ? (
        <p role="alert" className="mt-6 text-ink-700">
          This unsubscribe link is not valid. Please use the full link from one of our emails, or{' '}
          <Link to="/contact" className="text-earth-700 underline">
            contact us
          </Link>{' '}
          and we will remove you.
        </p>
      ) : state.status === 'done' ? (
        <p role="status" className="mt-6 text-lg text-ink-900" data-unsubscribed>
          {state.message}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          <p className="text-ink-700">Press the button below to stop receiving our newsletter emails.</p>
          <Button onClick={unsubscribe} disabled={state.status === 'busy'}>
            {state.status === 'busy' ? 'Unsubscribing…' : 'Unsubscribe'}
          </Button>
          {state.status === 'error' && (
            <p role="alert" className="text-earth-700">
              {state.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
