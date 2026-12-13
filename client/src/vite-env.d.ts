/// <reference types="vite/client" />

/** Time the site was built, in ms since the epoch (vite.config.ts `define`). Used for the first render of date-dependent UI. */
declare const __BUILD_TIME__: number;

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_PUBLIC_STATIC?: string;
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
