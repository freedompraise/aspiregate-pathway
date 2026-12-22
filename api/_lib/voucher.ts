import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient, type SanityClient } from "@sanity/client";
import { ENGLISH_TESTS, type EnglishTest } from "../../src/data/englishTests.js";
import { applyVoucherPrices, VOUCHER_PRICES_QUERY, type VoucherPriceDoc } from "../../src/lib/voucherPricing.js";
import { sendAlert } from "./alert.js";

export const PAYSTACK_CHANNELS = ["card", "bank_transfer", "ussd", "bank"] as const;
const SIGNATURE_TOLERANCE_SECONDS = 300;

export function sanityServerClient(token?: string): SanityClient | null {
  const projectId = (process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || "").trim();
  const dataset = (process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || "production").trim();
  if (!projectId) return null;
  return createClient({ projectId, dataset, apiVersion: "2024-05-01", useCdn: false, token });
}

/** Today's synced prices, or the hard-coded list if Sanity can't be read. */
export async function loadVoucherTests(client = sanityServerClient()): Promise<EnglishTest[]> {
  if (!client) return ENGLISH_TESTS;
  try {
    return applyVoucherPrices(ENGLISH_TESTS, await client.fetch<VoucherPriceDoc[]>(VOUCHER_PRICES_QUERY));
  } catch (error) {
    await sendAlert("Checkout is using fallback voucher prices", `Sanity could not be read: ${String(error)}`);
    return ENGLISH_TESTS;
  }
}

export type CheckoutInput = {
  test: EnglishTest;
  fullName: string;
  email: string;
  whatsapp: string;
  bookingNotes: string;
};

export type VoucherMetadata = {
  kind: "test_voucher";
  test_id: string;
  test: string;
  amount_usd: number;
  amount_kobo: number;
  full_name: string;
  whatsapp: string;
  booking_notes: string;
  custom_fields: { display_name: string; variable_name: string; value: string }[];
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseCheckoutInput(
  body: unknown,
  tests: EnglishTest[] = ENGLISH_TESTS,
): { input: CheckoutInput } | { error: string } {
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const test = tests.find((item) => item.id === data.testId);
  if (!test) return { error: "Choose a test." };
  if (!test.available) return { error: "This test isn't available right now." };

  const fullName = text(data.fullName, 120);
  const email = text(data.email, 200);
  const whatsapp = text(data.whatsapp, 40);
  if (fullName.length < 3) return { error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (whatsapp.replace(/\D/g, "").length < 10) return { error: "Enter a WhatsApp number with your country code." };

  return { input: { test, fullName, email, whatsapp, bookingNotes: text(data.bookingNotes, 500) } };
}

export function voucherReference(testId: string, now = Date.now()): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `AG-${testId}-${now.toString(36)}-${random}`;
}

export function voucherMetadata(input: CheckoutInput, amountKobo: number): VoucherMetadata {
  const { test } = input;
  return {
    kind: "test_voucher",
    test_id: test.id,
    test: test.title,
    amount_usd: test.priceUSD,
    amount_kobo: amountKobo,
    full_name: input.fullName,
    whatsapp: input.whatsapp,
    booking_notes: input.bookingNotes,
    custom_fields: [
      { display_name: "Full name", variable_name: "full_name", value: input.fullName },
      { display_name: "WhatsApp", variable_name: "whatsapp", value: input.whatsapp },
      { display_name: "Test", variable_name: "test", value: test.title },
      { display_name: "Amount USD", variable_name: "amount_usd", value: String(test.priceUSD) },
      { display_name: "Booking notes", variable_name: "booking_notes", value: input.bookingNotes },
    ],
  };
}

/** Accepts Paystack's signed `Paystack-Signature` header (webhook signing secret) or the older `x-paystack-signature` (secret key). */
export function isGenuinePaystackEvent(
  rawBody: string,
  headers: { signature: string | null; legacySignature: string | null },
  secrets: { webhookSecret?: string; secretKey?: string },
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  const body = Buffer.from(rawBody, "utf8");

  if (headers.signature && secrets.webhookSecret) {
    let t: number | null = null;
    const signatures: string[] = [];
    for (const part of headers.signature.split(",")) {
      const index = part.indexOf("=");
      if (index === -1) continue;
      const key = part.slice(0, index).trim();
      const value = part.slice(index + 1).trim();
      if (key === "t" && /^[0-9]+$/.test(value)) t = Number(value);
      if (key === "v1" && value.includes(":")) signatures.push(value.slice(value.indexOf(":") + 1));
    }
    if (t !== null && Math.abs(nowSeconds - t) <= SIGNATURE_TOLERANCE_SECONDS) {
      const expected = createHmac("sha512", secrets.webhookSecret).update(`${t}.`).update(body).digest();
      if (signatures.some((hex) => /^[0-9a-f]{128}$/.test(hex) && timingSafeEqual(expected, Buffer.from(hex, "hex")))) {
        return true;
      }
    }
  }

  const legacy = headers.legacySignature ?? "";
  if (secrets.secretKey && /^[0-9a-f]{128}$/.test(legacy)) {
    const expected = createHmac("sha512", secrets.secretKey).update(body).digest();
    return timingSafeEqual(expected, Buffer.from(legacy, "hex"));
  }
  return false;
}

type PaystackCharge = {
  status?: unknown;
  reference?: unknown;
  amount?: unknown;
  currency?: unknown;
  channel?: unknown;
  paid_at?: unknown;
  customer?: { email?: unknown };
  metadata?: unknown;
};

/** The paid voucher, or null when the charge isn't a successful voucher payment for the amount we asked for. */
export function paidVoucher(charge: PaystackCharge): { metadata: VoucherMetadata; test: EnglishTest } | null {
  let metadata = charge.metadata;
  if (typeof metadata === "string") {
    try {
      metadata = JSON.parse(metadata);
    } catch {
      return null;
    }
  }
  if (!metadata || typeof metadata !== "object") return null;
  const meta = metadata as VoucherMetadata;
  if (meta.kind !== "test_voucher") return null;
  if (charge.status !== "success" || charge.currency !== "NGN") return null;
  if (typeof charge.amount !== "number" || charge.amount !== Number(meta.amount_kobo)) return null;
  const test = ENGLISH_TESTS.find((item) => item.id === meta.test_id);
  return test ? { metadata: meta, test } : null;
}

export type FeedProduct = {
  handle: string;
  variants: { title: string; price: string; available: boolean }[];
};

export type PartnerVoucher = { test: EnglishTest; partnerPriceUSD: number; partnerAvailable: boolean };

/** Each test's Nigeria voucher on the ApplyBoard store, plus the tests the store no longer lists. */
export function readPartnerVouchers(
  products: FeedProduct[],
  tests: EnglishTest[] = ENGLISH_TESTS,
): { found: PartnerVoucher[]; missing: EnglishTest[] } {
  const found: PartnerVoucher[] = [];
  const missing: EnglishTest[] = [];
  for (const test of tests) {
    const product = products.find((item) => item.handle === test.partnerHandle);
    const variant = product?.variants.find((item) => item.title.trim().toLowerCase() === "nigeria");
    const price = Number(variant?.price);
    if (!variant || !Number.isFinite(price) || price <= 0) {
      missing.push(test);
      continue;
    }
    found.push({ test, partnerPriceUSD: price, partnerAvailable: Boolean(variant.available) });
  }
  return { found, missing };
}

export function describePartnerChange(
  voucher: PartnerVoucher,
  previous: Pick<VoucherPriceDoc, "partnerPriceUSD" | "partnerAvailable"> | undefined,
): string | null {
  const stock = (available: boolean | null | undefined) => (available ? "in stock" : "not available");
  if (
    previous &&
    previous.partnerPriceUSD === voucher.partnerPriceUSD &&
    previous.partnerAvailable === voucher.partnerAvailable
  ) {
    return null;
  }
  const now = `$${voucher.partnerPriceUSD} ${stock(voucher.partnerAvailable)}`;
  if (!previous || previous.partnerPriceUSD == null) return `${voucher.test.title}: first sync, ${now}.`;
  return `${voucher.test.title}: was $${previous.partnerPriceUSD} ${stock(previous.partnerAvailable)}, now ${now}.`;
}

export function formspreeTestEndpoint(): string {
  return (process.env.FORMSPREE_TEST || process.env.VITE_FORMSPREE_TEST || "").trim();
}
