import { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import { useSiteInfo } from '@/hooks/queries';

const RateGuidePage = lazy(() => import('@/pages/RateGuidePage'));

/**
 * /rate-guide shows the rate guide only while prices are public (SHOW_PRICES=true). Otherwise it
 * redirects to Plan My Safari; the page and its data stay in place for when prices return.
 */
export default function RateGuideRoute() {
  const site = useSiteInfo();
  if (site.isPending) return null;
  if (site.data?.data.showPrices !== true) return <Navigate to="/plan-my-safari" replace />;
  return <RateGuidePage />;
}
