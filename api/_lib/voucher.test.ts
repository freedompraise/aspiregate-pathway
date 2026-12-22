// @vitest-environment node
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { ENGLISH_TESTS } from "../../src/data/englishTests";
import {
  describePartnerChange,
  isGenuinePaystackEvent,
  paidVoucher,
  parseCheckoutInput,
  readPartnerVouchers,
  voucherMetadata,
  type FeedProduct,
} from "./voucher";

const contact = { fullName: "Ada Lovelace", email: "ada@example.com", whatsapp: "+2348012345678" };

describe("parseCheckoutInput", () => {
  it("takes the price from the server's list, never from the request", () => {
    const tests = ENGLISH_TESTS.map((test) => (test.id === "duolingo-det" ? { ...test, priceUSD: 61 } : test));
    const parsed = parseCheckoutInput({ ...contact, testId: "duolingo-det", priceUSD: 1 }, tests);
    expect("input" in parsed && parsed.input.test.priceUSD).toBe(61);
  });

  it("refuses tests that are off sale, unknown tests and bad contact details", () => {
    const tests = ENGLISH_TESTS.map((test) => (test.id === "toefl-ibt" ? { ...test, available: false } : test));
    expect(parseCheckoutInput({ ...contact, testId: "toefl-ibt" }, tests)).toEqual({
      error: "This test isn't available right now.",
    });
    expect(parseCheckoutInput({ ...contact, testId: "nope" })).toEqual({ error: "Choose a test." });
    expect(parseCheckoutInput({ ...contact, testId: "duolingo-det", email: "x" })).toEqual({
      error: "Enter a valid email address.",
    });
  });
});

describe("isGenuinePaystackEvent", () => {
  const body = JSON.stringify({ event: "charge.success", data: { amount: 100 } });

  it("accepts the secret-key signature and rejects tampering", () => {
    const signature = createHmac("sha512", "sk_test_x").update(body).digest("hex");
    const secrets = { secretKey: "sk_test_x" };
    expect(isGenuinePaystackEvent(body, { signature: null, legacySignature: signature }, secrets)).toBe(true);
    expect(isGenuinePaystackEvent(`${body} `, { signature: null, legacySignature: signature }, secrets)).toBe(false);
  });

  it("accepts the timestamped signing-secret header within five minutes", () => {
    const t = 1_760_270_400;
    const hex = createHmac("sha512", "whsec_abc").update(`${t}.${body}`).digest("hex");
    const headers = { signature: `t=${t},v1=whk_1:${hex}`, legacySignature: null };
    expect(isGenuinePaystackEvent(body, headers, { webhookSecret: "whsec_abc" }, t + 10)).toBe(true);
    expect(isGenuinePaystackEvent(body, headers, { webhookSecret: "whsec_abc" }, t + 600)).toBe(false);
  });
});

describe("paidVoucher", () => {
  const parsed = parseCheckoutInput({ ...contact, testId: "ets-gre", bookingNotes: "" });
  if (!("input" in parsed)) throw new Error("fixture");
  const metadata = voucherMetadata(parsed.input, 32_000_000);

  it("accepts a successful naira charge for the amount we asked for", () => {
    const paid = paidVoucher({ status: "success", currency: "NGN", amount: 32_000_000, metadata });
    expect(paid?.test.id).toBe("ets-gre");
  });

  it("rejects a charge for less than the amount we asked for", () => {
    expect(paidVoucher({ status: "success", currency: "NGN", amount: 100, metadata })).toBeNull();
  });
});

describe("readPartnerVouchers", () => {
  const feed: FeedProduct[] = ENGLISH_TESTS.filter((test) => test.id !== "celpip-general").map((test) => ({
    handle: test.partnerHandle,
    variants: [
      { title: "Canada", price: "999.00", available: true },
      { title: "Nigeria / 1 Month", price: "174.99", available: true },
      { title: "Nigeria", price: "50.00", available: test.id !== "toefl-ibt" },
    ],
  }));

  it("reads only the plain Nigeria voucher and lists tests the store dropped", () => {
    const { found, missing } = readPartnerVouchers(feed);
    expect(found.find((voucher) => voucher.test.id === "toefl-ibt")).toMatchObject({
      partnerPriceUSD: 50,
      partnerAvailable: false,
    });
    expect(missing.map((test) => test.id)).toEqual(["celpip-general"]);
  });

  it("describes changes in plain words and stays quiet when nothing changed", () => {
    const voucher = readPartnerVouchers(feed).found[0];
    expect(describePartnerChange(voucher, { partnerPriceUSD: 50, partnerAvailable: true })).toBeNull();
    expect(describePartnerChange(voucher, { partnerPriceUSD: 45, partnerAvailable: true })).toBe(
      "Pearson Test of English (PTE) Core: was $45 in stock, now $50 in stock.",
    );
    expect(describePartnerChange(voucher, undefined)).toBe("Pearson Test of English (PTE) Core: first sync, $50 in stock.");
  });
});
