import { authService } from "@/services/auth-service";

export type AdminDirectoryUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: "CUSTOMER" | "PARTNER" | "ADMIN" | "STAFF";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  partner: {
    id: string;
    businessName: string;
    businessType: "TRAVEL_AGENCY" | "TOUR_OPERATOR" | "CORPORATE" | "OTHER";
    businessCity: string;
    businessPhone: string | null;
    partnershipMessage: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  } | null;
};

export type AdminPartnerUpdate = {
  businessName: string;
  businessType: NonNullable<AdminDirectoryUser["partner"]>["businessType"];
  businessCity: string;
  businessPhone: string | null;
  partnershipMessage: string | null;
};

export const adminUsersService = {
  list: () => authService.requestAuthenticated<{ users: AdminDirectoryUser[] }>("/admin/users"),
  updateStatus: (id: string, status: AdminDirectoryUser["status"]) => authService.requestAuthenticated<{ user: AdminDirectoryUser }>(`/admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  updatePartner: (userId: string, partner: AdminPartnerUpdate) => authService.requestAuthenticated<{ partner: NonNullable<AdminDirectoryUser["partner"]> }>(`/admin/partners/${userId}`, { method: "PATCH", body: JSON.stringify(partner) }),
  removePartner: (userId: string) => authService.requestAuthenticated<void>(`/admin/partners/${userId}`, { method: "DELETE" }),
};
