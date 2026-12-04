/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_ALLOW_LOCALHOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  __CHZZ_GA_ID__?: string;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
}
