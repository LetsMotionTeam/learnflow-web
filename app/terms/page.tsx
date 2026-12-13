import { DraftNotice } from "@/components/draft-notice";
import { SiteShell } from "@/components/site-shell";
import { FREE_LINKS } from "@/lib/offers";
import { CONTACT_EMAIL, MEMBERSHIP_TERMS, MEMBERSHIP_URL, OPERATOR, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of use (draft) — LearnFlow",
  description: `Draft terms for LearnFlow, operated by ${OPERATOR}. Free plan limits, the Gumroad membership, and responsibility for learner names and emails.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <SiteShell>
      <article className="site-prose">
        <DraftNotice />
        <p className="site-kicker">13 December 2026 · Draft</p>
        <h1>Terms of use</h1>
        <p>
          These draft terms cover the LearnFlow studio at this site, operated by {OPERATOR}.
          They describe the product as it works today. They do not choose a governing law or a court. Add that after a legal review.
          Contact <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>The service</h2>
        <p>
          LearnFlow lets you build a short interactive lesson in the browser, publish it as a link, and read results for that link.
          A learner opens the link without creating an account. The Adobe Express add-on is a separate product. This site does not replace it.
        </p>
        <p>
          You can build without an account. That copy stays in the browser and does not create a learner link.
          A link requires an account.
        </p>

        <h2>Free plan</h2>
        <p>A free account can publish:</p>
        <ul>
          <li>{FREE_LINKS.lesson} lesson links</li>
          <li>{FREE_LINKS.exam} exam links</li>
          <li>{FREE_LINKS.training} training links</li>
        </ul>
        <p>
          No card is required. Updating a link that was published on the free plan does not use another slot.
          Results for those links stay available in the studio. Publishing another link past those counts needs a membership.
        </p>

        <h2>Membership</h2>
        <p>
          Membership is sold on Gumroad, at <a href={MEMBERSHIP_URL}>the LearnFlow listing</a>. LearnFlow does not take the card payment.
          The listing prices, which are $10 a month with no discount on longer terms, are:
        </p>
        <ul>
          {MEMBERSHIP_TERMS.map((item) => (
            <li key={item.term}>{item.term}: {item.price}</li>
          ))}
        </ul>
        <p>
          Gumroad’s listing for this product says no refunds. Refund requests go to Gumroad, under Gumroad’s rules.
          After checkout, you paste the license key into the studio. The studio checks with Gumroad that the key is an active membership for this product.
          One membership can be active on 2 systems. Deactivate one in the studio before you activate it on another.
          A link that was published with a membership needs an active key to update.
        </p>

        <h2>Your account</h2>
        <p>
          You need a name, an email, and a password to publish. Use an email you can open, because password resets go there.
          You are responsible for activity under your account. Do not share the password.
        </p>

        <h2>Learner names and emails</h2>
        <p>
          If your lesson asks a learner for a name or email, you are responsible for having a proper reason to collect that, and for telling them what you will do with it.
          That includes students and employees. LearnFlow stores what they submit, with their score, answers, and timing, so your account can review the results and export them.
          Do not ask for information you do not need for that review.
        </p>

        <h2>Your lessons</h2>
        <p>
          You keep the lessons and questions you write. You give {OPERATOR} permission to host them, serve the learner link, and store the results, so the product can run.
          Do not upload content you do not have the right to use. {OPERATOR} keeps the LearnFlow name, the studio, and the brand artwork.
        </p>

        <h2>Acceptable use</h2>
        <p>Do not use LearnFlow to:</p>
        <ul>
          <li>Break the law, or ask learners to submit information you are not allowed to collect</li>
          <li>Interfere with the service, the license check, or another account</li>
          <li>Resell the membership key as if it were a separate product</li>
        </ul>

        <h2>Availability</h2>
        <p>
          The studio and published links are provided as they are. This draft does not promise that the site will be up, that a lesson will be finished in a set number of minutes, or that results will raise a score.
          Features described on the homepage are the ones in the product now. A membership does not add a feature the studio does not have.
        </p>
        <p>
          To the extent the law allows, {OPERATOR} is not liable for lost lesson data, lost results, or decisions you make from a dashboard.
          A lawyer should rewrite this limitation for the places you operate before you remove the draft notice.
        </p>

        <h2>Changes</h2>
        <p>
          {OPERATOR} may update these terms by changing this page. The date at the top will change. The draft notice stays until it is removed after review.
        </p>
      </article>
    </SiteShell>
  );
}
