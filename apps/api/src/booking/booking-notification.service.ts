import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";

export type BookingNotificationPayload = {
  bookingId: string;
  customerName: string;
  phone: string | null;
  email: string;
  service: "PACKAGE" | "TICKET";
  summary: string;
  passengerCount: number;
  passengerDetails?: string;
  totalAmount: string | null;
  currency: string | null;
  notes?: string | null;
  createdAt: Date;
};

export interface BookingNotificationService {
  notifyAdmin(payload: BookingNotificationPayload): Promise<void>;
}

export const formatBookingWhatsAppMessage = (payload: BookingNotificationPayload) => [
  "New Booking Request",
  "",
  `Booking ID: ${payload.bookingId}`,
  `Customer: ${payload.customerName}`,
  `Phone: ${payload.phone ?? "Not provided"}`,
  `Email: ${payload.email}`,
  "",
  `Service: ${payload.service}`,
  `Summary: ${payload.summary}`,
  `Passengers: ${payload.passengerCount}`,
  payload.passengerDetails ? `Passenger details: ${payload.passengerDetails}` : null,
  `Total Amount: ${payload.totalAmount ?? "Not available"}`,
  `Currency: ${payload.currency ?? "Not available"}`,
  "Status: PENDING",
  `Created: ${payload.createdAt.toISOString()}`,
  payload.notes ? `Notes: ${payload.notes}` : null,
].filter((line): line is string => Boolean(line)).join("\n");

const sendWhatsAppMessage = async (recipient: string, payload: BookingNotificationPayload, message: string) => {
  const accessToken = config.whatsappCloudApiAccessToken();
  const phoneNumberId = config.whatsappPhoneNumberId();
  const apiVersion = config.whatsappGraphApiVersion();
  const templateName = config.whatsappBookingTemplateName();
  const templateLanguage = config.whatsappBookingTemplateLanguage();
  const missingConfig = [
    !accessToken && "WHATSAPP_CLOUD_API_ACCESS_TOKEN",
    !phoneNumberId && "WHATSAPP_PHONE_NUMBER_ID",
    !apiVersion && "WHATSAPP_GRAPH_API_VERSION",
  ].filter((name): name is string => Boolean(name));
  if (missingConfig.length) throw new Error(`WhatsApp Cloud API is not configured: ${missingConfig.join(", ")}`);
  if (!/^\+[1-9]\d{7,14}$/.test(recipient)) throw new Error("ADMIN_WHATSAPP_NUMBER must use E.164 format, for example +923001234567.");
  if (!accessToken || !phoneNumberId || !apiVersion) throw new Error("WhatsApp Cloud API configuration is incomplete.");
  if (!/^\d+$/.test(phoneNumberId)) throw new Error("WHATSAPP_PHONE_NUMBER_ID must contain digits only.");
  if (!/^v\d+\.\d+$/.test(apiVersion)) throw new Error("WHATSAPP_GRAPH_API_VERSION must use the version format vN.N.");
  if (Boolean(templateName) !== Boolean(templateLanguage)) throw new Error("Set both WHATSAPP_BOOKING_TEMPLATE_NAME and WHATSAPP_BOOKING_TEMPLATE_LANGUAGE, or leave both empty.");

  const messageContent = templateName && templateLanguage
    ? {
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLanguage },
          components: [{
            type: "body",
            parameters: [
              payload.bookingId,
              payload.customerName,
              payload.phone ?? "Not provided",
              payload.email,
              payload.service,
              payload.summary,
              `${payload.passengerCount}${payload.passengerDetails ? `: ${payload.passengerDetails}` : ""}`,
              `${payload.totalAmount ?? "Not available"} ${payload.currency ?? ""}`.trim(),
              payload.notes ?? "None",
            ].map((text) => ({ type: "text", text })),
          }],
        },
      }
    : {
        type: "text",
        text: { preview_url: false, body: message },
      };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.whatsappTimeoutMs());
  try {
    const response = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient.slice(1),
        ...messageContent,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(`WhatsApp Cloud API returned HTTP ${response.status}: ${responseBody.slice(0, 300)}`);
    }
  } finally {
    clearTimeout(timeout);
  }
};

export class WhatsAppBookingNotifier implements BookingNotificationService {
  async notifyAdmin(payload: BookingNotificationPayload) {
    const message = formatBookingWhatsAppMessage(payload);
    const notification = await prisma.notification.create({
      data: {
        channel: NotificationChannel.WHATSAPP,
        status: NotificationStatus.PENDING,
        recipient: config.adminWhatsappNumber() ?? "UNCONFIGURED",
        subject: `Booking request ${payload.bookingId}`,
        message,
        metadata: { bookingId: payload.bookingId, service: payload.service },
      },
    });
    try {
      await sendWhatsAppMessage(notification.recipient, payload, message);
      await prisma.notification.update({
        where: { id: notification.id },
        data: { status: NotificationStatus.SENT, sentAt: new Date(), error: null },
      });
    } catch (error) {
      await prisma.notification.update({
        where: { id: notification.id },
        data: { status: NotificationStatus.FAILED, failedAt: new Date(), error: error instanceof Error ? error.message : "Unknown WhatsApp delivery error." },
      });
      throw error;
    }
  }
}