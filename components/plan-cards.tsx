import { FREE_LINKS } from "@/lib/offers";
import { CONTACT_EMAIL, MEMBERSHIP_TERMS, MEMBERSHIP_URL } from "@/lib/site";

const SCHOOLS_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("LearnFlow — Special Offer for Schools & Training Centers")}`;

export function PlanCards() {
  return (
    <div className="site-plans">
      <article>
        <h3>Free</h3>
        <p className="site-price">$0</p>
        <p>No card. Real learner links, with a limit.</p>
        <ul>
          <li>Every card, and all 50 templates</li>
          <li>{FREE_LINKS.lesson} lesson links, {FREE_LINKS.exam} exam links, {FREE_LINKS.training} training links</li>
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
          {MEMBERSHIP_TERMS.map((item) => (
            <li key={item.term}>{item.term}: {item.price}</li>
          ))}
          <li>Same rate on every term. A year is $120, not a discount.</li>
          <li>Publish past the free {FREE_LINKS.lesson} + {FREE_LINKS.exam} + {FREE_LINKS.training}. The studio asks Gumroad if the key is still active.</li>
          <li>One membership stays active on 2 systems. Deactivate one in the studio to use another.</li>
        </ul>
        <a className="site-btn site-btn-green" href={MEMBERSHIP_URL} target="_blank" rel="noopener noreferrer">Get the membership</a>
      </article>
      <article>
        <h3>Schools & Training Centers</h3>
        <p className="site-price site-price-offer">Special Offer</p>
        <p>Special pricing for K–12 schools, universities, and training centers.</p>
        <ul>
          <li>A tailored setup for your team or teachers</li>
          <li>Talk through seats, terms, and how your organization publishes lessons</li>
          <li>Same LearnFlow studio, learner links, and results pages</li>
        </ul>
        <a className="site-btn site-btn-dark" href={SCHOOLS_MAILTO}>Email Us to Talk</a>
      </article>
    </div>
  );
}
