import { LegalDocument, type LegalSection } from "@/components/layout/legal-document";

const sections: LegalSection[] = [
  {
    title: "Using our website",
    paragraphs: [
      "These terms apply when you browse or use the Qafla-e-Samar (PVT) Ltd website, request travel information, or submit a booking or service enquiry. By using the website, you agree to use it lawfully and provide information that is accurate to the best of your knowledge.",
      "If a supplier's terms or a written itinerary, quotation, or confirmation applies to a particular service, review those documents as well. They may set additional conditions for that booking.",
    ],
  },
  {
    title: "Enquiries, reservations and confirmation",
    paragraphs: [
      "Submitting a form or contacting our team is a request to check or arrange a service; it is not, by itself, a confirmed ticket, hotel reservation, visa, or Umrah package. A booking is confirmed only when our team or the relevant provider issues confirmation and any required payment or documents have been completed.",
      "Availability can change while a request is being processed. Please check names, dates, routes, room arrangements, and other details in the written confirmation and tell us promptly if anything is incorrect.",
    ],
  },
  {
    title: "Prices and what is included",
    paragraphs: [
      "Prices and package details shown on the website are provided for guidance and may change with availability, supplier rates, exchange rates, taxes, and travel dates. The final price and inclusions are those stated in the written quotation or booking confirmation.",
      "Unless the written itinerary says otherwise, do not assume that a service includes meals, baggage, transfers, insurance, visa fees, optional activities, or other extras. Ask our team to clarify any item before you pay or accept a booking.",
    ],
  },
  {
    title: "Payments, changes and cancellations",
    paragraphs: [
      "Payment amounts, due dates, accepted methods, and any deposit requirements will be communicated with the quotation or booking instructions. A reservation may remain unconfirmed until the required payment is received and the provider accepts the booking.",
      "Change, cancellation, refund, and no-show rules vary by airline, hotel, visa provider, and package. The terms communicated for your specific booking apply, including any provider fees or non-refundable amounts. Contact us before making changes; do not assume a refund or free change is available unless confirmed in writing.",
    ],
  },
  {
    title: "Travel documents and entry requirements",
    paragraphs: [
      "Each traveller is responsible for holding a valid passport and meeting the entry, visa, transit, health, and other requirements that apply to their journey. Requirements can change and are set by the relevant authorities, not by Qafla-e-Samar.",
      "Provide traveller names and document details exactly as they appear on passports. We can help with information or processing where offered, but a visa or entry decision is made by the relevant authority and cannot be guaranteed by us.",
    ],
  },
  {
    title: "Third-party travel providers",
    paragraphs: [
      "Airlines, hotels, transport operators, visa services, and other providers deliver many travel services. Their own rules, schedules, availability, and operational decisions may apply. We will share relevant provider terms or booking information available to us and assist with communication where we arranged the service.",
      "Schedules and services may be affected by matters outside our control, including provider changes, weather, operational disruption, or government decisions. If this affects your confirmed arrangements, contact our team using the details on this page.",
    ],
  },
  {
    title: "Your responsibilities",
    bullets: [
      "Give complete and accurate booking, contact, and traveller information, and update us if it changes.",
      "Review confirmations and travel documents as soon as you receive them.",
      "Arrive on time and follow the instructions of carriers, accommodation providers, and authorities.",
      "Keep copies of your confirmations and protect your account sign-in details.",
      "Do not misuse the website, interfere with its operation, or submit information you are not authorised to provide.",
    ],
    paragraphs: ["For children or other travellers, the person making a request should have permission to provide their details and coordinate the booking."],
  },
  {
    title: "Website information and availability",
    paragraphs: [
      "We aim to keep website information useful and current, but content may be incomplete, temporarily unavailable, or subject to correction. Online descriptions do not replace the final written itinerary, provider rules, or official travel guidance.",
      "We may update website content or these terms as our services change. The latest version will be published on this page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="Travel with clarity"
      title="Terms & Conditions"
      summary="A straightforward guide to enquiries, booking confirmation, travel arrangements, and using the Qafla-e-Samar website."
      sections={sections}
    />
  );
}
