import { authService } from "@/services/auth-service";

export type HotelRecord = { id: string; slug: string; name: string; city: string; country: string; address: string | null; stars: number; description: string | null; nightlyPrice: string; partnerPrice?: string; currency: string; status: "DRAFT" | "ACTIVE" | "INACTIVE"; featured: boolean; media: Array<{ id: string; url: string; altText: string | null; isCover: boolean }> };

export const hotelService = {
  list: () => authService.requestAuthenticated<{ data: HotelRecord[] }>("/hotels?page=1&limit=100"),
};
