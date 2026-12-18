const STORAGE_PREFIX = "ag-blog-viewed:";

/** Counts one view per post per browser session. */
export function recordBlogView(slug: string): void {
  if (typeof window === "undefined" || !slug) return;
  try {
    const key = `${STORAGE_PREFIX}${slug}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Private mode can block storage; still count the view.
  }
  void fetch("/api/blog-view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
    keepalive: true,
  }).catch(() => undefined);
}
