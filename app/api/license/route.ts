import { GUMROAD_PRODUCT_ID, interpretGumroad, type GumroadBody } from "@/lib/gumroad";

const hits = new Map<string, { n: number; reset: number }>();

export async function POST(request: Request) {
  if (limited(request)) {
    return Response.json({ ok: false, reason: "unavailable" }, { status: 429 });
  }
  let licenseKey = "";
  try {
    const body = (await request.json()) as { licenseKey?: unknown };
    licenseKey = typeof body.licenseKey === "string" ? body.licenseKey.trim() : "";
  } catch {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }
  if (licenseKey.length < 8 || licenseKey.length > 200) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  try {
    const response = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        product_id: GUMROAD_PRODUCT_ID,
        license_key: licenseKey,
        increment_uses_count: "false",
      }),
      signal: AbortSignal.timeout(10000),
    });
    const payload = (await response.json()) as GumroadBody;
    return Response.json(interpretGumroad(payload));
  } catch {
    return Response.json({ ok: false, reason: "unavailable" }, { status: 503 });
  }
}

function limited(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || "local";
  const now = Date.now();
  const row = hits.get(ip);
  if (!row || row.reset < now) {
    hits.set(ip, { n: 1, reset: now + 10 * 60 * 1000 });
    return false;
  }
  row.n += 1;
  return row.n > 30;
}
