import { exchangeRateUrl, parseUsdToNgnRate } from "./nairaConversion";

export {
  NAIRA_RATE_CUSHION,
  exchangeRateUrl,
  parseUsdToNgnRate,
  usdToNaira,
  usdToNgnKobo,
} from "./nairaConversion";

type CachedRate = { rate: number; expiresAt: number };

let memoryCache: CachedRate | null = null;

export function clearUsdNgnRateCache(): void {
  memoryCache = null;
}

export function readCachedUsdNgnRate(now = Date.now()): number | null {
  if (!memoryCache) return null;
  if (!Number.isFinite(memoryCache.rate) || memoryCache.rate <= 0) return null;
  if (memoryCache.expiresAt <= now) return null;
  return memoryCache.rate;
}

export function writeCachedUsdNgnRate(rate: number, expiresAt: number): void {
  memoryCache = { rate, expiresAt };
}

export async function getUsdToNgnRate(
  apiKey = import.meta.env.VITE_EXCHANGE_RATE_API_KEY?.trim() ?? "",
): Promise<number> {
  const cached = readCachedUsdNgnRate();
  if (cached != null) return cached;
  if (!apiKey) {
    throw new Error("Currency conversion is not configured.");
  }

  let response: Response;
  try {
    response = await fetch(exchangeRateUrl(apiKey));
  } catch {
    throw new Error("We couldn't load today's naira rate.");
  }
  if (!response.ok) {
    throw new Error("We couldn't load today's naira rate.");
  }

  const parsed = parseUsdToNgnRate(await response.json());
  writeCachedUsdNgnRate(parsed.rate, parsed.expiresAt);
  return parsed.rate;
}
