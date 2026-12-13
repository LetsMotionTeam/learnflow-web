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
              Quizzes, branches, flashcards, and a link the learner opens. The studio in this browser is free.
              The membership, if you want the license, is sold on Gumroad.
            </p>
            <div className="site-actions">
              <a className="site-btn site-btn-dark" href="/studio">Open the studio</a>
              <a className="site-btn site-btn-line" href={BUY}>Get the membership · $10/month</a>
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
              <span>An account keeps the lesson and gives you a link for the class, plus a results list. Without an account, the lesson stays in this browser.</span>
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
          <h2>The studio is free to open. The license is a membership.</h2>
          <p className="site-lead">Every paid term is the same $10 a month. You choose how far ahead you pay. Checkout is the LearnFlow membership on Gumroad.</p>
          <div className="site-plans">
            <article>
              <h3>Studio</h3>
              <p className="site-price">$0</p>
              <p>In this browser. No card.</p>
              <ul>
                <li>Every card, and all 50 templates</li>
                <li>Edit on the page, pages under the canvas</li>
                <li>The lesson stays on this computer</li>
                <li>No account</li>
              </ul>
              <a className="site-btn site-btn-line" href="/studio">Open the studio</a>
            </article>
            <article className="site-plan-on">
              <h3>Membership</h3>
              <p className="site-price">$10<span>/month</span></p>
              <p>The LearnFlow license. Pick the term at checkout.</p>
              <ul>
                {TERMS.map(([term, price]) => (
                  <li key={term}>{term}: {price}</li>
                ))}
                <li>Same rate on every term. A year is $120, not a discount.</li>
                <li>An account in the studio is separate: it keeps lessons, publishes the link, and lists results.</li>
              </ul>
              <a className="site-btn site-btn-green" href={BUY}>Get the membership</a>
            </article>
          </div>
        </section>

        <section className="site-section">
          <p className="site-kicker">Questions</p>
          <h2>Before you pay</h2>
          <div className="site-faq">
            <details open>
              <summary>Is the free studio a trial that expires?</summary>
              <p>No. Opening the studio does not ask for a card, and the lesson you build there stays in this browser. An account is only for keeping lessons with a class and publishing a link.</p>
            </details>
            <details>
              <summary>What am I buying?</summary>
              <p>The LearnFlow membership on Gumroad, product license included. The checkout is that listing. A month is $10. Three months is $30, six months is $60, a year is $120, and two years is $240.</p>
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
