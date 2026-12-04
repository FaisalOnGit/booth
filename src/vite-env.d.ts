/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_ALLOW_LOCALHOST?: string;
  readonly VITE_ADSENSE_CLIENT_ID?: string;
  readonly VITE_ADSENSE_SLOT_RESULT?: string;
  readonly VITE_ADSENSE_SLOT_HOME?: string;
  readonly VITE_ADSENSE_ALLOW_LOCALHOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ChzzAdSenseConfig {
  clientId?: string;
  slots?: {
    result?: string;
    home?: string;
  };
}

interface Window {
  __CHZZ_GA_ID__?: string;
  __CHZZ_ADSENSE__?: ChzzAdSenseConfig;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  adsbygoogle?: unknown[];
  [key: `ga-disable-${string}`]: boolean | undefined;
}
