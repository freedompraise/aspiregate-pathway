import type { EnglishTest } from "../data/englishTests.js";

/** Added to ApplyBoard's price unless a test's `voucherPrice` document says otherwise. */
export const DEFAULT_MARKUP_USD = 2.5;

const MIN_PRICE_USD = 1;
const MAX_PRICE_USD = 2000;

export type VoucherAvailability = "auto" | "available" | "unavailable";

/** One `voucherPrice` document in Sanity. The sync writes the partner fields; people edit the rest in the Studio. */
export type VoucherPriceDoc = {
  testId: string;
  partnerPriceUSD?: number | null;
  partnerAvailable?: boolean | null;
  markupUSD?: number | null;
  priceOverrideUSD?: number | null;
  availability?: VoucherAvailability | null;
  lastSyncedAt?: string | null;
};

export const VOUCHER_PRICES_QUERY = `*[_type == "voucherPrice" && !(_id in path("drafts.**"))]{
  testId, partnerPriceUSD, partnerAvailable, markupUSD, priceOverrideUSD, availability, lastSyncedAt
}`;

function validPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= MIN_PRICE_USD && value <= MAX_PRICE_USD;
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Our price and stock for one test, or the hard-coded fallback when the Sanity document is missing or doesn't make sense. */
export function priceVoucher(
  test: EnglishTest,
  doc: VoucherPriceDoc | undefined,
): { priceUSD: number; available: boolean; source: "sanity" | "fallback" } {
  const fallback = { priceUSD: test.priceUSD, available: test.available, source: "fallback" as const };
  if (!doc) return fallback;

  const markup =
    typeof doc.markupUSD === "number" && Number.isFinite(doc.markupUSD) && doc.markupUSD >= 0 ? doc.markupUSD : DEFAULT_MARKUP_USD;
  const partnerPrice = validPrice(doc.partnerPriceUSD) ? doc.partnerPriceUSD : null;
  // An override below what ApplyBoard charges us would sell at a loss, so it is ignored.
  const override =
    validPrice(doc.priceOverrideUSD) && (partnerPrice === null || doc.priceOverrideUSD > partnerPrice) ? doc.priceOverrideUSD : null;
  const priceUSD = override ?? (partnerPrice !== null ? roundCents(partnerPrice + markup) : null);
  if (!validPrice(priceUSD)) return fallback;

  const available =
    doc.availability === "available"
      ? true
      : doc.availability === "unavailable"
        ? false
        : typeof doc.partnerAvailable === "boolean"
          ? doc.partnerAvailable
          : test.available;
  return { priceUSD, available, source: "sanity" };
}

export function applyVoucherPrices(tests: EnglishTest[], docs: VoucherPriceDoc[] | null | undefined): EnglishTest[] {
  const byTest = new Map((docs ?? []).map((doc) => [doc.testId, doc]));
  return tests.map((test) => {
    const { priceUSD, available } = priceVoucher(test, byTest.get(test.id));
    return priceUSD === test.priceUSD && available === test.available ? test : { ...test, priceUSD, available };
  });
}
