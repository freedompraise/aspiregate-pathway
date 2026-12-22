import { useEffect, useState } from "react";
import { ENGLISH_TESTS, type EnglishTest } from "@/data/englishTests";
import { isSanityConfigured, sanityClient } from "@/lib/sanityClient";
import { applyVoucherPrices, VOUCHER_PRICES_QUERY, type VoucherPriceDoc } from "@/lib/voucherPricing";

let request: Promise<EnglishTest[]> | null = null;

function loadVoucherTests(): Promise<EnglishTest[]> {
  request ??= sanityClient
    .fetch<VoucherPriceDoc[]>(VOUCHER_PRICES_QUERY)
    .then((docs) => applyVoucherPrices(ENGLISH_TESTS, docs))
    .catch(() => {
      request = null;
      return ENGLISH_TESTS;
    });
  return request;
}

/** The voucher list with today's synced prices, starting from the hard-coded fallback until Sanity answers. */
export function useVoucherTests(): EnglishTest[] {
  const [tests, setTests] = useState(ENGLISH_TESTS);

  useEffect(() => {
    if (!isSanityConfigured()) return;
    let cancelled = false;
    void loadVoucherTests().then((next) => {
      if (!cancelled) setTests(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return tests;
}
