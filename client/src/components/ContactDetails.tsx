import { Fragment } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Siren } from 'lucide-react';
import type { SiteInfo } from '@/lib/types';
import { site } from '@/config/site';
import { whatsappHref } from './WhatsAppButton';

/** Label for a contact detail that is not configured yet (development only: draft labels on). */
const Pending = ({ what }: { what: string }) => (
  <span className="text-ink-500 italic" data-placeholder>
    {what} to be confirmed
  </span>
);

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Each number as its own call link, separated by a bar. */
const PhoneLinks = ({ numbers }: { numbers: string[] }) => (
  <p>
    {numbers.map((n, i) => (
      <Fragment key={n}>
        {i > 0 && <span className="px-1.5 text-ink-500">|</span>}
        <a href={telHref(n)} className="whitespace-nowrap text-earth-700 underline">
          {n}
        </a>
      </Fragment>
    ))}
  </p>
);

/**
 * Email, phone, WhatsApp and office addresses with plain map links (no embedded maps). Unset details
 * are labelled while draft labels are on; otherwise their line is left out.
 */
export function ContactDetails({ info }: { info: SiteInfo }) {
  const labels = info.showDraftLabels;
  return (
    <div className="space-y-8">
      <ul className="space-y-4">
        {(info.email || labels) && (
        <li className="flex gap-3">
          <Mail aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink-900">{info.operationsEmail ? 'Trip enquiries and bookings' : 'Email'}</p>
            {info.email ? (
              <a href={`mailto:${info.email}`} className="break-all text-earth-700 underline">
                {info.email}
              </a>
            ) : (
              <Pending what="Email address" />
            )}
          </div>
        </li>
        )}
        {info.operationsEmail && (
        <li className="flex gap-3">
          <Mail aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink-900">Operations: confirmed trips and on-trip support</p>
            <a href={`mailto:${info.operationsEmail}`} className="break-all text-earth-700 underline">
              {info.operationsEmail}
            </a>
          </div>
        </li>
        )}
        {(info.phone || labels) && (
        <li className="flex gap-3">
          <Phone aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink-900">Telephone / WhatsApp</p>
            {info.phone ? (
              <PhoneLinks numbers={info.phones?.length ? info.phones : [info.phone]} />
            ) : (
              <Pending what="Phone number" />
            )}
          </div>
        </li>
        )}
        {(info.whatsapp || labels) && (
        <li className="flex gap-3">
          <MessageCircle aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink-900">WhatsApp</p>
            {info.whatsapp ? (
              <a
                href={whatsappHref(info.whatsapp, `Hello ${site.name}, I would like to ask about a trip.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-earth-700 underline"
              >
                Message us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Pending what="WhatsApp number" />
            )}
          </div>
        </li>
        )}
        {info.emergencyPhone && (
        <li className="flex gap-3">
          <Siren aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink-900">Emergency contact during travel</p>
            <p className="text-sm text-ink-700">For urgent operational assistance or emergencies during your journey in Tanzania.</p>
            <PhoneLinks numbers={info.emergencyPhones?.length ? info.emergencyPhones : [info.emergencyPhone]} />
          </div>
        </li>
        )}
      </ul>

      <div>
        <h2 className="text-2xl">Our offices</h2>
        <ul className="mt-4 space-y-4">
          {info.offices.map((o) => (
            <li key={o.city} className="flex gap-3">
              <MapPin aria-hidden="true" className="mt-1 shrink-0 text-acacia-700" size={20} />
              <div>
                <p className="font-semibold text-ink-900">
                  {o.city} <span className="font-normal text-ink-500">· {o.role}</span>
                </p>
                {o.address ? <p className="text-ink-700">{o.address}</p> : labels && <Pending what="Street address" />}
                {o.mapUrl && (
                  <a href={o.mapUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-earth-700 underline">
                    Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
