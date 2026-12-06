import type { CompanyInfo } from '@/lib/types';

/**
 * Official trading name (confirmed by the client) and registration details. Registration number,
 * TIN, licence and registered address come from server env vars; unset ones show a visible
 * "to be confirmed" placeholder, never an invented value.
 */
export function CompanyDetails({ company, tone = 'light' }: { company: CompanyInfo | undefined; tone?: 'light' | 'dark' }) {
  const tbc = tone === 'dark' ? 'italic text-sand-300' : 'italic text-ink-500';
  const rows: [string, string | null | undefined][] = [
    ['Company registration no.', company?.registrationNumber],
    ['TIN', company?.tin],
    ['Tour operator licence', company?.licence],
    ['Registered address', company?.registeredAddress],
  ];
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1" data-company-details>
      <div className="flex gap-1.5">
        <dt>Trading name:</dt>
        <dd className="font-semibold">{company?.tradingName ?? 'HAKUNA MATATA TANZANIA'}</dd>
      </div>
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-1.5">
          <dt>{label}:</dt>
          <dd className={value ? undefined : tbc}>{value ?? 'to be confirmed'}</dd>
        </div>
      ))}
    </dl>
  );
}
