import { authService } from "@/services/auth-service";
import type { UmrahPackage, UmrahRequest, UmrahRequestRecord, UmrahRequestResult, UmrahRequestStatus, PackageMedia, PackagePagination } from "@/types/umrah";

export type PackageListFilters = { page?: number; limit?: number; type?: "UMRAH" | "HOLIDAY" | "TOUR"; featured?: boolean; search?: string; role?: PricingRole };
export type PackageListResult = { data: UmrahPackage[]; pagination: PackagePagination };

type ApiPricingTier = { adult: string; child: string; infant: string; currency: string };
type ApiPackage = { id: string; slug: string; name: string; packageType: "UMRAH" | "HOLIDAY" | "TOUR"; destination: string; durationDays: number; startDate: string | null; endDate: string | null; daysInMakkah: number | null; daysInMadinah: number | null; makkahHotel: string | null; madinahHotel: string | null; description: string | null; travelDetails: UmrahPackage["travelDetails"]; status: "DRAFT" | "ACTIVE" | "INACTIVE"; featured: boolean; media: PackageMedia[]; pricing: { b2c?: ApiPricingTier; b2b?: ApiPricingTier } };
type PricingRole = "CUSTOMER" | "PARTNER";
type ApiListResponse = { data: ApiPackage[]; pagination: PackagePagination };
type ApiDetailResponse = { data: ApiPackage };
type PackageBookingPassenger = { type: "ADULT" | "CHILD" | "INFANT"; firstName: string; lastName: string };
type PackageBookingContact = { name: string; email: string; phone: string };
export type PackageBooking = { id: string; status: string; packageStatus: string | null; currency: string | null; totalAmount: string | null; package: { id: string; name: string; destination: string } | null; passengerCount: number; createdAt: string };

const toPackage = (item: ApiPackage, role: PricingRole = "CUSTOMER"): UmrahPackage => {
  const pricing = role === "PARTNER" ? item.pricing.b2b ?? item.pricing.b2c : item.pricing.b2c ?? item.pricing.b2b;
  if (!pricing) throw new Error("This package has no pricing available for your account.");
  const media = [...item.media].sort((first, second) => first.sortOrder - second.sortOrder);
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    category: item.packageType,
    packageType: item.packageType,
    destination: item.destination,
    status: item.status,
    duration: item.durationDays,
    price: Number(pricing.adult),
    childPrice: Number(pricing.child),
    infantPrice: Number(pricing.infant),
    currency: pricing.currency,
    startDate: item.startDate,
    endDate: item.endDate,
    daysInMakkah: item.daysInMakkah,
    daysInMadinah: item.daysInMadinah,
    description: item.description ?? "",
    makkahHotel: item.makkahHotel,
    madinahHotel: item.madinahHotel,
    hotelCategory: "",
    transport: false,
    visa: false,
    availability: "AVAILABLE",
    overview: [item.description, item.destination, item.startDate && item.endDate ? `${item.startDate} to ${item.endDate}` : "Dates on request", item.daysInMakkah !== null && item.daysInMadinah !== null ? `${item.daysInMakkah} days in Makkah and ${item.daysInMadinah} days in Madinah` : "City-day split on request"].filter(Boolean).join(" · "),
    inclusions: [],
    exclusions: [],
    itinerary: [],
    notes: "",
    departureCity: "",
    departureWindow: "",
    travelNotes: "",
    requiresPassport: false,
    travelDetails: item.travelDetails,
    featured: item.featured,
    image: media.find((entry) => entry.isCover)?.url ?? media[0]?.url ?? null,
    gallery: media.filter((entry) => entry.type === "IMAGE").map((entry) => entry.url),
    media,
  };
};

export interface UmrahPackageService {
  list(filters?: PackageListFilters): Promise<UmrahPackage[]>;
  listPage(filters?: PackageListFilters): Promise<PackageListResult>;
  getBySlug(slug: string, role?: PricingRole): Promise<UmrahPackage | undefined>;
  submitRequest(request: UmrahRequest): Promise<UmrahRequestResult>;
  listRequests(): Promise<UmrahRequestRecord[]>;
  updateRequestStatus(reference: string, status: UmrahRequestStatus): Promise<UmrahRequestRecord | undefined>;
  bookPackage(packageId: string, contact: PackageBookingContact, passengers: PackageBookingPassenger[], notes?: string): Promise<PackageBooking>;
}

export class ApiUmrahPackageService implements UmrahPackageService {
  async listPage(filters: PackageListFilters = {}) {
    const params = new URLSearchParams({ page: String(filters.page ?? 1), limit: String(filters.limit ?? 12) });
    if (filters.type) params.set("type", filters.type);
    if (filters.featured !== undefined) params.set("featured", String(filters.featured));
    if (filters.search) params.set("search", filters.search);
    const result = await authService.requestAuthenticated<ApiListResponse>(`/packages?${params.toString()}`);
    return { data: result.data.map((item) => toPackage(item, filters.role)), pagination: result.pagination };
  }

  async list(filters: PackageListFilters = {}) {
    return (await this.listPage(filters)).data;
  }

  async getBySlug(slug: string, role: PricingRole = "CUSTOMER") {
    const listed = await this.list({ limit: 100, role });
    const match = listed.find((item) => item.slug === slug);
    if (!match) return undefined;
    const result = await authService.requestAuthenticated<ApiDetailResponse>(`/packages/${encodeURIComponent(match.id)}`);
    return toPackage(result.data, role);
  }

  async submitRequest(request: UmrahRequest): Promise<UmrahRequestResult> {
    void request;
    throw new Error("Legacy Umrah requests are no longer available. Use package booking.");
  }
  async bookPackage(packageId: string, contact: PackageBookingContact, passengers: PackageBookingPassenger[], notes?: string) {
    const key = `package-${crypto.randomUUID()}`;
    const result = await authService.requestAuthenticated<{ data: PackageBooking }>("/bookings/package", { method: "POST", headers: { "Idempotency-Key": key }, body: JSON.stringify({ packageId, contactName: contact.name, contactEmail: contact.email, contactPhone: contact.phone, passengers, notes }) });
    return result.data;
  }
  async listRequests() { return []; }
  async updateRequestStatus() { return undefined; }
}

export const umrahPackageService: UmrahPackageService = new ApiUmrahPackageService();
