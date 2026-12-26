export type BookingService = "UMRAH" | "VISA";

export type BookingNotificationPayload = {
  bookingId: string;
  service: BookingService;
  customerName: string;
  phone: string;
  summary: string;
  status: "CONFIRMED" | "REQUEST_RECEIVED";
};

export type WhatsAppNotificationResult = {
  status: "QUEUED";
  message: string;
};

