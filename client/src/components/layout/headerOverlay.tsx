import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * Lets a full-bleed photo hero tell the fixed header that it sits underneath it, so the header can
 * be transparent (light text) until the page scrolls. Pages without such a hero get the solid header.
 *
 * Prerendering: effects do not run on the server, so a hero also reports itself during the server
 * render (`overlayRequested`). The prerenderer then renders the page again with the overlay on and
 * stores it in the page, and the browser starts from the same value (`setInitialHeaderOverlay`),
 * so the prerendered header already has its final look and hydration matches.
 */
const HeaderOverlayContext = createContext<{ overlay: boolean; setOverlay: (v: boolean) => void }>({
  overlay: false,
  setOverlay: () => {},
});

let initialOverlay = false;
let overlayRequested = false;

/** Starting value for the next HeaderOverlayProvider mount (prerenderer and hydration only). */
export function setInitialHeaderOverlay(value: boolean) {
  initialOverlay = value;
}

/** Server render: did a hero ask for the overlay header? Resets the flag. */
export function takeHeaderOverlayRequest(): boolean {
  const requested = overlayRequested;
  overlayRequested = false;
  return requested;
}

export function HeaderOverlayProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState(() => initialOverlay);
  return <HeaderOverlayContext.Provider value={{ overlay, setOverlay }}>{children}</HeaderOverlayContext.Provider>;
}

export const useHeaderOverlayState = () => useContext(HeaderOverlayContext).overlay;

/** Call from a hero that starts at the top of the page and extends under the header. */
export function useHeaderOverlay() {
  const { setOverlay } = useContext(HeaderOverlayContext);
  if (import.meta.env.SSR) overlayRequested = true;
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
