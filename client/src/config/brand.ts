// Confirmed brand facts (client brief) used site-wide in the header, footer and trust rows.
// Only facts on the confirmed list may appear here as real claims. Anything else is a
// placeholder and must be marked as one and listed in CONTENT_TODO.md.

/** Short trust badge for the header (text only). */
export const headerTrustBadge = { rating: '4.9 rating', detail: '2,400+ safaris' } as const;

/** Trust row under the home hero. */
export const trustFacts = [
  { id: 'local', label: '100% local', detail: 'Arusha · Dar es Salaam · Zanzibar' },
  { id: 'years', label: '15+ years', detail: 'Guiding in Tanzania' },
  { id: 'safaris', label: '2,400+ safaris', detail: 'Planned and guided' },
  { id: 'rating', label: '4.9 rating', detail: 'From our travellers' },
] as const;

/**
 * Credentials shown as text badges. Real logos are to be supplied by the client
 * (CONTENT_TODO.md); no other organisation's logos are used.
 */
export const credentials = [
  { id: 'support', name: '24/7 support', detail: 'Operations team on call during your trip' },
  { id: 'tanapa', name: 'TANAPA', detail: 'Tanzania National Parks partner' },
  { id: 'tato', name: 'TATO', detail: 'Tanzania Association of Tour Operators member' },
  { id: 'tripadvisor', name: 'TripAdvisor', detail: 'Certificate of Excellence' },
  { id: 'bcorp', name: 'B Corp aligned', detail: 'People and planet first' },
] as const;

/**
 * Placeholders that need the client's real content before launch (listed in CONTENT_TODO.md).
 * They render with a visible "placeholder" marker.
 */
export const placeholders = {
  /** Response-time promise for the closing CTA. Not a confirmed fact yet. */
  responsePromise: 'Tell us your ideas and a local expert will reply with a tailor-made itinerary within [response time to be confirmed].',
  /** "Talk to an expert" banner. */
  expert: { name: 'Expert name to be confirmed', role: 'Travel expert, Arusha office', image: '/images/pages/about.svg' },
} as const;
