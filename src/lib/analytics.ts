type EventParams = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Sends one event to GA4 (via gtag) and to Google Tag Manager (via a dataLayer event).
 * In GTM, use a Custom Event trigger on the same name; do not also fire a GA4 event tag for it,
 * or GA4 will count it twice.
 */
export function track(event: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ""));
  try {
    window.gtag?.("event", event, clean);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...clean });
  } catch {
    // Analytics must never break the page.
  }
}

/** For GTM only. GA4 already records route changes through enhanced measurement. */
export function trackVirtualPageView(path: string): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "virtual_page_view", page_path: path, page_title: document.title });
}
