import { authService } from "@/services/auth-service";
import type { PackageHotelAudienceRates } from "@/types/package";

export type PackageTravelDetails = {
  airline: string | null;
  airlineLogoUrl?: string | null;
  packageCode: string | null;
  includedServices: string[];
  totalSeats: number | null;
  availableSeats: number | null;
  flightSegments: Array<{ flightNumber: string; fromCity: string; toCity: string; travelDate: string | null; departureTime: string | null; arrivalTime: string | null }>;
  hotelOptions: Array<{ code: string | null; makkahHotel: string | null; makkahHotelMapUrl?: string | null; madinahHotel: string | null; madinahHotelMapUrl?: string | null; sharing: string | null; quint: string | null; quad: string | null; triple: string | null; double: string | null; roomRates?: PackageHotelAudienceRates }>;
};

export type AdminPackagePayload = {
  slug: string;
  name: string;
  packageType: "UMRAH" | "HOLIDAY" | "TOUR";
  destination: string;
  durationDays: number;
  startDate: string | null;
  endDate: string | null;
  daysInMakkah: number | null;
  daysInMadinah: number | null;
  makkahHotel: string | null;
  madinahHotel: string | null;
  description: string | null;
  travelDetails: PackageTravelDetails;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  featured: boolean;
  currency: string;
  pricing: { b2c: { adult: number; child: number; infant: number }; b2b: { adult: number; child: number; infant: number } };
  media: Array<{ type: "IMAGE"; url: string; altText?: string; sortOrder: number; isCover: boolean }>;
};

export type AdminPackageRecord = {
  id: string;
  slug: string;
  name: string;
  packageType: "UMRAH" | "HOLIDAY" | "TOUR";
  destination: string;
  durationDays: number;
  startDate: string | null;
  endDate: string | null;
  daysInMakkah: number | null;
  daysInMadinah: number | null;
  makkahHotel: string | null;
  madinahHotel: string | null;
  description: string | null;
  travelDetails: PackageTravelDetails | null;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  featured: boolean;
  media: Array<{ id: string; type: "IMAGE" | "VIDEO"; url: string; altText: string | null; sortOrder: number; isCover: boolean }>;
  pricing: { b2c?: { adult: string; child: string; infant: string; currency: string }; b2b?: { adult: string; child: string; infant: string; currency: string } };
};

type AdminPackageListResponse = { data: AdminPackageRecord[]; pagination: { page: number; limit: number; total: number; totalPages: number } };

export const adminPackageService = {
  create: (payload: AdminPackagePayload) => authService.requestAuthenticated<{ data: unknown }>("/admin/packages", { method: "POST", body: JSON.stringify(payload) }),
  list: () => authService.requestAuthenticated<AdminPackageListResponse>("/admin/packages?page=1&limit=100"),
  get: (id: string) => authService.requestAuthenticated<{ data: AdminPackageRecord }>(`/admin/packages/${encodeURIComponent(id)}`),
  update: (id: string, payload: AdminPackagePayload) => authService.requestAuthenticated<{ data: AdminPackageRecord }>(`/admin/packages/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) }),
  delete: (id: string) => authService.requestAuthenticated<void>(`/admin/packages/${encodeURIComponent(id)}`, { method: "DELETE" }),
};