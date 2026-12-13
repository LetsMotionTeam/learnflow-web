import { GUMROAD_PRODUCT_ID, interpretGumroad, type GumroadBody, type LicenseVerdict } from "@/lib/gumroad";
import { claimSeat, hashLicenseKey, releaseAll, releaseDevice, releaseSeat } from "@/lib/license-seats";

const hits = new Map<string, { n: number; reset: number }>();

export async function POST(request: Request) {
  if (limited(request)) {
    return Response.json({ ok: false, reason: "unavailable" }, { status: 429 });
  }
  let licenseKey = "";
  let deviceId = "";
  let label = "";
  let action: "activate" | "deactivate" | "release" = "activate";
  let seatId = "";
  try {
    const body = (await request.json()) as {
      licenseKey?: unknown;
      deviceId?: unknown;
      label?: unknown;
      action?: unknown;
      seatId?: unknown;
    };
    licenseKey = typeof body.licenseKey === "string" ? body.licenseKey.trim() : "";
    deviceId = typeof body.deviceId === "string" ? body.deviceId.trim() : "";
    label = typeof body.label === "string" ? body.label : "";
    seatId = typeof body.seatId === "string" ? body.seatId.trim() : "";
    if (body.action === "deactivate" || body.action === "release") action = body.action;
  } catch {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }
  if (licenseKey.length < 8 || licenseKey.length > 200 || !/^[A-Za-z0-9-]{16,80}$/.test(deviceId)) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const verdict = await verifyGumroad(licenseKey);
  const keyHash = hashLicenseKey(licenseKey);

  try {
    if (action === "deactivate") {
      if (verdict && !verdict.ok) {
        if (verdict.reason === "inactive") await releaseAll(keyHash);
        return Response.json(verdict);
      }
      await releaseDevice(keyHash, deviceId);
      return Response.json({ ok: true, deactivated: true });
    }

    if (!verdict) return Response.json({ ok: false, reason: "unavailable" }, { status: 503 });
    if (!verdict.ok) {
      if (verdict.reason === "inactive") await releaseAll(keyHash);
      return Response.json(verdict);
    }

    if (action === "release") {
      if (!/^[A-Za-z0-9-]{16,80}$/.test(seatId)) return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
      const released = await releaseSeat(keyHash, seatId);
      return Response.json({ ok: released.ok, released: released.ok, seats: released.seats, reason: released.ok ? "" : "invalid" });
    }

    const claimed = await claimSeat(keyHash, deviceId, label);
    if (!claimed.ok) return Response.json({ ok: false, reason: "seats", seats: claimed.seats });
    return Response.json({ ok: true, activated: true, seats: claimed.seats, recurrence: verdict.recurrence });
  } catch {
    return Response.json({ ok: false, reason: "unavailable" }, { status: 503 });
  }
}

async function verifyGumroad(licenseKey: string): Promise<LicenseVerdict | null> {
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
    return interpretGumroad(payload);
  } catch {
    return null;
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
