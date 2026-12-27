import { PlanCards } from "@/components/plan-cards";
import { SiteShell } from "@/components/site-shell";
import { FREE_LINKS } from "@/lib/offers";
import { MEMBERSHIP_TERMS, MEMBERSHIP_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Pricing — LearnFlow",
  description: `Free: ${FREE_LINKS.lesson} lesson links, ${FREE_LINKS.exam} exam links, and ${FREE_LINKS.training} training links, no card. Membership is $10 a month on Gumroad. Longer terms use the same monthly rate. Schools, universities, and training centers can email for a special offer.`,
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <SiteShell>
      <section className="site-section">
        <p className="site-kicker">Pricing</p>
        <h1>Free for a class to try. <em>Membership</em> when you need more links.</h1>
        <p className="site-lead">
          A free account publishes {FREE_LINKS.lesson} lesson links, {FREE_LINKS.exam} exam links, and {FREE_LINKS.training} training links, and keeps a results page for each one.
          There is no card. Membership is $10 a month, checked in the studio with a Gumroad license key, when you want to publish past that.
          Schools, universities, and training centers can email us for a special offer.
        </p>
        <PlanCards />
        <h2 className="site-follow">The paid terms</h2>
        <p className="site-lead">
          Checkout is on Gumroad. You pick the term there. Every term is $10 times the number of months, so a longer term is not a discount.
        </p>
        <ul className="site-terms">
          {MEMBERSHIP_TERMS.map((item) => (
            <li key={item.term}><strong>{item.term}</strong> {item.price}</li>
          ))}
        </ul>
        <p className="site-lead">
          After checkout, paste the license key into the studio. The studio asks Gumroad if that key is still an active membership for this product.
          One membership stays active on 2 systems. Deactivate one in the studio to use another.
          A link published on the free allowance can be updated later without a membership. A link published with a membership needs an active key to update.
        </p>
        <p className="site-actions">
          <a className="site-btn site-btn-green" href={MEMBERSHIP_URL} target="_blank" rel="noopener noreferrer">Get the membership</a>
        </p>
        <div className="site-faq">
          <details open>
            <summary>What can I publish before I pay?</summary>
            <p>A free account can publish {FREE_LINKS.lesson} lessons, {FREE_LINKS.exam} exams, and {FREE_LINKS.training} trainings. Each one is a real link. Publishing the same one again, after you edit it, does not use a new slot. Building without an account keeps the work in this browser and does not create a link.</p>
          </details>
          <details>
            <summary>Where does the payment happen?</summary>
            <p>On Gumroad, not inside the studio. The button opens the LearnFlow membership. Gumroad’s listing for this product says no refunds. LearnFlow does not collect a card number.</p>
          </details>
          <details>
            <summary>Does the yearly plan cost less per month?</summary>
            <p>No. A year is $120. Two years is $240. The checkout page is where you pick the term.</p>
          </details>
        </div>
      </section>
    </SiteShell>
  );
}
