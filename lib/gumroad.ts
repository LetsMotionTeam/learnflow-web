export const GUMROAD_PRODUCT_ID = "OLQLyZF68Q_x8tpEt_ga_w==";
export const GUMROAD_PERMALINK = "gajbtd";
export const MEMBERSHIP_URL = "https://letsmotion.gumroad.com/l/gajbtd";

export type GumroadBody = {
  success?: boolean;
  purchase?: {
    product_id?: string;
    permalink?: string;
    refunded?: boolean;
    chargebacked?: boolean;
    disputed?: boolean;
    dispute_won?: boolean;
    subscription_ended_at?: string | null;
    subscription_failed_at?: string | null;
    recurrence?: string;
  };
};

export type LicenseVerdict =
  | { ok: true; recurrence: string | null }
  | { ok: false; reason: "invalid" | "inactive" | "wrong-product" };

export function interpretGumroad(body: GumroadBody | null | undefined): LicenseVerdict {
  if (!body || body.success !== true || !body.purchase) return { ok: false, reason: "invalid" };
  const purchase = body.purchase;
  const productOk = purchase.product_id === GUMROAD_PRODUCT_ID || purchase.permalink === GUMROAD_PERMALINK;
  if (!productOk) return { ok: false, reason: "wrong-product" };
  if (purchase.refunded || purchase.chargebacked) return { ok: false, reason: "inactive" };
  if (purchase.disputed && purchase.dispute_won !== true) return { ok: false, reason: "inactive" };
  if (purchase.subscription_failed_at) return { ok: false, reason: "inactive" };
  if (purchase.subscription_ended_at) return { ok: false, reason: "inactive" };
  return { ok: true, recurrence: purchase.recurrence ?? null };
}

export function licenseMessage(reason: string): string {
  if (reason === "inactive") return "This membership is not active. It may be cancelled, refunded, or unpaid.";
  if (reason === "wrong-product") return "That key is for a different product. Paste the LearnFlow membership key.";
  if (reason === "unavailable") return "Could not reach Gumroad to check the license. Try again.";
  if (reason === "seats") return "This membership is already active on 2 systems. Deactivate one, then activate it here.";
  return "That key does not match the LearnFlow membership.";
}
