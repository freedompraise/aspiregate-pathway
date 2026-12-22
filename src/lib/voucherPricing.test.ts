import { describe, expect, it } from "vitest";
import { ENGLISH_TESTS } from "@/data/englishTests";
import { applyVoucherPrices, priceVoucher } from "./voucherPricing";

const duolingo = ENGLISH_TESTS.find((test) => test.id === "duolingo-det")!;

describe("priceVoucher", () => {
  it("charges the ApplyBoard price plus the markup", () => {
    expect(priceVoucher(duolingo, { testId: duolingo.id, partnerPriceUSD: 51, partnerAvailable: true, markupUSD: 3 })).toEqual({
      priceUSD: 54,
      available: true,
      source: "sanity",
    });
  });

  it("uses the default $2.50 markup and follows ApplyBoard's stock", () => {
    expect(priceVoucher(duolingo, { testId: duolingo.id, partnerPriceUSD: 50, partnerAvailable: false })).toMatchObject({
      priceUSD: 52.5,
      available: false,
    });
  });

  it("lets a fixed price and a manual on-sale choice win", () => {
    const priced = priceVoucher(duolingo, {
      testId: duolingo.id,
      partnerPriceUSD: 50,
      partnerAvailable: false,
      priceOverrideUSD: 51,
      availability: "available",
    });
    expect(priced).toMatchObject({ priceUSD: 51, available: true });
  });

  it("never sells below the ApplyBoard price", () => {
    const base = { testId: duolingo.id, partnerPriceUSD: 50, partnerAvailable: true };
    expect(priceVoucher(duolingo, { ...base, priceOverrideUSD: 49 })).toMatchObject({ priceUSD: 52.5 });
    expect(priceVoucher(duolingo, { ...base, priceOverrideUSD: 50 })).toMatchObject({ priceUSD: 52.5 });
    expect(priceVoucher(duolingo, { ...base, markupUSD: -5 })).toMatchObject({ priceUSD: 52.5 });
  });

  it("keeps every fallback price at least $2.50 above today's ApplyBoard Nigeria price", () => {
    const applyBoardNigeriaUSD: Record<string, number> = {
      "pte-core": 155,
      "pte-ukvi": 155,
      "pte-academic": 155,
      "oxford-ellt": 95,
      "toefl-ibt": 160,
      "duolingo-det": 50,
      "ets-gre": 232,
      "celpip-general": 140,
    };
    for (const test of ENGLISH_TESTS) {
      expect(test.priceUSD, test.id).toBeGreaterThanOrEqual(applyBoardNigeriaUSD[test.id] + 2.5);
    }
  });

  it("falls back to the hard-coded price when Sanity has nothing sensible", () => {
    expect(priceVoucher(duolingo, undefined)).toMatchObject({ priceUSD: 52.5, source: "fallback" });
    expect(priceVoucher(duolingo, { testId: duolingo.id, partnerPriceUSD: 77424 })).toMatchObject({ source: "fallback" });
    expect(priceVoucher(duolingo, { testId: duolingo.id, partnerPriceUSD: null })).toMatchObject({ source: "fallback" });
  });
});

describe("applyVoucherPrices", () => {
  it("keeps tests without a Sanity document on their fallback", () => {
    const tests = applyVoucherPrices(ENGLISH_TESTS, [{ testId: "duolingo-det", partnerPriceUSD: 60, partnerAvailable: true }]);
    expect(tests.find((test) => test.id === "duolingo-det")?.priceUSD).toBe(62.5);
    expect(tests.find((test) => test.id === "ets-gre")).toBe(ENGLISH_TESTS.find((test) => test.id === "ets-gre"));
  });
});
