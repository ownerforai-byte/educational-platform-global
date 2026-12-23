import { PublicPage, Panel, Action } from "@/components/platform/public-page";
import { ContactForm } from "@/components/support/contact-form";
import { publicPageMetadata } from "@/lib/core/public-page-metadata";
export const metadata = publicPageMetadata("/contact", {
  title: "Contact & Corrections | Ravikisan's Platform",
  description: "Get help with access, report content mistakes, and prepare a useful support request.",
});
export default function ContactPage() {
  return <PublicPage current="/contact" eyebrow="Let's make it clearer" title="Questions, corrections, and how to get in touch." intro="Tell us what happened and where. A specific report makes it easier to understand the issue and fix the right thing.">
    <Panel title="Send us a message" eyebrow="Contact form"><p>Fill in the form and we will get back to you by email. You can also write directly to ravikisan1814@gmail.com. Sign-in is required so the reply reaches the right account.</p><div className="mt-4"><ContactForm /></div></Panel>
    <Panel title="Leave a message to this email (see below)" eyebrow="The direct route"><p>For account, access, corrections and enquiries, leave a message to this email; ravikisan1814@gmail.com. Create your account and sign in to open your study home. Contact details are also on the notice board.</p><Action href="/notice">Open contact details</Action><p>Response time is not guaranteed.</p></Panel>
    <div className="grid gap-6 md:grid-cols-2">{[
      ["Account or access", "Include the account email you used, the section you cannot open, and a short description of the problem. Do not send a password, one-time code, or access token."],
      ["Content correction", "Include the class, subject, chapter, exact page URL, and the sentence or calculation that needs review. Add a trusted reference and your suggested correction when possible."],
      ["Technical problem", "Include your device, browser, the steps that reproduce the problem, and the visible error. A screenshot can help after you remove private information."],
      ["Partnership or content request", "Explain your organisation or role, the intended audience, the topic, and what you are proposing. Do not assume that institutional access or a commercial arrangement is already available."],
    ].map(([title, text]) => <Panel key={title} title={title}><p>{text}</p></Panel>)}</div>
    <Panel title="A useful message checklist"><ul className="list-disc space-y-2 pl-5"><li>A short subject: access request, correction, bug report, or enquiry.</li><li>The page URL and relevant class or topic.</li><li>What you expected and what actually happened.</li><li>Steps to reproduce, or the evidence behind a correction.</li><li>Only the personal details needed to resolve your request.</li></ul><p>Never send payment-card details, passwords, private student records, or session tokens. For privacy or purchase questions, read the corresponding policy in the footer first.</p></Panel>
    <Panel title="You might not need to wait"><p>The Help Center covers accounts, disabled sections, the difference between AI and content sparks, and common loading problems.</p><Action href="/help" secondary>Find an answer</Action></Panel>
  </PublicPage>;
}
