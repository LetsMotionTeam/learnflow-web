import { MarketingPage } from "@/components/marketing-page";
import { FREE_LINKS } from "@/lib/offers";
import { CONTACT_EMAIL, HOME_DESCRIPTION, HOME_TITLE, MEMBERSHIP_URL, OPERATOR, pageMetadata, SITE_URL } from "@/lib/site";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "LearnFlow",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  image: `${SITE_URL}/og.png`,
  description: HOME_DESCRIPTION,
  isAccessibleForFree: true,
  offers: [
    {
      "@type": "Offer",
      name: "Free",
      price: "0",
      priceCurrency: "USD",
      url: SITE_URL,
      description: `Free plan: ${FREE_LINKS.lesson} lesson links, ${FREE_LINKS.exam} exam links, and ${FREE_LINKS.training} training links. No card.`,
    },
    {
      "@type": "Offer",
      name: "Membership",
      price: "10",
      priceCurrency: "USD",
      url: MEMBERSHIP_URL,
      description: "Membership at $10 per month on Gumroad. Longer terms use the same monthly rate.",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: "10",
        priceCurrency: "USD",
        unitText: "MONTH",
      },
    },
    {
      "@type": "Offer",
      name: "Schools & Training Centers",
      url: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("LearnFlow — Special Offer for Schools & Training Centers")}`,
      description: "Special offer for K–12 schools, universities, and training centers. Email to talk about a tailored setup.",
    },
  ],
  publisher: {
    "@type": "Organization",
    name: OPERATOR,
    email: CONTACT_EMAIL,
    url: SITE_URL,
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MarketingPage />
    </>
  );
}
