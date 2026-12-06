// Page copy used while prices are hidden (SHOW_PRICES unset or false). The site then works as a
// quote-request site: no amounts, currencies, estimates or deposits in any page text or metadata.
// DRAFT wording (client feedback pass, see CONTENT_TODO.md).
import type { PageContent } from './pages.ts';

type Override = Partial<Pick<PageContent, 'metaTitle' | 'metaDescription' | 'intro' | 'title' | 'eyebrow'>>;

/** Pages that are not public in quote mode. */
export const HIDDEN_IN_QUOTE_MODE = new Set(['rate-guide']);

const overrides: Record<string, Override> = {
  home: {
    metaDescription:
      'Locally owned Tanzania safaris, Kilimanjaro climbs and Zanzibar holidays. All 22 national parks plus Ngorongoro, with clear, itemised quotes.',
  },
  safaris: {
    metaDescription: 'Browse Tanzania safaris by park, length and travel style, and request a tailored quote.',
    intro: 'Filter by park, trip length and travel style. Every itinerary can be tailored.',
  },
  kilimanjaro: {
    metaTitle: 'Climb Kilimanjaro | Routes | Hakuna Matata Tanzania',
  },
  'plan-my-safari': {
    metaDescription: 'Tell us your dates, interests and comfort level and our team will send a tailored quote for your Tanzania trip.',
    intro: 'Tell us when you want to travel and what you love. Our team will reply with a tailored quote.',
  },
  book: {
    metaTitle: 'Request a Quote | Hakuna Matata Tanzania',
    metaDescription: 'Choose a trip, your start date and travellers to request a quote. Nothing is booked or paid until you accept it.',
    eyebrow: 'Request a quote',
    title: 'Request a quote',
    intro: 'Choose your trip, start date and travellers. Our team checks availability and replies with a tailored quote.',
  },
};

/** FAQ answers about money, replaced in quote mode (questions matched exactly). */
const faqAnswers: Record<string, { question: string; answer: string } | null> = {
  'How do I book a trip?': {
    question: 'How do I book a trip?',
    answer: 'Choose a tour and request a quote, or use Plan My Safari for a tailor-made trip. Our team confirms availability and sends a tailored quote.',
  },
  'Is a deposit required?': {
    question: 'How do I confirm my trip?',
    answer: 'Your tailored quote explains how to confirm your trip and when payments are due. See our cancellation policy for details.',
  },
  'Which currency are prices in?': null,
};

export function quoteModePage(page: PageContent): PageContent {
  const out: PageContent = { ...page, ...overrides[page.slug] };
  if (page.faqGroups) {
    out.faqGroups = page.faqGroups.map((g) => ({
      ...g,
      items: g.items.flatMap((item) => {
        if (!Object.hasOwn(faqAnswers, item.question)) return [item];
        const replacement = faqAnswers[item.question];
        return replacement ? [replacement] : [];
      }),
    }));
  }
  return out;
}
