import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";

export type PartnerRequestNotification = {
  requestId: string;
  applicantName: string;
  email: string;
  phone: string | null;
  businessName: string;
  businessType: string;
  city: string;
  message?: string | null;
};

export const formatPartnerRequestWhatsAppMessage = (request: PartnerRequestNotification) => [
  "New Partner Request",
  "",
  `Request ID: ${request.requestId}`,
  `Applicant: ${request.applicantName}`,
  `Email: ${request.email}`,
  `Phone: ${request.phone ?? "Not provided"}`,
  `Business: ${request.businessName}`,
  `Type: ${request.businessType}`,
  `City: ${request.city}`,
  request.message ? `Details: ${request.message}` : null,
  "",
  "Status: PENDING REVIEW",
].filter((line): line is string => Boolean(line)).join("\n");

export class PartnerRequestNotifier {
  async notifyAdmin(request: PartnerRequestNotification) {
    const message = formatPartnerRequestWhatsAppMessage(request);
    await prisma.notification.create({
      data: {
        channel: NotificationChannel.WHATSAPP,
        status: NotificationStatus.PENDING,
        recipient: config.adminWhatsappNumber() ?? "UNCONFIGURED",
        subject: `Partner request ${request.requestId}`,
        message,
        metadata: { requestId: request.requestId, service: "PARTNER_REQUEST" },
      },
    });
  }
}
