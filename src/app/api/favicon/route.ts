import { db2 } from "@/db";
import { siteSettings } from "@/db/schema";
import { BRAND_FAVICON } from "@/lib/brand";
import { ensureStoreTables } from "@/lib/store-tables";
import { inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

const CACHE_HEADERS = {
  // Cache for 5 minutes so a logo change in the admin panel reflects quickly.
  "Cache-Control": "public, max-age=300, s-maxage=300",
};

/** Decode a `data:image/...;base64,....` URL into bytes + content type. */
function decodeDataUrl(dataUrl: string): { bytes: Buffer; contentType: string } | null {
  const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(dataUrl);
  if (!match) return null;
  const contentType = match[1] || "image/png";
  const payload = match[3] || "";
  const bytes = match[2]
    ? Buffer.from(payload, "base64")
    : Buffer.from(decodeURIComponent(payload), "utf8");
  return { bytes, contentType };
}

/**
 * Serves the browser tab icon.
 *
 * Priority:
 *   1. `favicon_url`  — the DEDICATED favicon set in Admin → Site Controls
 *                       (independent image, PNG transparency supported).
 *   2. `logo_url`     — fallback for stores that never set a separate favicon.
 *   3. the bundled brand icon, then a 1x1 transparent PNG.
 *
 * The bundled default is served from /brand by redirect rather than proxied:
 * it is a static file on the same origin, so there is nothing to fetch.
 */
export async function GET() {
  let faviconUrl = "";
  let logoUrl = "";
  try {
    await ensureStoreTables();
    const rows = await db2.select()
      .from(siteSettings)
      .where(inArray(siteSettings.settingKey, ["favicon_url", "logo_url"]));
    for (const row of rows) {
      const value = String(row.value ?? "").trim();
      if (row.settingKey === "favicon_url") faviconUrl = value;
      if (row.settingKey === "logo_url") logoUrl = value;
    }
  } catch {
    // DB offline — fall through to the default logo.
  }

  // Dedicated favicon wins; the logo is only a fallback.
  const sources = [faviconUrl, logoUrl].filter(Boolean);

  // Uploaded images are stored as Base64 data URLs — serve them directly.
  for (const source of sources) {
    if (!source.startsWith("data:")) continue;
    const decoded = decodeDataUrl(source);
    if (decoded) {
      return new Response(new Uint8Array(decoded.bytes), {
        headers: { "Content-Type": decoded.contentType, ...CACHE_HEADERS },
      });
    }
  }

  const candidates = sources.filter((url) => url && /^https?:\/\//i.test(url));

  for (const url of candidates) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
      clearTimeout(timer);
      if (!response.ok) continue;
      const contentType = response.headers.get("content-type") ?? "image/png";
      if (!contentType.startsWith("image/")) continue;
      const bytes = await response.arrayBuffer();
      return new Response(bytes, {
        headers: { "Content-Type": contentType, ...CACHE_HEADERS },
      });
    } catch {
      // Try the next candidate.
    }
  }

  /* Nothing configured — hand back the bundled brand icon. A relative
     redirect keeps this one line and lets the CDN cache the static file. */
  return new Response(null, {
    status: 307,
    headers: { Location: BRAND_FAVICON, ...CACHE_HEADERS },
  });

}
