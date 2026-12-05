import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useSiteInfo } from '@/hooks/queries';
import { site } from '@/config/site';

export const whatsappHref = (digits: string, text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

/**
 * Floating WhatsApp link. The number comes from the server's WHATSAPP_NUMBER env var; the button is
 * not rendered until it is set. It only appears inside the public layout (never in /admin), is
 * hidden when printing, and on small screens hides while any form (including the footer signup) is on screen so it never covers
 * form buttons.
 */
export function WhatsAppButton() {
  const site_ = useSiteInfo();
  const { pathname } = useLocation();
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setFormVisible(visible.size > 0);
    });
    const observe = () => document.querySelectorAll('form').forEach((f) => io.observe(f));
    observe();
    // Forms render after data loads: watch for them.
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      setFormVisible(false);
    };
  }, [pathname]);

  const digits = site_.data?.data.whatsapp;
  if (!digits) return null;
  const text = `Hello ${site.name}, I would like to ask about a trip. (Sent from ${pathname})`;

  return (
    <a
      href={whatsappHref(digits, text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      data-whatsapp
      className={`no-print fixed right-4 bottom-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f7a46] text-white shadow-lg ring-2 ring-white transition-opacity hover:bg-[#186338] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sunset-400 md:right-6 md:bottom-6 ${
        formVisible ? 'max-md:pointer-events-none max-md:invisible max-md:opacity-0' : ''
      }`}
    >
      <MessageCircle aria-hidden="true" size={28} />
    </a>
  );
}
