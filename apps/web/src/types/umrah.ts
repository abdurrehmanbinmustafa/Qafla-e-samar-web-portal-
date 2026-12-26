import type { PackageHotelAudienceRates } from "@/types/package";

export type UmrahPackage = {
  id: string;
  slug: string;
  name: string;
  category: string;
  packageType: "UMRAH" | "HOLIDAY" | "TOUR";
  destination: string;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  duration: number;
  price: number;
  childPrice: number;
  infantPrice: number;
  currency: string;
  startDate: string | null;
  endDate: string | null;
  daysInMakkah: number | null;
  daysInMadinah: number | null;
  description: string;
  makkahHotel: string | null;
  madinahHotel: string | null;
  hotelCategory: string;
  transport: boolean;
  visa: boolean;
  availability: "AVAILABLE" | "LIMITED" | "REQUEST_ONLY";
  featured: boolean;
  image: string | null;
  gallery: string[];
  media: PackageMedia[];
  overview: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: string[];
  notes: string;
  departureCity: string;
  departureWindow: string;
  travelNotes: string;
  requiresPassport: boolean;
  travelDetails: {
    airline: string | null;
    airlineLogoUrl?: string | null;
    packageCode: string | null;
    includedServices: string[];
    totalSeats: number | null;
    availableSeats: number | null;
    flightSegments: Array<{ flightNumber: string; fromCity: string; toCity: string; travelDate: string | null; departureTime: string | null; arrivalTime: string | null }>;
    hotelOptions: Array<{ code: string | null; makkahHotel: string | null; makkahHotelMapUrl?: string | null; madinahHotel: string | null; madinahHotelMapUrl?: string | null; sharing: string | null; quint: string | null; quad: string | null; triple: string | null; double: string | null; roomRates?: PackageHotelAudienceRates }>;
  } | null;
};

export type PackageMedia = { id: string; type: "IMAGE" | "VIDEO"; url: string; altText: string | null; sortOrder: number; isCover: boolean };

export type PackagePagination = { page: number; limit: number; total: number; totalPages: number };

export type UmrahSearchFilters = {
  category: string;
  duration: string;
  hotelCategory: string;
  transport: string;
  visa: string;
  maxPrice: number;
  sort: "featured" | "price" | "duration";
};

export type UmrahRequest = {
  packageSlug: string;
  name: string;
  email: string;
  phone: string;
  travelDate: string;
  adults: number;
  children: number;
  infants: number;
  notes: string;
  passportNumber?: string;
  documentsReady?: boolean;
};

export type UmrahRequestStatus = "NEW" | "CONTACTED" | "IN_REVIEW" | "CLOSED";

export type UmrahRequestRecord = UmrahRequest & {
  reference: string;
  packageName: string;
  submittedAt: string;
  status: UmrahRequestStatus;
};

export type UmrahRequestResult = {
  reference: string;
  packageName: string;
  customerName: string;
  status: "REQUEST_RECEIVED";
};
