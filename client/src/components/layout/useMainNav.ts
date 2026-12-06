import { useMemo } from 'react';
import { DAY_TRIPS_PATH, liveMainNav, withPriceLinks, type NavItem } from '@/config/navigation';
import { useShowPrices, useTours } from '@/hooks/queries';

/**
 * Main navigation with the Day Trips panel filled from published 1-day tours. While loading, Day
 * Trips shows as a plain link; if no 1-day tours are published it is hidden (`hasDayTrips` false).
 */
export function useMainNav(): { items: NavItem[]; hasDayTrips: boolean } {
  const dayTours = useTours({ maxDays: 1 });
  const list = dayTours.data?.data;
  const showPrices = useShowPrices();
  return useMemo(() => {
    const hasDayTrips = list === undefined || list.length > 0;
    const items = liveMainNav
      .filter((item) => item.dynamic !== 'day-trips' || hasDayTrips)
      .map((item) => (item.mega ? { ...item, mega: { ...item.mega, links: withPriceLinks(item.mega.links, showPrices) } } : item))
      .map((item) => {
        if (item.dynamic !== 'day-trips' || !list) return item;
        return {
          ...item,
          mega: {
            links: [
              { label: 'All day trips', to: DAY_TRIPS_PATH, description: 'Back at your lodge by evening' },
              ...list.map((t) => ({ label: t.title, to: `/safaris/${t.slug}` })),
            ],
            cards: list.slice(0, 3).map((t) => ({
              title: t.title,
              description: (t.summary.split('. ')[0] ?? t.summary).replace(/\.$/, ''),
              to: `/safaris/${t.slug}`,
              image: t.heroImage,
            })),
          },
        };
      });
    return { items, hasDayTrips };
  }, [list, showPrices]);
}
