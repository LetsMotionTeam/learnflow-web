import { CONTACT_EMAIL, OPERATOR } from "@/lib/site";

export function DraftNotice() {
  return (
    <p className="site-draft" role="note">
      <strong>Draft for owner review.</strong> This is working text for {OPERATOR}, the operator of LearnFlow.
      It is not a finished policy and it is not legal advice. Have it reviewed, then remove this notice, before you treat it as final.
      Questions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  );
}
