import { exchangeRateUrl, parseUsdToNgnRate, usdToNgnKobo } from "../src/lib/nairaConversion.js";
import { sendAlert } from "./_lib/alert.js";
import {
  loadVoucherTests,
  PAYSTACK_CHANNELS,
  parseCheckoutInput,
  voucherMetadata,
  voucherReference,
} from "./_lib/voucher.js";

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  const rateKey = (process.env.EXCHANGE_RATE_API_KEY || process.env.VITE_EXCHANGE_RATE_API_KEY || "").trim();
  if (!secretKey || !rateKey) {
    await sendAlert("Voucher checkout is switched off", "PAYSTACK_SECRET_KEY or the exchange-rate key is missing on Vercel.");
    return json({ error: "Card payment isn't set up yet." }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const parsed = parseCheckoutInput(body, await loadVoucherTests());
  if ("error" in parsed) return json({ error: parsed.error }, 400);
  const { input } = parsed;

  let amountKobo: number;
  try {
    const rateResponse = await fetch(exchangeRateUrl(rateKey));
    if (!rateResponse.ok) throw new Error(`Exchange rate answered ${rateResponse.status}`);
    amountKobo = usdToNgnKobo(input.test.priceUSD, parseUsdToNgnRate(await rateResponse.json()).rate);
  } catch (error) {
    await sendAlert("Voucher checkout can't get the naira rate", String(error));
    return json({ error: "We couldn't load today's naira rate." }, 502);
  }

  const reference = voucherReference(input.test.id);
  const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      amount: amountKobo,
      currency: "NGN",
      reference,
      channels: PAYSTACK_CHANNELS,
      metadata: voucherMetadata(input, amountKobo),
    }),
  }).catch(() => null);

  const result = (await paystackResponse?.json().catch(() => null)) as
    | { status?: boolean; message?: string; data?: { access_code?: string; reference?: string } }
    | null;
  if (!paystackResponse?.ok || !result?.status || !result.data?.access_code) {
    await sendAlert(
      "Paystack refused to start a voucher payment",
      `Status ${paystackResponse?.status ?? "none"}: ${result?.message ?? "no message"}. Customers are being sent to WhatsApp instead.`,
    );
    return json({ error: "Payment could not start." }, 502);
  }

  return json({
    accessCode: result.data.access_code,
    reference: result.data.reference ?? reference,
    amountNgn: amountKobo / 100,
  });
}
