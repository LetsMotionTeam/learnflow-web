import { DraftNotice } from "@/components/draft-notice";
import { SiteShell } from "@/components/site-shell";
import { LEARNER_ORIGIN } from "@/lib/convex-url";
import { CONTACT_EMAIL, OPERATOR, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy policy (draft) — LearnFlow",
  description: `Draft privacy policy for LearnFlow, operated by ${OPERATOR}. Covers studio accounts and learner names, emails, scores, and answers.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <SiteShell>
      <article className="site-prose">
        <DraftNotice />
        <p className="site-kicker">13 December 2026 · Draft</p>
        <h1>Privacy policy</h1>
        <p>
          LearnFlow is operated by {OPERATOR}. This draft describes what the studio and a published lesson collect, based on how the product works today.
          It is not a promise that every privacy law is met. Contact <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>Studio accounts</h2>
        <p>If you create an account, we ask for:</p>
        <ul>
          <li>Your name</li>
          <li>Your email address</li>
          <li>A password</li>
        </ul>
        <p>
          The password is used to sign you in. We do not ask for a payment card. If you reset a password, we email a short code.
          Signing in keeps a session in the browser. Account data and lessons are stored in our application database (Convex).
        </p>

        <h2>What a learner sends</h2>
        <p>
          A learner does not create an account. They open a link. The lesson can ask for a name and an email. If they enter them, we store them with the attempt so the publishing account can see who finished.
          If they do not, the attempt can still be stored without a name.
        </p>
        <p>For each finished attempt, the results page can include:</p>
        <ul>
          <li>Name and email, when the learner entered them</li>
          <li>When they started and finished, and how long it took</li>
          <li>Score, outcome (such as passed, failed, or completed), and which attempt number it was</li>
          <li>Each answer, and whether it was correct</li>
          <li>Pages they opened, time on those pages, visits, clicks, and idle time</li>
        </ul>
        <p>
          The account that published the link can open that dashboard and export a CSV, the answers, JSON, or a PNG summary.
          Other visitors do not get that dashboard by opening the learner link.
        </p>

        <h2>Files you upload</h2>
        <p>
          Images and other files you add in the studio are sent to the learner site that serves published links
          ({LEARNER_ORIGIN}). The published lesson is served from that site.
        </p>

        <h2>Membership and Gumroad</h2>
        <p>
          The free plan does not ask for a card. Membership is sold on Gumroad, not inside the studio. Gumroad handles the payment, the receipt, and the buyer’s card details under Gumroad’s own policy.
          If you paste a license key into the studio, we send it to Gumroad to check that it is an active membership for this product.
          We keep a record of which systems that membership is active on, up to 2. That record is stored with this application, not as a copy of your card.
        </p>

        <h2>Analytics</h2>
        <p>
          Google Analytics 4 or Google Tag Manager is loaded only when this deployment was built with a measurement ID.
          When that ID is not set, those scripts are not on the page, and this site does not set an analytics cookie of its own.
          When an ID is set, Google may receive the page address and technical data such as the browser, under Google’s terms.
          The studio and the lesson still work if analytics is off.
        </p>
        <p>
          The host that serves the site may keep ordinary connection logs. This draft does not list a log retention period.
        </p>

        <h2>How this is used</h2>
        <p>We use the data to:</p>
        <ul>
          <li>Run the studio and keep you signed in</li>
          <li>Publish the learner link</li>
          <li>Show results to the account that published the lesson</li>
          <li>Check a membership key when you publish past the free allowance</li>
        </ul>
        <p>
          This draft does not describe a sale of account or learner data. We do not use learner answers to advertise to those learners.
          A lawyer should confirm that sentence against the laws that apply to {OPERATOR} before this draft is treated as final.
        </p>

        <h2>How long it is kept</h2>
        <p>
          We have not published a retention schedule. Results stay so the publishing account can review them.
          To ask about access or deletion, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address concerned, and say which lesson or account.
          The publishing organization should also keep its own record of what it asked learners to enter.
        </p>

        <h2>Schools and younger learners</h2>
        <p>
          Schools, universities, and other organizations use LearnFlow with their own people. LearnFlow does not check a learner’s age and does not require a learner account.
          If you ask students, including children, for a name or email, you are responsible for deciding whether you may do that and for following the rules that apply to your organization.
          This draft does not claim compliance with any specific child-privacy law.
        </p>

        <h2>Changes</h2>
        <p>
          When this text changes, the date at the top of the page will change. The draft notice stays until {OPERATOR} removes it after review.
        </p>
      </article>
    </SiteShell>
  );
}
