const REPEAT_AFTER_MS = 60 * 60 * 1000;
const lastSent = new Map<string, number>();

function alertEndpoint(): string {
  return (process.env.FORMSPREE_ALERTS || process.env.FORMSPREE_TEST || process.env.VITE_FORMSPREE_TEST || "").trim();
}

export async function sendFormspree(endpoint: string, payload: Record<string, unknown>): Promise<boolean> {
  if (!endpoint) return false;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return response.ok;
}

/**
 * Emails the team when something needs a person. The same problem is sent at most once an hour per
 * running function, so a broken checkout doesn't flood the inbox.
 */
export async function sendAlert(problem: string, details: string): Promise<boolean> {
  console.error(`[site alert] ${problem}: ${details}`);
  const now = Date.now();
  const previous = lastSent.get(problem);
  if (previous && now - previous < REPEAT_AFTER_MS) return false;
  lastSent.set(problem, now);
  return sendFormspree(alertEndpoint(), {
    form_type: "site_alert",
    _subject: `Website alert: ${problem}`,
    problem,
    details,
    when: new Date(now).toISOString(),
  }).catch(() => false);
}

export function resetAlertsForTests(): void {
  lastSent.clear();
}
