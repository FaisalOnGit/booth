import type { FrameTemplate } from '../types/booth';

const ADMIN_PATH_PREFIXES = ['/admin', '/dashboard', '/manage'];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'chzz! — Take Your Photo. Make It Special.',
  '/frame': 'chzz! — Choose Frame',
  '/camera': 'chzz! — Take Photo',
  '/adjust': 'chzz! — Adjust Position',
  '/result': 'chzz! — Result',
  '/about': 'chzz! — About & FAQ',
  '/privacy': 'chzz! — Privacy Policy',
  '/terms': 'chzz! — Terms of Service',
  '/contact': 'chzz! — Contact',
  '/admin': 'chzz! — Manage Frames',
  '/dashboard': 'chzz! — Manage Frames',
  '/manage': 'chzz! — Manage Frames',
};

let lastTrackedPath: string | null = null;
let localhostOverrideApplied = false;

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

export function isAdminPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return ADMIN_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function getRouteTitle(pathname: string): string {
  return ROUTE_TITLES[pathname] ?? ROUTE_TITLES['/'];
}

function getActiveMeasurementId(): string | null {
  if (typeof window === 'undefined') return null;

  const id = window.__CHZZ_GA_ID__?.trim();
  if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return null;

  if (!localhostOverrideApplied && import.meta.env.VITE_GA_ALLOW_LOCALHOST === 'true') {
    localhostOverrideApplied = true;
    const disableKey = `ga-disable-${id}` as const;
    if (window[disableKey]) {
      window[disableKey] = false;
      window.gtag?.('config', id, { send_page_view: false, debug_mode: true });
    }
  }

  const params = new URLSearchParams(window.location.search);
  let isDebug = params.get('ga_debug') === '1';
  if (!isDebug) {
    try {
      isDebug = window.sessionStorage.getItem('chzz_ga_debug') === '1';
    } catch {
      // Ignore storage restrictions
    }
  }
  const allowLocal = isDebug || import.meta.env.VITE_GA_ALLOW_LOCALHOST === 'true';

  if (isLocalHostname(window.location.hostname) && !allowLocal) {
    return null;
  }

  if (window[`ga-disable-${id}`]) {
    return null;
  }

  return id;
}

export function trackPageView(pathname: string, search = ''): void {
  if (typeof window === 'undefined') return;

  const pageTitle = getRouteTitle(pathname);
  document.title = pageTitle;

  if (isAdminPath(pathname)) {
    lastTrackedPath = null;
    return;
  }

  const fullPath = `${pathname}${search}`;
  if (lastTrackedPath === fullPath) {
    return;
  }
  lastTrackedPath = fullPath;

  const id = getActiveMeasurementId();
  if (!id || typeof window.gtag !== 'function') return;

  window.gtag('event', 'page_view', {
    page_title: pageTitle,
    page_path: fullPath,
    page_location: window.location.href,
  });
}

type EventParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(eventName: string, params: EventParams = {}): void {
  if (typeof window === 'undefined') return;
  if (isAdminPath(window.location.pathname)) return;

  const id = getActiveMeasurementId();
  if (!id || typeof window.gtag !== 'function') return;

  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }

  window.gtag('event', eventName, cleaned);
}

export function trackBoothStarted(
  entryPoint: 'cta_button' | 'ready_frame',
  frame?: FrameTemplate
): void {
  trackEvent('booth_started', {
    entry_point: entryPoint,
    frame_id: frame?.id,
    frame_name: frame?.name,
    frame_category: frame?.category,
  });
}

export function trackFrameSelected(frame: FrameTemplate): void {
  trackEvent('frame_selected', {
    frame_id: frame.id,
    frame_name: frame.name,
    frame_category: frame.category || 'classic',
    photo_count: frame.photoCount,
  });
}

export function trackPhotoSessionCompleted(
  frame: FrameTemplate,
  cameraShots: number,
  galleryShots: number
): void {
  trackEvent('photo_session_completed', {
    frame_id: frame.id,
    frame_name: frame.name,
    frame_category: frame.category || 'classic',
    photo_count: frame.photoCount,
    camera_shots: cameraShots,
    gallery_shots: galleryShots,
  });
}

export function trackPhotoDownloaded(frame: FrameTemplate): void {
  trackEvent('photo_downloaded', {
    frame_id: frame.id,
    frame_name: frame.name,
    frame_category: frame.category || 'classic',
    photo_count: frame.photoCount,
  });
}

export function trackPhotoShared(
  frame: FrameTemplate,
  shareOutcome: 'shared' | 'downloaded_fallback'
): void {
  trackEvent('photo_shared', {
    frame_id: frame.id,
    frame_name: frame.name,
    frame_category: frame.category || 'classic',
    photo_count: frame.photoCount,
    share_outcome: shareOutcome,
  });
}
