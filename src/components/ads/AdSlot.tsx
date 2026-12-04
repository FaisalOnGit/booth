import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { isAdminPath } from '../../utils/analytics';

export type AdPlacement = 'result' | 'home';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const CLIENT_ID_REGEX = /^ca-pub-\d{10,20}$/;
const SLOT_ID_REGEX = /^\d{6,20}$/;

function isLocalHostname(host: string): boolean {
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    /^192\.168\./.test(host) ||
    /^10\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  );
}

function resolveAdConfig(placement: AdPlacement): {
  clientId: string;
  slotId: string;
} | null {
  if (typeof window === 'undefined') return null;

  const allowLocal = import.meta.env.VITE_ADSENSE_ALLOW_LOCALHOST === 'true';
  if (isLocalHostname(window.location.hostname) && !allowLocal) {
    return null;
  }

  const runtime = window.__CHZZ_ADSENSE__;
  const clientId = (
    runtime?.clientId ||
    import.meta.env.VITE_ADSENSE_CLIENT_ID ||
    ''
  ).trim();

  const slotId = (
    runtime?.slots?.[placement] ||
    (placement === 'result'
      ? import.meta.env.VITE_ADSENSE_SLOT_RESULT
      : import.meta.env.VITE_ADSENSE_SLOT_HOME) ||
    ''
  ).trim();

  if (!CLIENT_ID_REGEX.test(clientId) || !SLOT_ID_REGEX.test(slotId)) {
    return null;
  }

  return { clientId, slotId };
}

export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  const { pathname } = useLocation();
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  const config = isAdminPath(pathname) ? null : resolveAdConfig(placement);

  useEffect(() => {
    if (!config || !insRef.current || pushedRef.current) return;
    if (insRef.current.getAttribute('data-adsbygoogle-status')) {
      pushedRef.current = true;
      return;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore transient AdSense push errors (e.g., ad blocker or strict remount)
    }
  }, [config]);

  if (!config) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full rounded-2xl bg-[#FBF7F2] brutal-border brutal-shadow-sm px-2.5 pt-1.5 pb-2 overflow-hidden ${className}`}
    >
      <p className="font-mono-meta text-[9px] font-semibold tracking-widest uppercase text-[#252936]/55 text-center mb-1">
        ADVERTISEMENT
      </p>
      <div className="min-h-[90px] w-full flex items-center justify-center">
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={config.clientId}
          data-ad-slot={config.slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
