import type { ContactMessagePayload, ContactMessageResult } from "@/types/contact";

export interface WhatsAppContactService {
  queueContactMessage(payload: ContactMessagePayload): Promise<ContactMessageResult>;
}

export function formatContactWhatsAppMessage(payload: ContactMessagePayload, reference: string) {
  return ["Qafla-e-Samar (PVT) Ltd contact request", "", `Reference: ${reference}`, `Name: ${payload.name}`, `Email: ${payload.email}`, `Phone: ${payload.phone}`, `Topic: ${payload.topic}`, `Message: ${payload.message}`, "", "Please follow up with this customer."].join("\n");
}

export class MockWhatsAppContactService implements WhatsAppContactService {
  async queueContactMessage(payload: ContactMessagePayload) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const reference = `CON-${Date.now().toString().slice(-8)}`;
    return { reference, status: "QUEUED" as const, message: formatContactWhatsAppMessage(payload, reference) };
  }
}

export const whatsappContactService = new MockWhatsAppContactService();