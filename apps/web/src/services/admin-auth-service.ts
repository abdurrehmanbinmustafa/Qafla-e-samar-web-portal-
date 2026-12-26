import type { AdminAuthResult } from "@/types/admin";
import { ApiRequestError, authService } from "@/services/auth-service";

export interface AdminAuthService {
  login(email: string, password: string): Promise<AdminAuthResult>;
}

export class ApiAdminAuthService implements AdminAuthService {
  async login(email: string, password: string) {
    const result = await authService.login(email, password);
    if (result.user.role !== "ADMIN" && result.user.role !== "STAFF") {
      await authService.logout();
      throw new ApiRequestError(403, "FORBIDDEN", "An admin or staff account is required.");
    }
    return { user: { id: result.user.id, name: result.user.name, email: result.user.email, role: result.user.role }, message: "Staff access granted." };
  }
}

export const adminAuthService = new ApiAdminAuthService();