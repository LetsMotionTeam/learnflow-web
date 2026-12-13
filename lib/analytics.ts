export type AnalyticsTag = { kind: "ga4" | "gtm"; id: string };

/** GA4 (`G-…`) or Google Tag Manager (`GTM-…`). Anything else, including empty, loads nothing. */
export function analyticsTag(raw: string | undefined): AnalyticsTag | null {
  const id = raw?.trim() ?? "";
  if (/^G-[A-Z0-9]+$/.test(id)) return { kind: "ga4", id };
  if (/^GTM-[A-Z0-9]+$/.test(id)) return { kind: "gtm", id };
  return null;
}
