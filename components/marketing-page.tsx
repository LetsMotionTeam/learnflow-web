import { PlanCards } from "@/components/plan-cards";
import { SiteShell } from "@/components/site-shell";
import { FREE_LINKS } from "@/lib/offers";
import { MEMBERSHIP_URL } from "@/lib/site";

const WALKTHROUGH = "https://www.linkedin.com/feed/update/urn:li:ugcPost:7476956576357154816/";

const CARDS = [
  "Multiple choice",
  "True / false",
  "Scenario",
  "Flashcard",
  "Fill the blank",
  "Hotspot image",
  "Guided screenshot",
  "Connect pairs",
  "Quest list",
  "Live poll",
  "Badge",
  "Bonus wheel",
];

export function MarketingPage() {
  return (
    <SiteShell>
      <section className="site-hero">
        <div>
          <p className="site-kicker">Schools, universities, and teams</p>
          <h1>See which question they <em>missed</em>.</h1>
          <p className="site-lead">
            Share a short interactive lesson by link. A learner opens it and can finish in a few minutes, without an account.
            You see who finished, which questions they missed, and who to follow up with, so you can change the lesson or help the people who struggled.
          </p>
          <div className="site-actions">
            <a className="site-btn site-btn-dark" href="/studio">Open the studio</a>
            <a className="site-btn site-btn-line" href="/pricing">See pricing</a>
          </div>
          <p className="site-compat">No learner account · Free plan, no card · Results on every published link</p>
        </div>
        <img className="site-banner" src="/brand/banner.jpg" alt="LearnFlow: a short lesson on the page, with quizzes and progress" />
      </section>

      <section id="how" className="site-section">
        <p className="site-kicker">How it works</p>
        <h2>A lesson, a link, then the people to follow up with</h2>
        <ol className="site-steps">
          <li>
            <strong>1. Write a short lesson</strong>
            <span>Start from one of 50 templates, or a blank page. Click the question and type. The lesson is meant to take the learner a few minutes.</span>
          </li>
          <li>
            <strong>2. Send the link</strong>
            <span>The learner opens it in the browser and does not create an account. A free account publishes {FREE_LINKS.lesson} lessons, {FREE_LINKS.exam} exams, and {FREE_LINKS.training} trainings. Publishing the same link again after an edit does not use another slot.</span>
          </li>
          <li>
            <strong>3. Read the results</strong>
            <span>Open the results for that link. Check the pass rate, the questions people missed, and the follow-up list. Use that to revise the lesson or help the people who did not pass.</span>
          </li>
        </ol>
      </section>

      <section id="results" className="site-section">
        <p className="site-kicker">Results</p>
        <h2>A results page for every link</h2>
        <p className="site-lead">
          After someone finishes, the account that published the link can open a dashboard for that lesson. These are the figures it shows. It does not score anything you did not put in the lesson.
        </p>
        <div className="site-feature-grid">
          <article>
            <h3>At a glance</h3>
            <p>Learners, attempts, pass rate, average score, and average time on that link.</p>
          </article>
          <article>
            <h3>The question they missed</h3>
            <p>Each question, hardest first, with the share of answers that were correct.</p>
          </article>
          <article>
            <h3>Score bands</h3>
            <p>Attempts grouped as 0–20, 20–40, 40–60, 60–80, and 80–100.</p>
          </article>
          <article>
            <h3>Follow up, then export</h3>
            <p>A short list of learners who failed or scored under 60%. The full attempt list is on the same page. Export a CSV or the answers. JSON and a PNG summary are there too.</p>
          </article>
        </div>
      </section>

      <section id="cards" className="site-section site-split">
        <div>
          <p className="site-kicker">What a page can hold</p>
          <h2>The same cards as the expanded add-on</h2>
          <p>Not a single quiz widget. Each card has its own face: a question with choices, a true or false, a branch, a flashcard, a list, a hotspot, a wheel.</p>
          <ul className="site-pills">
            {CARDS.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <a className="site-video" href={WALKTHROUGH}>
          <img src="/brand/walkthrough.png" alt="Watch the LearnFlow walkthrough" />
          <span>Watch the walkthrough</span>
        </a>
      </section>

      <section id="pricing" className="site-section">
        <p className="site-kicker">Pricing</p>
        <h2>Try it with a class. No card.</h2>
        <p className="site-lead">
          A free account can publish {FREE_LINKS.lesson} lessons, {FREE_LINKS.exam} exams, and {FREE_LINKS.training} trainings, and keeps the results for those links.
          Membership is $10 a month on Gumroad when you need to publish more. Longer terms are the same rate. A year is $120.
          Schools, universities, and training centers can email us for a special offer.
        </p>
        <PlanCards />
        <p className="site-compat site-follow">
          <a href="/pricing">Pricing details</a>
          {" · "}
          <a href={MEMBERSHIP_URL} target="_blank" rel="noopener noreferrer">Membership on Gumroad</a>
        </p>
      </section>

      <section className="site-section">
        <p className="site-kicker">Questions</p>
        <h2>Before you send a link</h2>
        <div className="site-faq">
          <details open>
            <summary>Do learners need an account?</summary>
            <p>No. They open the link. The lesson can ask for a name and email so the results page can show who finished. Building without an account keeps the lesson in this browser and does not create a link.</p>
          </details>
          <details>
            <summary>What do I see after someone finishes?</summary>
            <p>Learners, attempts, pass rate, average score, average time, and question accuracy, with the hardest questions first. Score bands run from 0–20 up to 80–100. A short list names learners who failed or scored under 60%. You can export a CSV, the answers, JSON, or a PNG summary.</p>
          </details>
          <details>
            <summary>What can I publish before I pay?</summary>
            <p>A free account can publish {FREE_LINKS.lesson} lessons, {FREE_LINKS.exam} exams, and {FREE_LINKS.training} trainings. Each one is a real link a learner can open. Publishing the same one again, after you edit it, does not use a new slot. No card.</p>
          </details>
          <details>
            <summary>What does the membership change?</summary>
            <p>It lets you publish past that free allowance. After checkout on Gumroad, paste the license key into the studio. The studio checks that the key is an active membership for this product. The same key can be active on 2 systems. Deactivate one in the studio when you want to use it on another. A month is $10. Three months is $30, six months is $60, a year is $120, and two years is $240.</p>
          </details>
          <details>
            <summary>Does a longer term cost less per month?</summary>
            <p>No. The prices on the listing are $10 times the number of months. The checkout page is where you pick the term.</p>
          </details>
          <details>
            <summary>Where does the payment happen?</summary>
            <p>On Gumroad, not inside the studio. Gumroad’s listing for this product says no refunds. The free plan does not ask for a card.</p>
          </details>
          <details>
            <summary>Does this replace the Adobe Express add-on?</summary>
            <p>No. The add-on still runs inside Express. This site is the studio: the same kind of lesson, on a wide canvas, with a results page for each link you publish.</p>
          </details>
        </div>
      </section>
    </SiteShell>
  );
}
