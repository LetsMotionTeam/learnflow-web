import type { Metadata } from "next";
import { MEMBERSHIP_URL } from "./gumroad";
import { FREE_LINKS } from "./offers";

export const SITE_URL = "https://learnflowapp.letsmotion.net";
export const OPERATOR = "LetsMotion";
export const CONTACT_EMAIL = "abbas.seyyedi@gmail.com";

export { MEMBERSHIP_URL };

/** Display prices for the Gumroad listing. Same $10 rate on every term. */
export const MEMBERSHIP_TERMS = [
  { term: "Month", price: "$10" },
  { term: "3 months", price: "$30" },
  { term: "6 months", price: "$60" },
  { term: "Year", price: "$120" },
  { term: "2 years", price: "$240" },
] as const;

export const FREE_PLAN_LINE = `${FREE_LINKS.lesson} lesson links, ${FREE_LINKS.exam} exam links, and ${FREE_LINKS.training} training links`;

export const HOME_TITLE = "LearnFlow — see which question they missed";

export const HOME_DESCRIPTION = `Share a short lesson by link. Learners need no account. Each link has results: pass rate, the questions people missed, and who to follow up. Free for ${FREE_LINKS.lesson} lessons, ${FREE_LINKS.exam} exams, and ${FREE_LINKS.training} trainings.`;

const GOOGLE_SITE_VERIFICATION = /^[A-Za-z0-9_-]{8,128}$/;

/** Content value for the Search Console meta tag. Empty unless the build set a real token. */
export function googleSiteVerification(): string | undefined {
  const value = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  if (!value || !GOOGLE_SITE_VERIFICATION.test(value)) return undefined;
  return value;
}

const SHARE_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "LearnFlow. See which question they missed.",
} as const;

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "LearnFlow",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SHARE_IMAGE.url],
    },
  };
}
