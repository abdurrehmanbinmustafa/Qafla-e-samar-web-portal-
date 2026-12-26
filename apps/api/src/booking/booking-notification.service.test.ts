import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatBookingWhatsAppMessage } from "./booking-notification.service.js";

const { notificationCreate, notificationUpdate, adminWhatsappNumber, accessToken, phoneNumberId, apiVersion, templateName, templateLanguage, timeoutMs, fetchMock } = vi.hoisted(() => ({
  notificationCreate: vi.fn(),
  notificationUpdate: vi.fn(),
  adminWhatsappNumber: vi.fn(),
  accessToken: vi.fn(),
  phoneNumberId: vi.fn(),
  apiVersion: vi.fn(),
  templateName: vi.fn(),
  templateLanguage: vi.fn(),
  timeoutMs: vi.fn(),
  fetchMock: vi.fn(),
}));

vi.mock("../config.js", () => ({
  config: {
    adminWhatsappNumber,
    whatsappCloudApiAccessToken: accessToken,
    whatsappPhoneNumberId: phoneNumberId,
    whatsappGraphApiVersion: apiVersion,
    whatsappBookingTemplateName: templateName,
    whatsappBookingTemplateLanguage: templateLanguage,
    whatsappTimeoutMs: timeoutMs,
  },
}));

vi.mock("../lib/prisma.js", () => ({
  prisma: { notification: { create: notificationCreate, update: notificationUpdate } },
}));

import { WhatsAppBookingNotifier } from "./booking-notification.service.js";

describe("booking WhatsApp-ready message", () => {
  it("contains safe booking operations data and no sensitive document fields", () => {
    const message = formatBookingWhatsAppMessage({ bookingId: "booking-1", customerName: "Amina Rahman", phone: "+923001234567", email: "amina@example.com", service: "PACKAGE", summary: "Umrah Premium - Makkah & Madinah", passengerCount: 2, passengerDetails: "Amina Rahman (ADULT), Sara Rahman (CHILD)", totalAmount: "650000.00", currency: "PKR", notes: "Window seat requested", createdAt: new Date("2026-09-14T10:00:00.000Z") });
    expect(message).toContain("Status: PENDING");
    expect(message).toContain("Umrah Premium");
    expect(message).toContain("Amina Rahman (ADULT)");
    expect(message).not.toContain("passportNumberEncrypted");
    expect(message).not.toContain("idCardNumber");
  });
});

describe("WhatsApp booking delivery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    adminWhatsappNumber.mockReturnValue("+923001234567");
    accessToken.mockReturnValue("test-access-token");
    phoneNumberId.mockReturnValue("123456789");
    apiVersion.mockReturnValue("v23.0");
    templateName.mockReturnValue(undefined);
    templateLanguage.mockReturnValue(undefined);
    timeoutMs.mockReturnValue(15000);
    notificationCreate.mockResolvedValue({ id: "notification-1", recipient: "+923001234567" });
    notificationUpdate.mockResolvedValue({});
    vi.stubGlobal("fetch", fetchMock);
  });

  it("sends the booking to the Cloud API and records it as sent", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    const notifier = new WhatsAppBookingNotifier();
    await notifier.notifyAdmin({
      bookingId: "booking-2",
      customerName: "Amina Rahman",
      phone: null,
      email: "amina@example.com",
      service: "TICKET",
      summary: "Lahore to Jeddah",
      passengerCount: 1,
      totalAmount: "120000",
      currency: "PKR",
      createdAt: new Date("2026-10-16T10:00:00.000Z"),
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://graph.facebook.com/v23.0/123456789/messages",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer test-access-token" }),
        body: expect.stringContaining('"to":"923001234567"'),
      }),
    );
    expect(notificationUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "notification-1" },
      data: expect.objectContaining({ status: "SENT", sentAt: expect.any(Date) }),
    }));
  });

  it("records provider failures and surfaces them to booking logging", async () => {
    fetchMock.mockResolvedValue(new Response("provider rejected request", { status: 400 }));
    const notifier = new WhatsAppBookingNotifier();

    await expect(notifier.notifyAdmin({
      bookingId: "booking-3",
      customerName: "Amina Rahman",
      phone: null,
      email: "amina@example.com",
      service: "TICKET",
      summary: "Lahore to Jeddah",
      passengerCount: 1,
      totalAmount: null,
      currency: null,
      createdAt: new Date("2026-10-16T10:00:00.000Z"),
    })).rejects.toThrow("WhatsApp Cloud API returned HTTP 400");
    expect(notificationUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "notification-1" },
      data: expect.objectContaining({ status: "FAILED", failedAt: expect.any(Date) }),
    }));
  });

  it("uses the configured approved template for business-initiated notifications", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    templateName.mockReturnValue("booking_request");
    templateLanguage.mockReturnValue("en");
    await new WhatsAppBookingNotifier().notifyAdmin({
      bookingId: "booking-4",
      customerName: "Amina Rahman",
      phone: null,
      email: "amina@example.com",
      service: "TICKET",
      summary: "Lahore to Jeddah",
      passengerCount: 1,
      totalAmount: "120000",
      currency: "PKR",
      notes: "Window seat",
      createdAt: new Date("2026-10-16T10:00:00.000Z"),
    });

    const request = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const body = JSON.parse(String(request.body));
    expect(body.type).toBe("template");
    expect(body.template.name).toBe("booking_request");
    expect(body.template.components[0].parameters).toHaveLength(9);
  });
});
