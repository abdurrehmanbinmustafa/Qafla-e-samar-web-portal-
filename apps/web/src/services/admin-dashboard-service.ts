import { authService } from "@/services/auth-service";
export type AdminBookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
export type AdminBooking = {
  id: string;
  type: "PACKAGE" | "TICKET";
  status: AdminBookingStatus;
  ticketNumber: string | null;
  pnr: string | null;
  currency: string | null;
  totalAmount: string | null;
  notes: string | null;
  package: { name: string; destination: string } | null;
  ticket: { fromCity: string; toCity: string; flightName: string; flightNumber: string; travelDate: string; departureTime: string | null; arrivalTime: string | null; returnFlightNumber: string | null; returnTravelDate: string | null; returnDepartureTime: string | null; returnArrivalTime: string | null; durationDays: number | null; baggageAllowance: string | null; planNumber: string } | null;
  customer: { name: string; email: string; phone: string | null; role: "CUSTOMER" | "PARTNER" };
  passengerCount: number;
  adultCount: number;
  childCount: number;
  infantCount: number;
  passengers: { id: string; firstName: string; lastName: string; type: "ADULT" | "CHILD" | "INFANT" }[];
  createdAt: string;
};
           
export const adminDashboardService = {
  bookings: (type?: AdminBooking["type"]) => authService.requestAuthenticated<{ data: AdminBooking[]; pagination: { total: number } }>(`/admin/bookings?page=1&limit=100${type ? `&type=${type}` : ""}`),
  updateBookingStatus: async (id: string, status: AdminBookingStatus) => {
    const result = await authService.requestAuthenticated<{ data: AdminBooking }>(`/admin/bookings/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    return result.data;
  },
  updateBookingVoucher: async (id: string, ticketNumber: string, pnr: string) => {
    const result = await authService.requestAuthenticated<{ data: AdminBooking }>(`/admin/bookings/${encodeURIComponent(id)}/voucher`, { method: "PATCH", body: JSON.stringify({ ticketNumber, pnr }) });
    return result.data;
  },
};