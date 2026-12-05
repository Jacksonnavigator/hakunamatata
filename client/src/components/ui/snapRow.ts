/**
 * Mobile-only horizontal scroll-snap row: below the md breakpoint a grid of cards becomes a swipeable
 * row where each card is ~82% wide, so the next one peeks in. Native scrolling, no autoplay.
 * From md up the element keeps its own grid classes.
 */
export const SNAP_ROW =
  'max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-3';
export const SNAP_ITEM = 'max-md:w-[82%] max-md:shrink-0 max-md:snap-start';