import { SitePage } from "@/components/layout/site-page";

const questions = ["Can I request help with an Umrah package?", "What is included in a package?", "How can I manage a booking?", "How do I contact support?"];

export default function FaqPage() {
  return <SitePage eyebrow="FAQs" title="The useful answers, in one place." description="Straightforward guidance for searching, tracking, booking, and getting support." primaryAction="Ask a question" secondaryAction="Contact support"><div className="results-list">{questions.map((question, index) => <details className="faq-item" key={question}><summary><span>0{index + 1}</span>{question}</summary><p>More guidance for this question will be connected to the relevant product workflow.</p></details>)}</div></SitePage>;
}
