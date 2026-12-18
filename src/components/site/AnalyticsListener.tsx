import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { track, trackVirtualPageView } from "@/lib/analytics";

function linkEvent(anchor: HTMLAnchorElement): { event: string; params: Record<string, string> } | null {
  const href = anchor.getAttribute("href") ?? "";
  const label = anchor.textContent?.trim().slice(0, 80) ?? "";
  if (href.includes("wa.me")) return { event: "whatsapp_click", params: { link_text: label } };
  if (href.startsWith("mailto:")) return { event: "email_click", params: { link_text: label } };
  if (href.startsWith("tel:")) return { event: "phone_click", params: { link_text: label } };
  if (href.includes("apply_now")) return { event: "apply_now_click", params: { link_text: label } };
  return null;
}

export function AnalyticsListener() {
  const { pathname } = useLocation();

  useEffect(() => {
    trackVirtualPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const tagged = target?.closest<HTMLElement>("[data-track]");
      if (tagged?.dataset.track) {
        track(tagged.dataset.track, { link_text: tagged.textContent?.trim().slice(0, 80), page_path: window.location.pathname });
        return;
      }
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const match = linkEvent(anchor);
      if (match) track(match.event, { ...match.params, page_path: window.location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
