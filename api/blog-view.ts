import { createClient } from "@sanity/client";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|vercel-screenshot/i;

/** Stored apart from the post so publishing a draft never resets the count. */
function viewsDocumentId(postId: string): string {
  return `postViews-${postId}`;
}

export async function POST(request: Request): Promise<Response> {
  const token = process.env.SANITY_WRITE_TOKEN;
  const projectId = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || "production";
  if (!token || !projectId) return new Response(null, { status: 204 });

  if (BOT_PATTERN.test(request.headers.get("user-agent") ?? "")) {
    return new Response(null, { status: 204 });
  }

  let slug = "";
  try {
    const body = (await request.json()) as { slug?: unknown };
    slug = typeof body.slug === "string" ? body.slug.trim() : "";
  } catch {
    return new Response("Invalid body", { status: 400 });
  }
  if (!SLUG_PATTERN.test(slug) || slug.length > 120) {
    return new Response("Invalid slug", { status: 400 });
  }

  const client = createClient({ projectId, dataset, apiVersion: "2024-05-01", token, useCdn: false });

  const postId = await client.fetch<string | null>(
    `*[_type == "blogPost" && slug.current == $slug && !(_id in path("drafts.**"))][0]._id`,
    { slug },
  );
  if (!postId) return new Response("Not found", { status: 404 });

  const id = viewsDocumentId(postId);
  await client
    .transaction()
    .createIfNotExists({
      _id: id,
      _type: "postViews",
      post: { _type: "reference", _ref: postId, _weak: true },
      count: 0,
    })
    .patch(id, (patch) => patch.inc({ count: 1 }).set({ lastViewedAt: new Date().toISOString() }))
    .commit({ visibility: "async" });

  return new Response(null, { status: 204 });
}
