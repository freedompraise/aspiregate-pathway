import { sendAlert, sendFormspree } from "./_lib/alert.js";
import { formspreeTestEndpoint, isGenuinePaystackEvent, paidVoucher } from "./_lib/voucher.js";

export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  const genuine = isGenuinePaystackEvent(
    rawBody,
    {
      signature: request.headers.get("paystack-signature"),
      legacySignature: request.headers.get("x-paystack-signature"),
    },
    {
      webhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET?.trim(),
      secretKey: process.env.PAYSTACK_SECRET_KEY?.trim(),
    },
  );
  if (!genuine) return new Response(null, { status: 401 });

  let event: { event?: unknown; data?: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.event !== "charge.success" || !event.data) return new Response(null, { status: 200 });

  const data = event.data as Parameters<typeof paidVoucher>[0];
  const paid = paidVoucher(data);
  if (!paid) {
    if ((data.metadata as { kind?: unknown } | undefined)?.kind === "test_voucher") {
      await sendAlert(
        "A voucher payment didn't match its order",
        `Reference ${String(data.reference)} paid ${String(data.amount)} ${String(data.currency)}. Check it in Paystack before buying the voucher.`,
      );
    }
    return new Response(null, { status: 200 });
  }

  const { metadata, test } = paid;
  const amountNgn = Number(data.amount) / 100;
  const sent = await sendFormspree(formspreeTestEndpoint(), {
    form_type: "test_voucher",
    payload_version: 2,
    _subject: `Test voucher paid — ${test.title}`,
    test: test.title,
    test_id: test.id,
    amount_usd: metadata.amount_usd,
    amount_ngn: amountNgn,
    currency: "NGN",
    full_name: metadata.full_name,
    email: data.customer?.email ?? "",
    _replyto: data.customer?.email ?? "",
    whatsapp: metadata.whatsapp,
    booking_notes: metadata.booking_notes,
    payment_channel: data.channel ?? "",
    paid_at: data.paid_at ?? "",
    paystack_reference: data.reference ?? "",
  }).catch(() => false);
  if (!sent) {
    console.error("paystack-webhook: Formspree notification failed", data.reference);
    return new Response("Notification failed", { status: 500 });
  }

  return new Response(null, { status: 200 });
}
