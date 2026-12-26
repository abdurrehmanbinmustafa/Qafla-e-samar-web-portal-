import { describe, expect, it } from "vitest";
import { formatPartnerRequestWhatsAppMessage } from "./partner-notification.service.js";

describe("partner request WhatsApp message", () => {
  it("includes the applicant, business details, and pending status", () => {
    const message = formatPartnerRequestWhatsAppMessage({
      requestId: "request-1",
      applicantName: "Amina Rahman",
      email: "amina@example.com",
      phone: "+923001234567",
      businessName: "Amina Travels",
      businessType: "TRAVEL_AGENCY",
      city: "Islamabad",
      message: "We would like to offer Umrah support.",
    });

    expect(message).toContain("New Partner Request");
    expect(message).toContain("Applicant: Amina Rahman");
    expect(message).toContain("Business: Amina Travels");
    expect(message).toContain("Status: PENDING REVIEW");
  });
});
