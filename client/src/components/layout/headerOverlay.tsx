import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * Lets a full-bleed photo hero tell the fixed header that it sits underneath it, so the header can
 * be transparent (light text) until the page scrolls. Pages without such a hero get the solid header.
 */
const HeaderOverlayContext = createContext<{ overlay: boolean; setOverlay: (v: boolean) => void }>({
  overlay: false,
  setOverlay: () => {},
});

export function HeaderOverlayProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState(false);
  return <HeaderOverlayContext.Provider value={{ overlay, setOverlay }}>{children}</HeaderOverlayContext.Provider>;
}

export const useHeaderOverlayState = () => useContext(HeaderOverlayContext).overlay;

/** Call from a hero that starts at the top of the page and extends under the header. */
export function useHeaderOverlay() {
  const { setOverlay } = useContext(HeaderOverlayContext);
  useEffect(() => {
    setOverlay(true);
    return () => setOverlay(false);
  }, [setOverlay]);
}

/**
 * Classes for a hero that slides under the fixed header: pulls it up by the header height
 * (main has matching top padding, so nothing shifts) and pads its content back down.
 */
export const UNDER_HEADER = '-mt-16 md:-mt-20';
export const UNDER_HEADER_PAD = 'pt-16 md:pt-20';
