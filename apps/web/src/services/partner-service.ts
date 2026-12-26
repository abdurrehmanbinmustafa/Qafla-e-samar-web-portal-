import type { PartnerRequest, PartnerRequestInput, PartnerRequestStatus } from "@/types/partner";
import { authService } from "@/services/auth-service";

export interface PartnerService {
  submitRequest(input: PartnerRequestInput): Promise<{ request: PartnerRequest; whatsappPreview: string }>;
  listMine(): Promise<PartnerRequest[]>;
  listRequests(): Promise<PartnerRequest[]>;
  updateRequestStatus(reference: string, status: PartnerRequestStatus): Promise<PartnerRequest | undefined>;
}

const storagePrefix = "qafla-partner-request:";

export function formatPartnerWhatsAppMessage(request: PartnerRequest) {
  return [
    "Qafla-e-Samar (PVT) Ltd partner request",
    "",
    `Reference: ${request.reference}`,
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    `WhatsApp: ${request.phone}`,
    `City: ${request.city}`,
    `Business type: ${request.businessType}`,
    `Details: ${request.message}`,
    "ID card: Attached securely for admin review; sensitive document data is excluded from this preview.",
    "",
    "Status: Pending admin review.",
  ].join("\n");
}

export class MockPartnerService implements PartnerService {
  async submitRequest(input: PartnerRequestInput) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const { idCardNumber, idCardFileName, ...safeInput } = input;
    const request: PartnerRequest = {
      ...safeInput,
      reference: `PARTNER-${Date.now().toString().slice(-8)}`,
      status: "PENDING_REVIEW",
      submittedAt: new Date().toISOString(),
      idCardProvided: Boolean(idCardNumber && idCardFileName),
    };
    return { request, whatsappPreview: formatPartnerWhatsAppMessage(request) };
  }

  async listMine() {
    return this.listRequests();
  }

  async listRequests() {
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (typeof window === "undefined") return [];
    return Object.keys(window.localStorage).filter((key) => key.startsWith(storagePrefix)).map((key) => window.localStorage.getItem(key)).filter((value): value is string => Boolean(value)).map((value) => JSON.parse(value) as PartnerRequest).sort((first, second) => second.submittedAt.localeCompare(first.submittedAt));
  }

  async updateRequestStatus(reference: string, status: PartnerRequestStatus) {
    const requests = await this.listRequests();
    const request = requests.find((item) => item.reference === reference);
    if (!request || typeof window === "undefined") return undefined;
    const updated = { ...request, status };
    window.localStorage.setItem(`${storagePrefix}${request.email.toLowerCase() || "guest"}`, JSON.stringify(updated));
    return updated;
  }
}

type ApiPartnerRequest = { id: string; userId: string; businessName: string; businessType: string; city: string; partnershipMessage: string | null; status: "PENDING" | "APPROVED" | "REJECTED"; rejectionReason?: string | null; createdAt: string; user: { firstName: string; lastName: string; email: string; phone: string | null } };
const toPartnerRequest = (item: ApiPartnerRequest): PartnerRequest => ({ reference: item.id, name: `${item.user.firstName} ${item.user.lastName}`.trim(), email: item.user.email, phone: item.user.phone ?? "", city: item.city, businessType: item.businessType, message: item.partnershipMessage ?? "", status: item.status === "PENDING" ? "PENDING_REVIEW" : item.status, submittedAt: item.createdAt, idCardProvided: false, rejectionReason: item.rejectionReason ?? undefined });

export class ApiPartnerService implements PartnerService {
  async submitRequest(input: PartnerRequestInput) {
    const businessType = input.businessType.toUpperCase().replace(/\s+/g, "_");
    const result = await authService.requestAuthenticated<{ request: ApiPartnerRequest }>("/partner-requests", { method: "POST", body: JSON.stringify({ businessName: input.name, businessType: ["TRAVEL_AGENCY", "TOUR_OPERATOR", "CORPORATE"].includes(businessType) ? businessType : "OTHER", city: input.city, partnershipMessage: input.message, idCardNumber: input.idCardNumber || undefined }) });
    const request = toPartnerRequest(result.request);
    return { request, whatsappPreview: formatPartnerWhatsAppMessage(request) };
  }
  async listMine() {
    const result = await authService.requestAuthenticated<{ requests: ApiPartnerRequest[] }>("/partner-requests/me");
    return result.requests.map(toPartnerRequest);
  }
  async listRequests() {
    const result = await authService.requestAuthenticated<{ requests: ApiPartnerRequest[] }>("/admin/partner-requests");
    return result.requests.map(toPartnerRequest);
  }
  async updateRequestStatus(reference: string, status: PartnerRequestStatus) {
    const path = status === "APPROVED" ? `/admin/partner-requests/${encodeURIComponent(reference)}/approve` : `/admin/partner-requests/${encodeURIComponent(reference)}/reject`;
    const result = await authService.requestAuthenticated<{ request?: ApiPartnerRequest }>(path, { method: "POST", ...(status === "REJECTED" ? { body: JSON.stringify({ rejectionReason: "Rejected by admin." }) } : {}) });
    return result.request ? toPartnerRequest(result.request) : undefined;
  }
}

export const partnerService: PartnerService = new ApiPartnerService();
