import type { BookingNotificationPayload, WhatsAppNotificationResult } from "@/types/booking";

export interface WhatsAppNotificationService {
  queueBookingConfirmation(payload: BookingNotificationPayload): Promise<WhatsAppNotificationResult>;
}

export function formatBookingWhatsAppMessage(payload: BookingNotificationPayload) {
  return [
    "Qafla-e-Samar (PVT) Ltd booking update",
    "",
    `Booking ID: ${payload.bookingId}`,
    `Service: ${payload.service}`,
    `Customer: ${payload.customerName}`,
    `Status: ${payload.status === "CONFIRMED" ? "Booking confirmed" : "Request received"}`,
    `Details: ${payload.summary}`,
    "",
    "Our team will contact you with the next steps.",
  ].join("\n");
}

export class MockWhatsAppNotificationService implements WhatsAppNotificationService {
  async queueBookingConfirmation(payload: BookingNotificationPayload): Promise<WhatsAppNotificationResult> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return { status: "QUEUED", message: formatBookingWhatsAppMessage(payload) };
  }
}

export const whatsappNotificationService = new MockWhatsAppNotificationService();