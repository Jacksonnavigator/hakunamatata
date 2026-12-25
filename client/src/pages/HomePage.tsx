import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Binoculars,
  CalendarCheck,
  Camera,
  CarFront,
  Clock,
  Compass,
  Facebook,
  HeartPulse,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
  PlayCircle,
  ReceiptText,
  ShieldCheck,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { HomeStory } from '@/components/home/HomeStory';
import { HeroPreload, Img, withStandIns } from '@/components/ui/Img';
import { QueryState, CardGridSkeleton } from '@/components/QueryState';
import { successRateLabel } from '@/components/cards';
import { BlogCard } from '@/components/BlogCard';
import { Testimonials } from '@/components/Testimonials';
import { ButtonLink } from '@/components/ui/Button';
import { whatsappHref } from '@/components/WhatsAppButton';
import { SNAP_ITEM, SNAP_ROW } from '@/components/ui/snapRow';
import { UNDER_HEADER, UNDER_HEADER_PAD, useHeaderOverlay } from '@/components/layout/headerOverlay';
import { useMainNav } from '@/components/layout/useMainNav';
import { DAY_TRIPS_PATH, primaryCta } from '@/config/navigation';
import { credentials, placeholders, trustFacts } from '@/config/brand';
import { site } from '@/config/site';
import { useBlogList, useDraftLabels, usePage, useParks, useRoutes, useSiteInfo, useTestimonials, useTours } from '@/hooks/queries';
import { monthLabel, plannerHref, upcomingMonths, type PlannerInterest } from '@/lib/planPrefill';
import { categoryLabel, circuitLabel, formatDays, formatUsd, parkTypeLabel, styleLabel } from '@/lib/format';
import { useMounted } from '@/hooks/useMounted';
import type { HomeBlocks, HomeCard, PageContent, ParkSummary, RouteSummary, TourSummary } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  local: MapPin,
  years: CalendarCheck,
  safaris: Binoculars,
  rating: Star,
  vehicle: CarFront,
  guide: Compass,
  fees: ReceiptText,
  medical: HeartPulse,
  planet: Leaf,
};
const iconFor = (key: string) => ICONS[key] ?? ShieldCheck;

export default function HomePage() {
  const page = usePage('home');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <HomeHero content={content} />
          {content.home && <HomeSections blocks={content.home} />}
        </>
      )}
    </QueryState>
  );
}

// ---------------------------------------------------------------- front-page directory
// The client asked for every important page to be visible from Home (as on the reference sites):
// trip types, featured trips, parks, Kilimanjaro routes and the About pages each get a card section.
// Built from the navigation, so every menu destination stays one visible click from Home
// (checked by scripts/e2e-nav.mjs).

const PAGE_TEXT: Record<string, string> = {
  '/northern-circuit': 'Serengeti, Ngorongoro, Tarangire and Lake Manyara: the classic safari parks, reached from Arusha.',
  '/southern-circuit': 'Nyerere, Ruaha and Mikumi: big, wild and quiet, with boat and walking safaris.',
  [DAY_TRIPS_PATH]: 'One-day safaris when time is short, from the Ngorongoro Crater to Tarangire.',
  '/camping-safaris': 'Basic camping in the northern parks: your own dome tent, a dedicated safari cook and nights under the African sky.',
  '/cultural-experiences': 'Meet the Hadzabe and Datoga communities of Lake Eyasi, as a day trip or an overnight stay on your safari.',
  '/kilimanjaro': "Climb Africa's highest mountain on one of five routes to Uhuru Peak, 5,895m.",
  '/zanzibar': 'Stone Town, spice farms, coral reefs and white beaches, on their own or after a safari.',
  '/tailor-made': 'Your dates, budget and interests: we plan a private trip around you.',
  '/about': 'A proudly Tanzanian-owned and licensed safari company, with offices in Arusha, Dar es Salaam and Zanzibar.',
  '/our-story': 'Rooted in Tanzania. Inspired by its people, nature and heritage.',
  '/why-us': 'What travelling with us includes, from the guides and vehicles to itemised park fees.',
  '/our-guides': 'Full-time Tanzanian naturalist guides, trained in wilderness first aid.',
  '/our-safari-vehicles': 'Extended Land Cruisers with a window seat for everyone and a pop-up roof.',
  '/responsible-tourism': 'Our purpose, mission and vision: travel with purpose, and leave a positive legacy for Tanzania.',
};

const PAGE_IMAGE: Record<string, string> = {
  '/northern-circuit': '/images/pages/northern-circuit.svg',
  '/southern-circuit': '/images/pages/southern-circuit.svg',
  [DAY_TRIPS_PATH]: '/images/pages/safaris.svg',
  '/camping-safaris': '/images/pages/camping-safaris.svg',
  '/cultural-experiences': '/images/pages/cultural-experiences.svg',
  '/kilimanjaro': '/images/pages/kilimanjaro.svg',
  '/zanzibar': '/images/pages/zanzibar.svg',
  '/tailor-made': '/images/pages/tailor-made.svg',
  '/about': '/images/pages/about.svg',
  '/our-story': '/images/pages/our-story.svg',
  '/why-us': '/images/pages/why-us.svg',
  '/our-guides': '/images/pages/our-guides.svg',
  '/our-safari-vehicles': '/images/pages/our-safari-vehicles.svg',
  '/responsible-tourism': '/images/pages/responsible-tourism.svg',
};

type PageLink = { label: string; to: string };

/** Photo card with a title, one sentence and a "Read more" cue; the whole card is one link. */
function PageCard({ link, trip = false, index = 0 }: { link: PageLink; trip?: boolean; index?: number }) {
  if (trip) {
    return (
      <Link
        to={link.to}
        className="group grid h-full overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_12px_30px_rgba(47,32,12,0.12)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth-700 sm:grid-cols-2"
      >
        <span className="relative block min-h-52 overflow-hidden bg-black sm:min-h-[18rem]">
          <Img
            src={PAGE_IMAGE[link.to] ?? '/images/pages/home.svg'}
            alt=""
            sizes="(min-width: 768px) 25vw, 82vw"
            deferred
            className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
          />
        </span>
        <span className="flex flex-col p-6 sm:p-7">
          <span className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-earth-700"><span>Explore Tanzania</span><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></span>
          <span className="mt-5 block text-2xl font-semibold leading-tight tracking-tight text-ink-900">{link.label}</span>
          {PAGE_TEXT[link.to] && <span className="mt-3 block text-sm leading-relaxed text-ink-700">{PAGE_TEXT[link.to]}</span>}
          <span className="mt-auto flex items-center gap-3 pt-6 text-sm font-semibold text-earth-700"><span>Explore this trip</span><ArrowRight aria-hidden="true" size={18} className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
        </span>
      </Link>
    );
  }
  return (
    <Link
      to={link.to}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow hover:shadow-[0_22px_45px_-20px_rgb(31_26_20/0.45)] focus-visible:ring-2 focus-visible:ring-sunset-500 focus-visible:outline-none"
    >
      <span className="block overflow-hidden">
        <Img
          src={PAGE_IMAGE[link.to] ?? '/images/pages/home.svg'}
          alt=""
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 80vw"
          deferred
          className="aspect-[16/10] w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
        />
      </span>
      <span className="flex flex-1 flex-col p-5">
        <span className="text-xl font-semibold text-acacia-900 group-hover:text-earth-700">{link.label}</span>
        {PAGE_TEXT[link.to] && <span className="mt-2 block text-ink-700">{PAGE_TEXT[link.to]}</span>}
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-earth-700">
          Read more <ArrowRight aria-hidden="true" size={15} className="transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

function CardSection({ id, title, intro, links, tone = 'plain', actions = [] }: { id: string; title: string; intro: string; links: PageLink[]; tone?: 'plain' | 'sand'; actions?: PageLink[] }) {
  if (links.length === 0) return null;
  return (
    <section aria-labelledby={id} className={`py-14 md:py-24 ${id === 'trip-types-heading' ? 'bg-white' : tone === 'sand' ? 'bg-sand-100' : ''}`} data-explore>
      <div className="container-page">
        <SectionTitle id={id} title={title} intro={intro} />
        <ul className={id === 'trip-types-heading' ? `mt-10 grid gap-6 md:grid-cols-2 ${SNAP_ROW}` : `mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 ${SNAP_ROW}`}>
          {links.map((l, index) => (
            <li key={l.to} className={SNAP_ITEM}>
              <PageCard link={l} trip={id === 'trip-types-heading'} index={index} />
            </li>
          ))}
        </ul>
        {actions.length > 0 && (
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {actions.map((a, i) => (
              <ButtonLink key={a.to} to={a.to} size="lg" variant={i === 0 ? 'primary' : 'secondary'}>
                {a.label}
              </ButtonLink>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Every way to travel with us: the safari menu, Kilimanjaro, Zanzibar and tailor-made. */
function TripTypes() {
  const { items } = useMainNav();
  const safari = items.find((i) => i.to === '/safaris');
  const links: PageLink[] = [
    ...(safari?.mega?.links ?? []).filter((l) => l.to !== '/safaris' && l.to !== '/peoples-of-tanzania'),
    ...items.filter((i) => ['/kilimanjaro', '/zanzibar', '/tailor-made'].includes(i.to)),
  ].map((l) => ({ label: l.label, to: l.to }));
  return (
    <CardSection
      id="trip-types-heading"
      title="Choose your kind of trip"
      intro="Safaris across Tanzania's circuits, Kilimanjaro climbs, Zanzibar and trips planned around you."
      links={links}
      actions={[...(safari ? [{ label: 'See all safaris', to: '/safaris' }] : []), primaryCta]}
    />
  );
}

/** The About menu as cards: who we are, our guides, vehicles and approach. */
function AboutCards() {
  const { items } = useMainNav();
  const about = items.find((i) => i.to === '/about');
  const links = (about?.mega?.links ?? (about ? [about] : [])).map((l) => ({ label: l.label, to: l.to }));
  return (
    <CardSection
      id="about-cards-heading"
      title="Get to know us"
      intro="The people, vehicles and values behind every Hakuna Matata trip."
      links={links}
      tone="sand"
    />
  );
}

function HomeParkCard({ park }: { park: ParkSummary }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_18px_40px_-30px_rgb(0_0_0/0.4)] focus-within:ring-2 focus-within:ring-earth-700">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img src={park.heroImage} alt="" sizes="(min-width: 1024px) 300px, (min-width: 768px) 50vw, 82vw" deferred className="h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105" />
        {park.unescoSite && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-acacia-900">UNESCO World Heritage</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-earth-700">{circuitLabel[park.circuit]} · {parkTypeLabel[park.type]}</p>
        <h3 className="mt-3 text-2xl leading-tight"><Link to={`/parks/${park.slug}`} className="after:absolute after:inset-0 focus:outline-none">{park.name}</Link></h3>
        <p className="mt-2 mb-5 line-clamp-3 text-sm leading-relaxed text-ink-700">{park.summary}</p>
        <span className="mt-auto flex items-center justify-between gap-3 border-t border-sand-200 pt-4 text-sm font-semibold text-earth-700"><span>Explore park</span><ArrowRight aria-hidden="true" size={18} className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
      </div>
    </article>
  );
}

function ParksPreview() {
  const parks = useParks();
  const shown = parks.data?.data.slice(0, 8);
  return (
    <section aria-labelledby="parks-heading" className="bg-white py-14 md:py-24" data-explore>
      <div className="container-page">
        <SectionTitle id="parks-heading" title="Tanzania's national parks" intro="From the Serengeti to the chimpanzee forests of the west: what lives where, and the best months to go." />
        <div className="mt-10">
          {shown ? (
            <ul aria-label="National parks" className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-4 ${SNAP_ROW}`}>
              {shown.map((p) => (
                <li key={p.slug} className={SNAP_ITEM}>
                  <HomeParkCard park={p} />
                </li>
              ))}
            </ul>
          ) : (
            <CardGridSkeleton count={4} />
          )}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink to="/parks" size="lg" variant="secondary">
            All national parks
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function HomeRouteCard({ route }: { route: RouteSummary }) {
  const days = route.minDays === route.maxDays ? formatDays(route.minDays) : `${route.minDays}–${route.maxDays} days`;
  const success = successRateLabel(route);
  return (
    <article className="group relative flex items-center gap-4 border-b border-black/15 py-5 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-earth-700">
      <div className="min-w-0 flex-1">
        <h3 className="text-xl leading-tight"><Link to={`/kilimanjaro/routes/${route.slug}`} className="after:absolute after:inset-0 focus:outline-none">{route.name}</Link></h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-700">{route.summary}</p>
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <div><dt className="sr-only">Duration</dt><dd className="font-semibold text-earth-700">{days}</dd></div>
          <div><dt className="sr-only">Difficulty</dt><dd className="text-ink-700">Difficulty {route.difficulty}/5</dd></div>
          {success && <div><dt className="sr-only">Success</dt><dd className="text-ink-700">Success {success}</dd></div>}
        </dl>
      </div>
      <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/25 text-acacia-900 transition-colors group-hover:bg-sunset-400 group-hover:text-ink-900"><ArrowRight size={18} /></span>
    </article>
  );
}

function RoutesPreview() {
  const routes = useRoutes();
  return (
    <section aria-labelledby="routes-heading" className="bg-[#f8f5ed] py-14 md:py-24" data-explore>
      <div className="container-page">
        <SectionTitle id="routes-heading" title="Kilimanjaro routes" intro="Five ways to Uhuru Peak. Compare the length, scenery and difficulty, and we will help you choose." />
        <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white">
            <Img src="/images/pages/kilimanjaro.svg" alt="" sizes="(min-width: 1024px) 45vw, 100vw" deferred className="aspect-[4/3] w-full lg:aspect-auto lg:min-h-[24rem] lg:flex-1" />
            <div className="p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-earth-700">The roof of Africa</p>
              <p className="mt-3 text-3xl font-semibold leading-tight text-ink-900 md:text-4xl">Your journey to Uhuru Peak</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-700">Explore the routes and choose the climb that suits your pace and plans.</p>
            </div>
          </div>
          {routes.data ? (
            <ul aria-label="Kilimanjaro routes" className="border-t border-black/15">
              {routes.data.data.map((r) => (
                <li key={r.slug}>
                  <HomeRouteCard route={r} />
                </li>
              ))}
            </ul>
          ) : (
            <CardGridSkeleton count={3} />
          )}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink to="/kilimanjaro" size="lg" variant="secondary">
            Climbing Kilimanjaro
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function HomeSections({ blocks }: { blocks: HomeBlocks }) {
  return (
    <>
      <IntroPillars blocks={blocks} />
      {blocks.story && <HomeStory story={blocks.story} />}
      <TripTypes />
      <PopularAdventures heading={blocks.adventures.heading} intro={blocks.adventures.intro} />
      <ParksPreview />
      <RoutesPreview />
      <WhyUs heading={blocks.why.heading} items={blocks.why.items} />
      <AboutCards />
      <ExpertBanner heading={blocks.expert.heading} body={blocks.expert.body} />
      <MatchCards heading={blocks.match.heading} items={blocks.match.items} />
      <Credentials heading={blocks.credentials.heading} note={blocks.credentials.note} />
      <Reviews />
      <Stories heading={blocks.stories.heading} intro={blocks.stories.intro} />
      <Social heading={blocks.social.heading} intro={blocks.social.intro} />
      <ClosingCta heading={blocks.closing.heading} />
    </>
  );
}

/** Centred section heading with a short accent rule. */
function SectionTitle({ id, title, intro, tone = 'dark' }: { id: string; title: string; intro?: string; tone?: 'dark' | 'light' }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 id={id} className={`text-3xl md:text-5xl ${tone === 'light' ? '!text-sand-50' : ''}`}>
        {title}
      </h2>
      <span aria-hidden="true" className="mx-auto mt-5 block h-0.5 w-12 rounded bg-sunset-400" />
      {intro && <p className={`mt-5 text-lg ${tone === 'light' ? 'text-sand-200' : 'text-ink-700'}`}>{intro}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- hero

function HomeHero({ content }: { content: PageContent }) {
  useHeaderOverlay();
  return (
    <section aria-labelledby="home-title" className={`relative isolate overflow-hidden bg-black text-sand-50 ${UNDER_HEADER}`}>
      <HeroPreload src={content.heroImage} />
      <Img src={content.heroImage} alt="" priority className="absolute inset-0 -z-10 h-full w-full object-[70%_50%]" />
      <div
        className={`container-page grid items-center gap-10 pb-12 ${UNDER_HEADER_PAD} md:min-h-[44rem] lg:min-h-[min(52rem,100svh)] lg:grid-cols-[1fr_24rem] lg:gap-16`}
      >
        <div className="max-w-2xl pt-8 lg:pt-0">
          <p className="eyebrow mb-5 !text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.8)]">{content.eyebrow}</p>
          <h1 id="home-title" className="text-5xl leading-[1.2] !text-sand-50 [text-shadow:0_2px_18px_rgb(0_0_0/0.7)] sm:text-6xl lg:text-7xl">
            {content.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg font-medium text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.75)] md:text-xl">{content.intro}</p>
        </div>
        {content.home && <HeroPlanner heading={content.home.planner.heading} note={content.home.planner.note} />}
      </div>
      {/* Trust row: confirmed brand facts only. */}
      <div className="border-b border-sand-200 bg-white text-ink-900">
        <ul className="container-page grid grid-cols-2 gap-x-6 gap-y-4 py-5 text-sm lg:grid-cols-4 lg:py-6" aria-label="Why travellers choose us">
          {trustFacts.map((f) => {
            const Icon = iconFor(f.id);
            return (
              <li key={f.id} className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand-100 text-earth-700">
                  <Icon aria-hidden="true" size={20} />
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-ink-900">{f.label}</span>
                  <span className="text-ink-700">{f.detail}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const PLANNER_TABS: { id: PlannerInterest; label: string; Icon: LucideIcon }[] = [
  { id: 'SAFARI', label: 'Safari', Icon: Binoculars },
  { id: 'KILIMANJARO', label: 'Kilimanjaro', Icon: Mountain },
];

/** Compact planner: interest switch + month, opening Plan My Safari prefilled. */
function HeroPlanner({ heading, note }: { heading: string; note: string }) {
  const navigate = useNavigate();
  // Months start from the build date in the prerendered HTML and the hydration render, then from the
  // visitor's date after mount (keeping the chosen month if it is still offered).
  const mounted = useMounted();
  const months = useMemo(() => upcomingMonths(18, mounted ? new Date() : new Date(__BUILD_TIME__)), [mounted]);
  const [interest, setInterest] = useState<PlannerInterest>('SAFARI');
  const [month, setMonth] = useState(months[1] ?? months[0] ?? '');
  useEffect(() => {
    if (!months.includes(month)) setMonth(months[1] ?? months[0] ?? '');
  }, [months, month]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(plannerHref(interest, month));
  };

  return (
    <form
      onSubmit={submit}
      aria-labelledby="planner-heading"
      data-hero-planner
      className="w-full rounded-3xl bg-sand-50 p-6 text-ink-900 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.6)] sm:p-7"
    >
      <h2 id="planner-heading" className="font-sans text-base font-semibold text-acacia-900">
        {heading}
      </h2>
      <div role="group" aria-label="Trip type" className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-sand-200/70 p-1">
        {PLANNER_TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={interest === id}
            data-planner-tab={id}
            onClick={() => setInterest(id)}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors ${
              interest === id ? 'bg-white text-acacia-900 shadow-sm' : 'text-ink-700 hover:text-acacia-900'
            }`}
          >
            <Icon aria-hidden="true" size={17} /> {label}
          </button>
        ))}
      </div>
      <label htmlFor="planner-month" className="mt-5 block text-sm font-medium text-ink-700">
        When would you like to go?
      </label>
      <select
        id="planner-month"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        className="mt-2 h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-ink-900"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sunset-400 font-semibold text-ink-900 transition-colors hover:bg-sunset-300"
      >
        Design my trip <ArrowRight aria-hidden="true" size={18} />
      </button>
      <p className="mt-3 text-center text-sm text-ink-500">{note}</p>
    </form>
  );
}

// ---------------------------------------------------------------- intro + pillars

function IntroPillars({ blocks }: { blocks: HomeBlocks }) {
  return (
    <section aria-labelledby="intro-heading" className="container-page py-14 md:py-28">
      <SectionTitle id="intro-heading" title={blocks.intro.heading} intro={blocks.intro.body} />
      <ul aria-label="Ways to travel" className={`mt-8 grid gap-4 md:mt-14 md:grid-cols-2 md:gap-6 ${SNAP_ROW}`}>
        {blocks.pillars.map((p) => (
          <li key={p.id} className={SNAP_ITEM}>
            <Link
              to={p.to}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white text-center shadow-[0_18px_40px_-30px_rgb(0_0_0/0.4)] ring-sunset-400 focus-visible:ring-4 focus-visible:outline-none"
            >
              <Img
                src={p.image}
                alt=""
                sizes="(min-width: 768px) 50vw, 82vw"
                deferred
                className="aspect-[4/3] w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
              />
              <span className="flex flex-1 flex-col items-center gap-5 p-6 md:p-8">
              <span>
                <span className="block text-3xl font-semibold text-ink-900 md:text-4xl">{p.title}</span>
                <span className="mt-2 block text-ink-700">{p.tagline}</span>
              </span>
              <span className="inline-flex items-center gap-2 mt-auto rounded-full bg-sunset-400 px-5 py-2.5 font-semibold text-ink-900 transition-colors group-hover:bg-sunset-300">
                Discover now <ArrowRight aria-hidden="true" size={17} />
              </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------- why us (scroll-snap row)

/** Horizontal scroll-snap row with previous/next buttons. Native scrolling; no autoplay. */
function Scroller({ label, children, tone = 'dark' }: { label: string; children: ReactNode; tone?: 'dark' | 'light' }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth * 0.8;
    el.scrollBy({ left: dir * (step + 24), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const btn = `inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
    tone === 'light' ? 'border-sand-50/40 text-sand-50 hover:bg-sand-50/10' : 'border-acacia-800/30 text-acacia-900 hover:bg-sand-100'
  }`;
  return (
    <div>
      <ul
        ref={ref}
        aria-label={label}
        tabIndex={0}
        // scroll-padding matches the side padding, so the first card already sits on its snap point
        // and the browser does not scroll the row at load. No scroll-smooth: Chrome smooth-scrolled
        // that snap at load, which counts as a scroll and stopped LCP reporting on Home (the buttons
        // above pass behavior: 'smooth' themselves).
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] focus-visible:outline-2 md:-mx-8 md:scroll-px-8 md:px-8 xl:mx-0 xl:scroll-px-0 xl:px-0"
      >
        {children}
      </ul>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className={btn} aria-label={`Previous: ${label}`} onClick={() => scroll(-1)}>
          <ArrowLeft aria-hidden="true" size={18} />
        </button>
        <button type="button" className={btn} aria-label={`Next: ${label}`} onClick={() => scroll(1)}>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}

function WhyUs({ heading, items }: { heading: string; items: HomeCard[] }) {
  return (
    <section aria-labelledby="why-heading" className="bg-white py-20 md:py-28">
      <div className="container-page">
        <SectionTitle id="why-heading" title={heading} />
        <div className="mt-8 md:mt-12">
          <Scroller label="Reasons to travel with us">
            {items.map((item) => {
              const Icon = iconFor(item.icon);
              return (
                <li key={item.title} className="relative flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white sm:w-[46%] lg:w-[calc((100%-4.5rem)/4)]">
                  {item.image && <Img src={item.image} alt="" sizes="(min-width: 1024px) 300px, 78vw" deferred className="aspect-[4/3] w-full" />}
                  <span className="absolute left-4 top-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-earth-700 shadow-sm">
                    <Icon aria-hidden="true" size={24} />
                  </span>
                  <span className="block p-6">
                    <h3 className="text-2xl">{item.title}</h3>
                    <p className="mt-2 text-ink-700">{item.body}</p>
                  </span>
                </li>
              );
            })}
          </Scroller>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- popular adventures

const TRIP_TABS = [
  { id: 'all', label: 'All', categories: null },
  { id: 'safari', label: 'Safari', categories: ['SAFARI', 'COMBO'] },
  { id: 'kilimanjaro', label: 'Kilimanjaro', categories: ['KILIMANJARO'] },
  { id: 'zanzibar', label: 'Zanzibar', categories: ['ZANZIBAR', 'COMBO'] },
] as const;
type TripTab = (typeof TRIP_TABS)[number]['id'];
const VIEW_ALL: Record<TripTab, string> = {
  all: '/safaris',
  safari: '/safaris?category=SAFARI',
  kilimanjaro: '/safaris?category=KILIMANJARO',
  zanzibar: '/safaris?category=ZANZIBAR',
};

/** Tabs filter the published trips client-side, without a reload, and sync to ?trips= in the URL. */
function filterTrips(tours: TourSummary[], tab: TripTab): TourSummary[] {
  const t = TRIP_TABS.find((x) => x.id === tab);
  return !t || !t.categories ? tours : tours.filter((tour) => (t.categories as readonly string[]).includes(tour.category));
}

function AdventureCard({ tour, featured = false }: { tour: TourSummary; featured?: boolean }) {
  if (featured) {
    return (
      <article data-trip-card={tour.category} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_18px_40px_-30px_rgb(0_0_0/0.4)] focus-within:ring-2 focus-within:ring-earth-700">
        <div className="relative min-h-[16rem] flex-1 overflow-hidden">
          <Img src={withStandIns(tour.heroImage, tour)} alt="" sizes="(min-width: 768px) 50vw, 100vw" deferred className="absolute inset-0 h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105" />
        </div>
        <div className="p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-earth-700">{categoryLabel[tour.category]} · {styleLabel[tour.style]} · {formatDays(tour.durationDays)}</p>
        <h3 className="mt-3 text-3xl leading-tight md:text-4xl"><Link to={`/safaris/${tour.slug}`} className="after:absolute after:inset-0 focus:outline-none">{tour.title}</Link></h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-700">{tour.summary}</p>
        <p className="mt-4 text-sm font-semibold text-ink-900">{tour.fromPriceUsd !== undefined ? `From ${formatUsd(tour.fromPriceUsd)} per person${tour.priceConfirmed ? '' : ' (indicative)'}` : 'Tailor-made quote'}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-earth-700">Explore this trip <ArrowRight aria-hidden="true" size={17} className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
        </div>
      </article>
    );
  }
  return (
    <article data-trip-card={tour.category} className="group relative flex h-full min-h-[12rem] gap-4 border-b border-black/20 pb-5 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-earth-700 sm:gap-6">
      <div className="relative w-[40%] shrink-0 overflow-hidden rounded-xl bg-sand-200">
        <Img src={withStandIns(tour.heroImage, tour)} alt="" sizes="(min-width: 768px) 20vw, 40vw" deferred className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col py-1">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-earth-700">{categoryLabel[tour.category]} · {styleLabel[tour.style]}</p>
        <h3 className="mt-2 text-xl leading-tight"><Link to={`/safaris/${tour.slug}`} className="after:absolute after:inset-0 focus:outline-none">{tour.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">{tour.summary}</p>
        <p className="mt-2 inline-flex items-center gap-1 text-sm text-ink-700"><Clock aria-hidden="true" size={15} />{formatDays(tour.durationDays)}{tour.fromPriceUsd !== undefined ? ` · From ${formatUsd(tour.fromPriceUsd)} per person${tour.priceConfirmed ? '' : ' (indicative)'}` : ''}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-3 text-sm font-semibold text-earth-700">Explore <ArrowRight aria-hidden="true" size={16} className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
      </div>
    </article>
  );
}

function PopularAdventures({ heading, intro }: { heading: string; intro: string }) {
  const [params, setParams] = useSearchParams();
  const raw = params.get('trips');
  const tab: TripTab = TRIP_TABS.some((t) => t.id === raw) ? (raw as TripTab) : 'all';
  const tours = useTours({ limit: 24 });
  const shown = tours.data ? filterTrips(tours.data.data, tab).slice(0, 8) : null;

  const select = (id: TripTab) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('trips');
    else next.set('trips', id);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <section aria-labelledby="adventures-heading" className="bg-[#f8f5ed] py-14 md:py-28">
      <div className="container-page">
        <SectionTitle id="adventures-heading" title={heading} intro={intro} />
        <div role="group" aria-label="Filter trips" className="mx-auto mt-10 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-black/10">
          {TRIP_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              data-trip-tab={t.id}
              onClick={() => select(t.id)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                tab === t.id ? 'bg-sunset-400 text-ink-900' : 'text-acacia-900 hover:bg-sand-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-10" aria-live="polite">
          {shown ? (
            shown.length > 0 ? (
              <ul aria-label="Trips" className="grid gap-6 md:grid-cols-2" data-trip-results>
                {shown.map((t, i) => (
                  <li key={t.slug} className={i === 0 && shown.length >= 4 ? 'md:row-span-3' : i === 0 && shown.length === 3 ? 'md:row-span-2' : ''}>
                    <AdventureCard tour={t} featured={i === 0} />
                  </li>
                ))}
                {shown.length >= 5 && shown.length % 2 === 1 && (
                  <li>
                    <Link to={primaryCta.to} className="group flex h-full min-h-[12rem] flex-col justify-center rounded-2xl border border-sand-200 bg-white p-6 text-ink-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth-700 sm:p-8">
                      <span className="text-xs font-semibold uppercase tracking-[0.13em] text-earth-700">Made for you</span>
                      <span className="mt-2 text-xl font-semibold leading-tight">Plan your own adventure</span>
                      <span className="mt-2 text-sm leading-relaxed text-ink-700">Tell us what you have in mind and explore a trip tailored to you.</span>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-earth-700">Plan my trip <ArrowRight aria-hidden="true" size={16} className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-center text-ink-700">No trips in this category yet.</p>
            )
          ) : (
            <CardGridSkeleton count={4} />
          )}
        </div>
        <div className="mt-8 text-center md:mt-12">
          <ButtonLink to={VIEW_ALL[tab]} size="lg">
            View all
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- expert banner

function Placeholder({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded bg-sunset-300/40 px-1.5 text-xs font-semibold tracking-wide text-ink-900 uppercase" data-placeholder>
      {children}
    </span>
  );
}

function ExpertBanner({ heading, body }: { heading: string; body: string }) {
  const whatsapp = useSiteInfo().data?.data.whatsapp;
  const labels = useDraftLabels();
  const { expert } = placeholders;
  return (
    <section aria-labelledby="expert-heading" className="container-page py-14 md:py-28">
      <div className={`mx-auto grid max-w-5xl items-center gap-6 rounded-3xl border border-sand-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgb(31_26_20/0.5)] md:p-12 ${labels ? 'md:grid-cols-[1fr_auto]' : ''}`}>
        <div>
          <h2 id="expert-heading" className="text-3xl md:text-4xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-ink-700">{body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {whatsapp && (
              <a
                href={whatsappHref(whatsapp, `Hello ${site.name}, I would like to talk to a travel expert.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1f7a46] px-6 font-semibold text-white hover:bg-[#186338]"
              >
                <MessageCircle aria-hidden="true" size={19} /> WhatsApp us<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <ButtonLink to="/contact" size="lg" variant="secondary">
              <Mail aria-hidden="true" size={18} /> Send a message
            </ButtonLink>
          </div>
        </div>
        {/* The expert's name and portrait are not confirmed: shown (labelled) only while draft labels are on. */}
        {labels && (
        <figure className="flex items-center gap-4 md:flex-col md:text-center">
          <Img src={expert.image} alt="" sizes="176px" className="aspect-square w-20 shrink-0 rounded-full ring-4 ring-sand-100 md:w-44" />
          <figcaption className="md:mt-4">
            <span className="block font-semibold text-acacia-900">{expert.name}</span>
            <span className="block text-sm text-ink-500">{expert.role}</span>
            <span className="mt-2 block">
              <Placeholder>Placeholder photo and name</Placeholder>
            </span>
          </figcaption>
        </figure>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- right match

function MatchCards({ heading, items }: { heading: string; items: HomeCard[] }) {
  return (
    <section aria-labelledby="match-heading" className="bg-white py-14 md:py-28">
      <div className="container-page">
        <SectionTitle id="match-heading" title={heading} />
        <ul aria-label="Reasons we may suit you" className={`mt-8 grid gap-6 md:mt-12 md:grid-cols-2 lg:grid-cols-3 ${SNAP_ROW}`}>
          {items.map((item) => {
            const Icon = iconFor(item.icon);
            return (
              <li key={item.title} className={`flex flex-col rounded-3xl border border-sand-200 bg-white p-7 text-ink-900 shadow-sm ${SNAP_ITEM}`}>
                <Icon aria-hidden="true" size={30} className="text-earth-700" />
                <h3 className="mt-6 text-2xl">…{item.title}</h3>
                <p className="mt-3 text-ink-700">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- credentials

function Credentials({ heading, note }: { heading: string; note: string }) {
  return (
    <section aria-labelledby="credentials-heading" className="container-page py-14 md:py-24">
      <SectionTitle id="credentials-heading" title={heading} />
      <ul aria-label="Credentials" className={`mt-8 grid gap-4 md:mt-12 md:grid-cols-3 lg:grid-cols-5 ${SNAP_ROW}`}>
        {credentials.map((c) => (
          <li key={c.id} className={`flex flex-col items-center rounded-2xl border border-sand-200 bg-white px-5 py-6 text-center max-md:w-[60%] max-md:shrink-0 max-md:snap-start`} data-credential={c.id}>
            <ShieldCheck aria-hidden="true" size={28} className="text-earth-600" />
            <span className="mt-3 text-lg font-semibold text-acacia-900">{c.name}</span>
            <span className="mt-1 text-sm text-ink-700">{c.detail}</span>
          </li>
        ))}
      </ul>
      {note && <p className="mt-6 text-center text-sm text-ink-700">{note}</p>}
    </section>
  );
}

// ---------------------------------------------------------------- reviews (existing data, sample label kept)

function Reviews() {
  const reviews = useTestimonials(3);
  if (!reviews.data || reviews.data.data.length === 0) return null;
  return (
    <section aria-labelledby="reviews-heading" className="bg-white py-14 md:py-28">
      <div className="container-page">
        <SectionTitle id="reviews-heading" title="What travellers say" />
        <div className="mt-8 md:mt-12">
          <Testimonials items={reviews.data.data} mobileRow />
        </div>
        <div className="mt-10 text-center">
          <ButtonLink to="/reviews" variant="secondary">
            Read all reviews
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- stories

function Stories({ heading, intro }: { heading: string; intro: string }) {
  const blog = useBlogList({});
  const posts = blog.data?.data;
  const categories = useMemo(() => [...new Set((posts ?? []).map((p) => p.category))], [posts]);
  const [category, setCategory] = useState<string | null>(null);
  if (posts && posts.length === 0) return null;
  const shown = (posts ?? []).filter((p) => !category || p.category === category).slice(0, 3);

  return (
    <section aria-labelledby="stories-heading" className="container-page py-14 md:py-28">
      <SectionTitle id="stories-heading" title={heading} intro={intro} />
      {categories.length > 1 && (
        <div role="group" aria-label="Filter stories" className="mt-10 flex flex-wrap justify-center gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? 'all'}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                category === c ? 'bg-sunset-400 text-ink-900' : 'bg-white text-acacia-900 ring-1 ring-sand-300 hover:bg-sand-100'
              }`}
            >
              {c ?? 'All'}
            </button>
          ))}
        </div>
      )}
      <div className="mt-10" aria-live="polite">
        {posts ? (
          <ul aria-label="Stories" className={`grid gap-6 md:grid-cols-3 ${SNAP_ROW}`}>
            {shown.map((p) => (
              <li key={p.slug} className={SNAP_ITEM}>
                <BlogCard post={p} headingLevel="h3" />
              </li>
            ))}
          </ul>
        ) : (
          <CardGridSkeleton count={3} />
        )}
      </div>
      <div className="mt-8 text-center md:mt-12">
        <ButtonLink to="/blog" variant="secondary">
          Read all stories
        </ButtonLink>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- social (link-out only)

function Social({ heading, intro }: { heading: string; intro: string }) {
  const info = useSiteInfo().data?.data;
  const labels = info?.showDraftLabels === true;
  // A channel shows once its handle or URL is set; unset ones only as labelled placeholders in development.
  const channels = [
    { name: 'Instagram', label: info?.instagram ? `@${info.instagram}` : null, href: info?.instagram ? `https://www.instagram.com/${info.instagram}/` : null, Icon: Camera, image: '/images/parks/tarangire.svg' },
    { name: 'Facebook', label: info?.facebook ? 'Our Facebook page' : null, href: info?.facebook ?? null, Icon: Facebook, image: '/images/parks/serengeti.svg' },
    { name: 'YouTube', label: info?.youtube ? `@${info.youtube}` : null, href: info?.youtube ? `https://www.youtube.com/@${info.youtube}` : null, Icon: PlayCircle, image: '/images/parks/ngorongoro.svg' },
  ].filter((c) => c.href || (labels && c.name !== 'Facebook'));
  if (channels.length === 0) return null;
  return (
    <section aria-labelledby="social-heading" className="bg-white py-14 md:py-28">
      <div className="container-page">
        <SectionTitle id="social-heading" title={heading} intro={intro} />
        <ul aria-label="Social channels" className={`mx-auto mt-8 grid max-w-4xl gap-6 md:mt-12 ${channels.length > 1 ? 'md:grid-cols-2' : ''} ${SNAP_ROW}`}>
          {channels.map(({ name, label, href, Icon, image }) => {
            const inner = (
              <>
                <Img src={image} alt="" sizes="(min-width: 768px) 440px, 100vw" deferred className="aspect-[16/9] w-full" />
                <span className="flex items-center gap-4 p-6">
                <Icon aria-hidden="true" size={30} className="shrink-0 text-earth-700" />
                <span className="block">
                  <span className="block text-2xl font-semibold text-ink-900">{name}</span>
                  {label ? <span className="text-ink-700">{label}</span> : <Placeholder>Handle to be confirmed</Placeholder>}
                </span>
                </span>
              </>
            );
            const cls = 'flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white';
            return (
              <li key={name} className={SNAP_ITEM}>
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} group ring-sunset-400 focus-visible:ring-4 focus-visible:outline-none`}>
                    {inner}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <div className={cls} data-placeholder>
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
// ---------------------------------------------------------------- closing CTA

function ClosingCta({ heading }: { heading: string }) {
  const info = useSiteInfo().data?.data;
  const labels = info?.showDraftLabels === true;
  const tile =
    'flex flex-col items-center justify-center gap-2 rounded-2xl border border-sand-200 bg-white px-4 py-5 text-center text-[0.9375rem] font-semibold text-acacia-900 transition-colors hover:border-acacia-800 hover:bg-sand-50';
  const pendingTile = `${tile} cursor-default text-ink-700 hover:border-sand-200 hover:bg-white`;
  // Only configured channels get a tile (Enquire now always shows); unset ones are labelled in development.
  const tiles: { key: string; node: ReactNode }[] = [];
  if (info?.whatsapp)
    tiles.push({
      key: 'whatsapp',
      node: (
        <a href={whatsappHref(info.whatsapp, `Hello ${site.name}, I would like to plan a trip.`)} target="_blank" rel="noopener noreferrer" className={tile}>
          <MessageCircle aria-hidden="true" size={24} className="text-[#1f7a46]" /> WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    });
  else if (labels)
    tiles.push({ key: 'whatsapp', node: <span className={pendingTile}><MessageCircle aria-hidden="true" size={24} /> WhatsApp <span className="text-[0.8125rem] font-normal italic">number to be confirmed</span></span> });
  tiles.push({
    key: 'enquire',
    node: (
      <Link to="/contact" className={tile}>
        <Mail aria-hidden="true" size={24} className="text-earth-600" /> Enquire now
      </Link>
    ),
  });
  if (info?.phone)
    tiles.push({
      key: 'phone',
      node: (
        <a href={`tel:${info.phone.replace(/[^\d+]/g, '')}`} className={tile}>
          <Phone aria-hidden="true" size={24} className="text-earth-600" /> Call us
        </a>
      ),
    });
  else if (labels)
    tiles.push({ key: 'phone', node: <span className={pendingTile}><Phone aria-hidden="true" size={24} /> Call us <span className="text-[0.8125rem] font-normal italic">number to be confirmed</span></span> });
  if (info?.email)
    tiles.push({
      key: 'email',
      node: (
        <a href={`mailto:${info.email}`} className={tile}>
          <Mail aria-hidden="true" size={24} className="text-earth-600" /> Email us
        </a>
      ),
    });
  const cols = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-2 sm:grid-cols-4'][tiles.length];
  // The response-time clause appears only once RESPONSE_TIME_TEXT is set.
  const promise = info?.responseTime
    ? `Tell us your ideas and a local expert will reply with a tailor-made itinerary ${info.responseTime}.`
    : labels
      ? placeholders.responsePromise
      : 'Tell us your ideas and a local expert will reply with a tailor-made itinerary.';
  return (
    <section aria-labelledby="closing-heading" className="container-page py-14 md:py-28">
      <div className="grid items-center gap-6 rounded-3xl bg-sand-100 p-6 md:gap-10 md:p-12 lg:grid-cols-[1fr_auto]">
        <div className="flex items-center gap-6">
          {labels && <Img src={placeholders.expert.image} alt="" sizes="112px" className="hidden aspect-square w-28 shrink-0 rounded-full sm:block" />}
          <div>
            <h2 id="closing-heading" className="text-3xl md:text-4xl">
              {heading}
            </h2>
            <p className="mt-3 text-ink-700">
              {promise} {labels && !info?.responseTime && <Placeholder>Placeholder promise</Placeholder>}
            </p>
          </div>
        </div>
        <ul className={`grid gap-3 sm:min-w-[24rem] ${cols}`}>
          {tiles.map((t) => (
            <li key={t.key}>{t.node}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
