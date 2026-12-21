import { useEffect, useRef, useState } from 'react';
import { Check, Languages } from 'lucide-react';

/**
 * Floating language picker (bottom left). Translation is done by Google's free website translator:
 * picking a language stores it in the `googtrans` cookie and reloads, and the translator script is
 * loaded only when a language other than English is chosen, so English visitors download nothing extra.
 */
const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'sw', label: 'Kiswahili' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
  { code: 'it', label: 'Italiano' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'pt', label: 'Português' },
  { code: 'zh-CN', label: '中文' },
  { code: 'ar', label: 'العربية' },
] as const;

function currentLanguage(): string {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
  return m?.[1] ? decodeURIComponent(m[1]) : 'en';
}

function setLanguageCookie(code: string) {
  const host = location.hostname;
  const domains = ['', host, `.${host.replace(/^www\./, '')}`];
  for (const d of domains) {
    const domain = d ? `; domain=${d}` : '';
    if (code === 'en') document.cookie = `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
    else document.cookie = `googtrans=/en/${code}; path=/${domain}`;
  }
}

/** Google's translator swaps text nodes React owns; ignore the resulting "not a child" errors. */
function tolerateTranslatedDom() {
  const proto = Node.prototype as Node & { __hmtPatched?: boolean };
  if (proto.__hmtPatched) return;
  proto.__hmtPatched = true;
  const remove = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return insert.call(this, node, null) as T;
    return insert.call(this, node, ref) as T;
  };
}

function loadTranslator() {
  if (document.getElementById('hmt-gt-script')) return;
  tolerateTranslatedDom();
  const holder = document.createElement('div');
  holder.id = 'google_translate_element';
  holder.style.display = 'none';
  document.body.appendChild(holder);
  const w = window as unknown as { hmtTranslateInit?: () => void; google?: { translate: { TranslateElement: new (o: object, id: string) => unknown } } };
  w.hmtTranslateInit = () => {
    if (w.google) new w.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
  };
  const s = document.createElement('script');
  s.id = 'hmt-gt-script';
  s.src = 'https://translate.google.com/translate_a/element.js?cb=hmtTranslateInit';
  s.async = true;
  document.body.appendChild(s);
}

export function LanguagePicker() {
  const [lang, setLang] = useState('en');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = currentLanguage();
    setLang(c);
    if (c !== 'en') loadTranslator();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const choose = (code: string) => {
    setOpen(false);
    if (code === lang) return;
    setLanguageCookie(code);
    location.reload();
  };

  const short = lang === 'zh-CN' ? 'ZH' : lang.toUpperCase();
  return (
    <div ref={ref} className="notranslate no-print fixed bottom-4 left-4 z-30 md:bottom-6 md:left-6" translate="no">
      {open && (
        <ul role="menu" aria-label="Choose a language" className="absolute bottom-16 left-0 max-h-[70vh] w-48 overflow-auto rounded-2xl border border-sand-200 bg-white py-2 text-ink-900 shadow-xl">
          {LANGUAGES.map((l) => (
            <li key={l.code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.code === lang}
                onClick={() => choose(l.code)}
                className="flex w-full items-center justify-between px-4 py-2 text-left text-[0.9375rem] hover:bg-sand-100"
              >
                {l.label}
                {l.code === lang && <Check aria-hidden="true" size={16} className="text-earth-700" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Change language"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-14 items-center gap-2 rounded-full bg-sunset-400 px-4 font-semibold text-ink-900 shadow-lg ring-2 ring-white hover:bg-sunset-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-earth-700"
      >
        <Languages aria-hidden="true" size={22} />
        <span>{short}</span>
      </button>
    </div>
  );
}
