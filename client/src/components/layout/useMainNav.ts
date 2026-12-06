import { useMemo } from 'react';
import { liveMainNav, withPriceLinks, type NavItem, type NavLink } from '@/config/navigation';
import { useShowPrices, useTours } from '@/hooks/queries';

/**
 * Main navigation with conditional links resolved: Day Trips shows only while at least one 1-day
 * tour is published (it stays visible while loading), and price-only links only while prices are public.
 */
export function useMainNav(): { items: NavItem[]; hasDayTrips: boolean } {
  const dayTours = useTours({ maxDays: 1 });
  const list = dayTours.data?.data;
  const showPrices = useShowPrices();
  return useMemo(() => {
    const hasDayTrips = list === undefined || list.length > 0;
    const keep = (l: NavLink) => l.dynamic !== 'day-trips' || hasDayTrips;
    const items = liveMainNav
      .filter((item) => item.dynamic !== 'day-trips' || hasDayTrips)
      .map((item) => (item.mega ? { ...item, mega: { ...item.mega, links: withPriceLinks(item.mega.links, showPrices).filter(keep) } } : item));
    return { items, hasDayTrips };
  }, [list, showPrices]);
}
