import { authService } from "@/services/auth-service";

export type TicketHotelOption = {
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
};

export type TicketTravelDetails = {
  airlineLogoUrl: string | null;
  includedServices: string[];
  hotelOptions: TicketHotelOption[];
};

export type AdminTicketPayload = {
  category: "ONE_WAY_GROUP" | "UMRAH_GROUP" | "UMRAH_PACKAGE";
  fromCity: string;
  toCity: string;
  flightName: string;
  flightNumber: string;
  travelDate: string;
  departureTime?: string;
  arrivalTime?: string;
  returnFlightNumber?: string;
  returnTravelDate?: string;
  returnDepartureTime?: string;
  returnArrivalTime?: string;
  durationDays?: number;
  baggageAllowance?: string;
  totalSeats?: number;
  availableSeats?: number;
  planNumber: string;
  currency: string;
  b2cPrice: number;
  b2bPrice: number;
  travelDetails?: TicketTravelDetails;
  status?: "ACTIVE" | "INACTIVE";
};

export type AdminTicketRecord = {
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
  travelDetails: TicketTravelDetails | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
};

export const adminTicketService = {
  list: () => authService.requestAuthenticated<{ data: AdminTicketRecord[] }>('/admin/tickets'),
  create: (payload: AdminTicketPayload) => authService.requestAuthenticated<{ data: AdminTicketRecord }>('/admin/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<AdminTicketPayload>) => authService.requestAuthenticated<{ data: AdminTicketRecord }>(`/admin/tickets/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: (id: string) => authService.requestAuthenticated<void>(`/admin/tickets/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
