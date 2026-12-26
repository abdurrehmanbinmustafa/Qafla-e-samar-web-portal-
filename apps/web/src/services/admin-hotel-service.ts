import { authService } from "@/services/auth-service";
import type { HotelRecord } from "@/services/hotel-service";

export type AdminHotelPayload = { slug: string; name: string; city: string; country: string; address: string | null; stars: number; description: string | null; nightlyPrice: number; partnerPrice: number; currency: string; status: "DRAFT" | "ACTIVE" | "INACTIVE"; featured: boolean; media: Array<{ type: "IMAGE"; url: string; altText?: string; sortOrder: number; isCover: boolean }> };

export const adminHotelService = {
  list: () => authService.requestAuthenticated<{ data: HotelRecord[] }>("/admin/hotels?page=1&limit=100"),
  create: (payload: AdminHotelPayload) => authService.requestAuthenticated<{ data: HotelRecord }>("/admin/hotels", { method: "POST", body: JSON.stringify(payload) }),
  delete: (id: string) => authService.requestAuthenticated<void>(`/admin/hotels/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
