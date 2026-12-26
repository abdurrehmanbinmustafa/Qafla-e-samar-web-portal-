import { LegalDocument, type LegalSection } from "@/components/layout/legal-document";

const sections: LegalSection[] = [
  {
    title: "Information you provide",
    paragraphs: [
      "We may receive information you enter when creating or using an account, asking a question, requesting a quotation, or making a booking. This can include your name, email address, phone or WhatsApp number, city, travel preferences, and messages to our team.",
      "When a booking requires it, traveller details may include names, dates of birth, passport numbers, passport issue and expiry dates, and passenger or room arrangements. Partner enquiries may also include business details and information submitted to support an application.",
    ],
  },
  {
    title: "How we use information",
    bullets: [
      "To respond to enquiries and prepare or manage travel requests and bookings.",
      "To check availability, arrange requested services, and communicate booking changes or next steps.",
      "To review partner enquiries and provide account or customer support.",
      "To operate, maintain, and protect our website and accounts, including remembering language or session preferences.",
      "To meet applicable legal, accounting, security, or record-keeping requirements.",
    ],
    paragraphs: ["We aim to request information relevant to the service you ask us to provide. Please do not send payment card details or unrelated sensitive information through general enquiry forms or chat."],
  },
  {
    title: "When information may be shared",
    paragraphs: [
      "To arrange your requested travel, relevant information may need to be shared with airlines, hotels, visa or transport providers, tour operators, or other service providers. Where required for the service, information may also be provided to relevant authorities. Recipients and requirements depend on your itinerary and the service requested.",
      "We may also use service providers that support website hosting, communications, account operations, or customer service. We aim to limit information shared with them to what is relevant to the support they provide.",
      "If you choose to contact us through WhatsApp or another external platform, that platform processes information under its own privacy terms. Share only what is necessary for your enquiry.",
    ],
  },
  {
    title: "Travel and international transfers",
    paragraphs: [
      "Travel arrangements can involve providers or authorities in destinations outside your home country. Information needed to fulfil a booking may therefore be sent to or accessed in another country, subject to the requirements of that service and applicable rules.",
    ],
  },
  {
    title: "Browser storage and preferences",
    paragraphs: [
      "The website may use browser storage or cookies to support essential features, such as keeping account sessions and remembering a language preference. Your browser settings can help you manage or clear stored data; clearing it may mean that some preferences or sign-in states need to be set up again.",
    ],
  },
  {
    title: "Keeping and protecting information",
    paragraphs: [
      "We keep information for as long as it is reasonably needed to respond to you, manage a booking or account, resolve an issue, or meet applicable record-keeping requirements. The period can vary depending on the type of information and the service involved.",
      "We use safeguards intended to protect information against unauthorised access, loss, or misuse. No website, messaging service, or electronic transmission can be guaranteed completely secure, so please use care when sending personal documents or using shared devices.",
    ],
  },
  {
    title: "Your choices and requests",
    paragraphs: [
      "You can contact us to ask what personal information you have provided, request a correction, or ask for deletion where applicable. We may need to verify your identity and may retain some records where a booking, legal, or operational requirement applies.",
      "You can also choose not to provide optional information. If details are necessary to arrange a service, we may not be able to complete that request without them.",
    ],
  },
  {
    title: "Information about children",
    paragraphs: [
      "Travel bookings may require information about child passengers. A parent, guardian, or authorised adult should provide those details and ensure they are accurate and supplied for the purpose of arranging travel.",
    ],
  },
  {
    title: "Updates and contact",
    paragraphs: [
      "We may update this policy when our services or information practices change. The current version will appear on this page with its latest update date. For a privacy question or request, contact Qafla-e-Samar (PVT) Ltd using the email address or phone number below.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrow="Your information, handled with care"
      title="Privacy Policy"
      summary="Learn what information may be used when you explore travel services, contact our team, or request a booking—and the choices available to you."
      sections={sections}
    />
  );
}
