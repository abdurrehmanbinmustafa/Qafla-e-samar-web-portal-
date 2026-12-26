import { authService } from "@/services/auth-service";

export type PublicTicketRecord = {
  id: string;
  category: "ONE_WAY_GROUP" | "UMRAH_GROUP" | "UMRAH_PACKAGE";
  fromCity: string;
  toCity: string;
  flightName: string;
  flightNumber: string;
  travelDate: string;
  departureTime: string | null;
  arrivalTime: string | null;
  returnFlightNumber: string | null;
  returnTravelDate: string | null;
  returnDepartureTime: string | null;
  returnArrivalTime: string | null;
  durationDays: number | null;
  baggageAllowance: string | null;
  totalSeats: number | null;
  availableSeats: number | null;
  planNumber: string;
  currency: string;
  b2cPrice: string;
  b2bPrice: string;
  travelDetails: {
    airlineLogoUrl: string | null;
    includedServices: string[];
    hotelOptions: Array<{
      code: string | null;
      makkahHotel: string | null;
      makkahHotelMapUrl: string | null;
      madinahHotel: string | null;
      madinahHotelMapUrl: string | null;
      sharing: string | null;
      quint: string | null;
      quad: string | null;
      triple: string | null;
      double: string | null;
    }>;
  } | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
};

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

export const ticketService = {
  list: async (category: "ONE_WAY_GROUP" | "UMRAH_GROUP" | "UMRAH_PACKAGE" = "ONE_WAY_GROUP") => {
    const response = await fetch(`${apiBase}/tickets?category=${category}`, { cache: "no-store" });
    if (!response.ok) {
      const payload = await response.json().catch(() => undefined) as { message?: string } | undefined;
      throw new Error(payload?.message ?? "Tickets could not be loaded.");
    }
    const payload = await response.json() as { data: PublicTicketRecord[] };
    return payload;
  },
  createBooking: async (input: {
    ticketId: string;
    roomType?: "sharing" | "quint" | "quad" | "triple" | "double";
    hotelOptionIndex?: number;
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    adults: number;
    children: number;
    infants: number;
    passengers: Array<{
      type: "ADULT" | "CHILD" | "INFANT";
      title: string;
      firstName: string;
      lastName: string;
      passportNumber: string;
      dateOfBirth: string;
      passportIssuedAt: string;
      passportExpiry: string;
    }>;
    notes?: string;
  }) => {
    const idempotencyKey = `ticket-${crypto.randomUUID()}`;
    const result = await authService.requestAuthenticated<{ data: { id: string; status: string; currency: string; totalAmount: string; passengerCount: number } }>("/bookings/ticket", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(input),
    });
    return result.data;
  },
};
