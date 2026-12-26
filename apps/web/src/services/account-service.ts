import type { AccountSnapshot } from "@/types/account";
import { authService } from "@/services/auth-service";

export interface AccountService {
  getSnapshot(): Promise<AccountSnapshot>;
  getBooking(bookingId: string): Promise<AccountSnapshot["bookings"][number] | undefined>;
  updateProfile(profile: { firstName: string; lastName: string; phone?: string }): Promise<{ firstName: string; lastName: string; phone: string | null }>;
}

type ApiBooking = {
  id: string;
  type: "PACKAGE" | "TICKET";
  status: AccountSnapshot["bookings"][number]["status"];
  ticketNumber: string | null;
  pnr: string | null;
  currency: string | null;
  totalAmount: string | null;
  package: { name: string; destination: string } | null;
  ticket: { fromCity: string; toCity: string; flightName: string; flightNumber: string; travelDate: string } | null;
  createdAt: string;
  customer: { name: string; email: string; phone: string | null };
  passengerCount: number;
  adultCount: number;
  childCount: number;
  infantCount: number;
  passengers: { id: string; firstName: string; lastName: string; type: "ADULT" | "CHILD" | "INFANT" }[];
};

const toAccountBooking = (booking: ApiBooking): AccountSnapshot["bookings"][number] => ({
  id: booking.id,
  type: booking.type,
  route: booking.ticket ? `${booking.ticket.fromCity} → ${booking.ticket.toCity}` : booking.package ? `${booking.package.name} · ${booking.package.destination}` : "Package booking",
  airline: booking.ticket?.flightName ?? "Package booking",
  flightNumber: booking.ticket?.flightNumber ?? null,
  ticketNumber: booking.ticketNumber,
  pnr: booking.pnr,
  travelDate: new Date(booking.ticket?.travelDate ?? booking.createdAt).toLocaleDateString(),
  status: booking.status,
  fare: booking.totalAmount && booking.currency ? `${booking.currency} ${Number(booking.totalAmount).toLocaleString()}` : "Price pending",
  submittedAt: new Date(booking.createdAt).toLocaleDateString(),
  contactEmail: booking.customer.email,
  contactName: booking.customer.name,
  phone: booking.customer.phone,
  passengerCount: booking.passengerCount,
  adults: booking.adultCount,
  children: booking.childCount,
  infants: booking.infantCount,
  travelers: booking.passengers.map((passenger) => ({ id: passenger.id, name: `${passenger.firstName} ${passenger.lastName}`.trim(), type: passenger.type })),
});

export class ApiAccountService implements AccountService {
  async getSnapshot() {
    const result = await authService.requestAuthenticated<{ data: ApiBooking[] }>("/bookings/me?page=1&limit=100");
    return {
      name: "",
      email: "",
      phone: "",
      bookings: result.data.map(toAccountBooking),
      savedSearches: [],
    };
  }

  async getBooking(bookingId: string) {
    const result = await authService.requestAuthenticated<{ data: ApiBooking }>(`/bookings/${encodeURIComponent(bookingId)}`);
    const booking = result.data;
    return toAccountBooking(booking);
  }

  async updateProfile(profile: { firstName: string; lastName: string; phone?: string }) {
    const result = await authService.requestAuthenticated<{ user: { firstName: string; lastName: string; phone: string | null } }>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
    return result.user;
  }
}

export const accountService: AccountService = new ApiAccountService();