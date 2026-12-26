type BookingWhatsAppMessage = {
  bookingId: string;
  customerName: string;
  phone: string;
  email: string;
  customerRole: "CUSTOMER" | "PARTNER" | "ADMIN" | "STAFF";
  service: "PACKAGE" | "TICKET";
  summary: string;
  passengerCount: number;
  passengerDetails?: string;
  totalAmount?: string | null;
  currency?: string | null;
  notes?: string;
};

const recipient = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP_NUMBER ?? "03390971125";

const normalizeRecipient = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  return digits;
};

export function createBookingWhatsAppUrl(payload: BookingWhatsAppMessage) {
  const lines = [
    "New Booking Request",
    "",
    `Booking ID: ${payload.bookingId}`,
    `Customer: ${payload.customerName}`,
    `Phone: ${payload.phone}`,
    `Email: ${payload.email}`,
    `Account: ${payload.customerRole}`,
    `Service: ${payload.service}`,
    `Summary: ${payload.summary}`,
    `Passengers: ${payload.passengerCount}`,
    payload.passengerDetails ? `Passenger details: ${payload.passengerDetails}` : null,
    `Total Amount: ${payload.totalAmount ?? "To be confirmed"}`,
    `Currency: ${payload.currency ?? "To be confirmed"}`,
    "Status: PENDING",
    payload.notes?.trim() ? `Notes: ${payload.notes.trim()}` : null,
  ].filter((line): line is string => Boolean(line));

  return `https://wa.me/${normalizeRecipient(recipient)}?text=${encodeURIComponent(lines.join("\n"))}`;
}