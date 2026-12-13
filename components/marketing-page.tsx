const BUY = "https://letsmotion.gumroad.com/l/gajbtd";
const WALKTHROUGH = "https://www.linkedin.com/feed/update/urn:li:ugcPost:7476956576357154816/";

const TERMS = [
  ["Month", "$10"],
  ["3 months", "$30"],
  ["6 months", "$60"],
  ["Year", "$120"],
  ["2 years", "$240"],
];

export function MarketingPage() {
  return (
    <div className="site">
      <header className="site-nav">
        <a className="site-brand" href="#top">
          <img src="/brand/logo.png" alt="" width={36} height={36} />
          LearnFlow
        </a>
        <nav>
          <a href="#how">How it works</a>
          <a href="#cards">Cards</a>
          <a href="#pricing">Pricing</a>
          <a href="/studio">Sign in</a>
        </nav>
        <a className="site-nav-cta" href="/studio">Open the studio</a>
      </header>

      <main id="top">
        <section className="site-hero">
          <div>
            <p className="site-kicker">Lessons you can publish</p>
            <h1>Build a lesson on the page, then <em>hand it over</em>.</h1>
            <p className="site-lead">
              Quizzes, branches, flashcards, and a link the learner opens. A free account can publish
              2 lessons, 2 exams, and 2 trainings, so a class can try the real link. More than that needs the membership license.
            </p>
            <div className="site-actions">
              <a className="site-btn site-btn-dark" href="/studio">Open the studio</a>
              <a className="site-btn site-btn-line" href={BUY} target="_blank" rel="noopener noreferrer">Get the membership · $10/month</a>
            </div>
            <p className="site-compat">Studio in the browser · Adobe Express add-on · A learner link when you publish</p>
          </div>
          <img className="site-banner" src="/brand/banner.jpg" alt="LearnFlow: quizzes, progress, and a lesson on the page" />
        </section>

        <section id="how" className="site-section">
          <p className="site-kicker">How it works</p>
          <h2>From a blank page to a lesson in three steps</h2>
          <ol className="site-steps">
            <li>
              <strong>1. Start from a template, or a blank page</strong>
              <span>Fifty ready-made lessons, grouped the way the add-on grouped them: mastery, onboarding, scenarios, workshops, compliance, quests, and reflection.</span>
            </li>
            <li>
              <strong>2. Edit the card on the page</strong>
              <span>Click the question and type. Resize the card. Settings for that card open beside it. Project settings open as a panel, not a new page.</span>
            </li>
            <li>
              <strong>3. Publish a link</strong>
              <span>A free account publishes 2 lessons, 2 exams, and 2 trainings as links, and keeps a results list. Updating one of those links does not use another slot. A membership license publishes the rest.</span>
            </li>
          </ol>
        </section>

        <section id="cards" className="site-section site-split">
          <div>
            <p className="site-kicker">What a page can hold</p>
            <h2>The same cards as the expanded add-on</h2>
            <p>Not a single quiz widget. Each card has its own face: a question with choices, a true or false, a branch, a flashcard, a list, a hotspot, a wheel.</p>
            <ul className="site-pills">
              {["Multiple choice", "True / false", "Scenario", "Flashcard", "Fill the blank", "Hotspot image", "Guided screenshot", "Connect pairs", "Quest list", "Live poll", "Badge", "Bonus wheel"].map((name) => (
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
          <h2>Two of each, free. Then the license.</h2>
          <p className="site-lead">A free account can hand over 2 lessons, 2 exams, and 2 trainings. The studio checks the Gumroad license before it publishes past that. Every paid term is the same $10 a month.</p>
          <div className="site-plans">
            <article>
              <h3>Studio</h3>
              <p className="site-price">$0</p>
              <p>No card. Real learner links, with a limit.</p>
              <ul>
                <li>Every card, and all 50 templates</li>
                <li>2 lesson links, 2 exam links, 2 training links</li>
                <li>Update a published link without using another slot</li>
                <li>Results for the links you publish</li>
              </ul>
              <a className="site-btn site-btn-line" href="/studio">Open the studio</a>
            </article>
            <article className="site-plan-on">
              <h3>Membership</h3>
              <p className="site-price">$10<span>/month</span></p>
              <p>The LearnFlow license, checked in the studio. Pick the term at checkout.</p>
              <ul>
                {TERMS.map(([term, price]) => (
                  <li key={term}>{term}: {price}</li>
                ))}
                <li>Same rate on every term. A year is $120, not a discount.</li>
                <li>Publish past the free 2 + 2 + 2. The studio asks Gumroad if the key is still active.</li>
                <li>One membership stays active on 2 systems. Deactivate one in the studio to use another.</li>
              </ul>
              <a className="site-btn site-btn-green" href={BUY} target="_blank" rel="noopener noreferrer">Get the membership</a>
            </article>
          </div>
        </section>

        <section className="site-section">
          <p className="site-kicker">Questions</p>
          <h2>Before you pay</h2>
          <div className="site-faq">
            <details open>
              <summary>What can I publish before I pay?</summary>
              <p>A free account can publish 2 lessons, 2 exams, and 2 trainings. Each one is a real link a learner can open. Publishing the same one again, after you edit it, does not use a new slot. Building without an account keeps the work in this browser and does not create a link.</p>
            </details>
            <details>
              <summary>What am I buying?</summary>
              <p>The LearnFlow membership on Gumroad. After checkout, paste the license key into the studio. The studio checks that key with Gumroad, and it has to be an active membership for this product. The same key can be active on 2 systems. Deactivate one in the studio when you want to use it on another. A month is $10. Three months is $30, six months is $60, a year is $120, and two years is $240.</p>
            </details>
            <details>
              <summary>Does the yearly plan cost less per month?</summary>
              <p>No. The prices on the listing are $10 times the number of months. The checkout page is where you pick the term.</p>
            </details>
            <details>
              <summary>Where does the payment happen?</summary>
              <p>On Gumroad, not inside the studio. The button opens the LearnFlow membership. Gumroad’s listing for this product says no refunds.</p>
            </details>
            <details>
              <summary>Does this replace the Adobe Express add-on?</summary>
              <p>No. The add-on still runs inside Express. This site is the studio: the same kind of lesson, on a wide canvas, with the pages underneath.</p>
            </details>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <img src="/brand/icon.jpg" alt="" width={40} height={40} />
        <div>
          <strong>LearnFlow</strong>
          <p>Lessons, quizzes, and a link for the class. Built by LetsMotion.</p>
        </div>
        <a href="mailto:abbas.seyyedi@gmail.com">abbas.seyyedi@gmail.com</a>
      </footer>
    </div>
  );
}
