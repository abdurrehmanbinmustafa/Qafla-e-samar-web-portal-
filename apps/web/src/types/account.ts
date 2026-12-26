export type AccountBooking = {
  id: string;
  route: string;
  airline: string;
  flightNumber: string | null;
  ticketNumber: string | null;
  pnr: string | null;
  travelDate: string;
  type: "PACKAGE" | "TICKET";
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  fare: string;
  submittedAt: string;
  contactEmail: string;
  contactName: string;
  phone: string | null;
  passengerCount: number;
  adults: number;
  children: number;
  infants: number;
  travelers?: { id: string; name: string; type: "ADULT" | "CHILD" | "INFANT" }[];
};

export type SavedSearch = {
  id: string;
  route: string;
  dates: string;
  cabin: string;
};

export type AccountSnapshot = {
  name: string;
  email: string;
  phone: string;
  bookings: AccountBooking[];
  savedSearches: SavedSearch[];
};