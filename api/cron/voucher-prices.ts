import { sendAlert, sendFormspree } from "../_lib/alert.js";
import {
  describePartnerChange,
  formspreeTestEndpoint,
  readPartnerVouchers,
  sanityServerClient,
  type FeedProduct,
} from "../_lib/voucher.js";
import { DEFAULT_MARKUP_USD, type VoucherPriceDoc } from "../../src/lib/voucherPricing.js";

/** Without `currency=USD` the store prices everything in the visitor's local currency, e.g. naira from Nigeria. */
const FEED_URL = "https://tests.applyboard.com/products.json?limit=250&currency=USD";

function answeredInUsd(response: Response): boolean {
  const currency = response.headers.get("set-cookie")?.match(/cart_currency=(\w+)/)?.[1];
  return !currency || currency === "USD";
}

function priceDocId(testId: string): string {
  return `voucherPrice-${testId}`;
}

/** Daily: copies ApplyBoard's Nigeria voucher prices and stock into Sanity, where the site and checkout read them. */
export async function GET(request: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const client = sanityServerClient(process.env.SANITY_WRITE_TOKEN?.trim());
  if (!client || !process.env.SANITY_WRITE_TOKEN) {
    await sendAlert("Voucher prices are not syncing", "SANITY_WRITE_TOKEN or the Sanity project id is missing on Vercel.");
    return Response.json({ ok: false, reason: "sanity_not_configured" }, { status: 500 });
  }

  const feedResponse = await fetch(FEED_URL, { headers: { Accept: "application/json" } }).catch(() => null);
  const feed = (await feedResponse?.json().catch(() => null)) as { products?: FeedProduct[] } | null;
  if (!feedResponse?.ok || !Array.isArray(feed?.products) || !answeredInUsd(feedResponse)) {
    const reason = !feedResponse?.ok
      ? `status ${feedResponse?.status ?? "none"} (a 403 or 429 usually means its bot protection blocked the request)`
      : !Array.isArray(feed?.products)
        ? "with a page that is not the product list (likely a bot check)"
        : "prices in a currency other than US dollars";
    await sendAlert(
      "Voucher prices are not syncing",
      `The ApplyBoard store answered ${reason}. The site keeps showing the last synced prices. Check https://tests.applyboard.com.`,
    );
    return Response.json({ ok: false, reason: "feed_unavailable" }, { status: 502 });
  }

  const { found, missing } = readPartnerVouchers(feed.products);
  const now = new Date().toISOString();

  let previous: VoucherPriceDoc[] = [];
  try {
    previous = await client.fetch<VoucherPriceDoc[]>(
      `*[_type == "voucherPrice" && !(_id in path("drafts.**"))]{testId, partnerPriceUSD, partnerAvailable}`,
    );
  } catch (error) {
    await sendAlert("Voucher prices are not syncing", `Sanity could not be read: ${String(error)}`);
    return Response.json({ ok: false, reason: "sanity_read_failed" }, { status: 502 });
  }
  const previousByTest = new Map(previous.map((doc) => [doc.testId, doc]));
  const changes = found
    .map((voucher) => describePartnerChange(voucher, previousByTest.get(voucher.test.id)))
    .filter((line): line is string => Boolean(line));

  const transaction = client.transaction();
  for (const { test, partnerPriceUSD, partnerAvailable } of found) {
    const id = priceDocId(test.id);
    const changed = describePartnerChange({ test, partnerPriceUSD, partnerAvailable }, previousByTest.get(test.id));
    transaction
      .createIfNotExists({
        _id: id,
        _type: "voucherPrice",
        testId: test.id,
        title: test.title,
        partnerHandle: test.partnerHandle,
        markupUSD: DEFAULT_MARKUP_USD,
        availability: "auto",
      })
      .patch(id, (patch) =>
        patch.set({
          title: test.title,
          partnerHandle: test.partnerHandle,
          partnerPriceUSD,
          partnerAvailable,
          lastSyncedAt: now,
          ...(changed ? { lastChangedAt: now } : {}),
        }),
      );
  }
  try {
    await transaction.commit();
  } catch (error) {
    await sendAlert("Voucher prices are not syncing", `Sanity rejected the update: ${String(error)}`);
    return Response.json({ ok: false, reason: "sanity_write_failed" }, { status: 502 });
  }

  if (missing.length > 0) {
    await sendAlert(
      "A voucher is missing from the ApplyBoard store",
      `${missing.map((test) => `${test.title} (${test.partnerHandle})`).join(", ")} had no Nigeria voucher today. ` +
        "The site keeps its last synced price. If ApplyBoard renamed the product, update partnerHandle in src/data/englishTests.ts.",
    );
  }

  let notified = false;
  if (changes.length > 0) {
    notified = await sendFormspree(formspreeTestEndpoint(), {
      form_type: "voucher_price_sync",
      _subject: `Voucher prices updated from ApplyBoard (${changes.length})`,
      message: [
        ...changes,
        "",
        "The website already shows the new prices (ApplyBoard price plus your markup).",
        "To change a markup, set a fixed price, or hide a test, open Voucher prices in Sanity Studio.",
      ].join("\n"),
    }).catch(() => false);
  }

  return Response.json({ ok: true, synced: found.length, missing: missing.map((test) => test.id), changes, notified });
}
