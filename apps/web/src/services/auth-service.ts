import type { AuthResult, AuthUser } from "@/types/auth";

export interface AuthService {
  login(email: string, password: string): Promise<AuthResult>;
  register(name: string, email: string, password: string): Promise<AuthResult>;
  restoreSession(): Promise<AuthUser | undefined>;
  getCurrentUser(): Promise<AuthUser>;
  requestAuthenticated<T>(path: string, init?: RequestInit): Promise<T>;
  logout(): Promise<void>;
  resendVerification(email: string): Promise<{ message: string }>;
  requestPasswordReset(email: string): Promise<{ message: string }>;
}

type ApiUser = Omit<AuthUser, "name">;
export class ApiRequestError extends Error {
  constructor(public readonly status: number, public readonly code: string | undefined, message: string) {
    super(message);
  }
}
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const storageKey = "qafla-access-token";
const toUser = (user: ApiUser): AuthUser => ({ ...user, name: `${user.firstName} ${user.lastName}`.trim() });
const getNameParts = (name: string) => { const parts = name.trim().split(/\s+/); return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") || parts[0] || "" }; };
const readStoredAccessToken = () => {
  if (typeof window === "undefined") return undefined;
  return window.localStorage.getItem(storageKey) ?? undefined;
};
const writeStoredAccessToken = (token?: string) => {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(storageKey, token);
  else window.localStorage.removeItem(storageKey);
};

export class ApiAuthService implements AuthService {
  private accessToken?: string;
  private refreshPromise?: Promise<string>;

  async login(email: string, password: string) {
    this.accessToken = undefined;
    this.refreshPromise = undefined;
    writeStoredAccessToken(undefined);

    const result = await this.request<{ accessToken: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    this.accessToken = result.accessToken;
    writeStoredAccessToken(result.accessToken);
    return { accessToken: result.accessToken, user: await this.getCurrentUser() };
  }
  async register(name: string, email: string, password: string) { const result = await this.request<{ user: ApiUser; verificationRequired: boolean }>("/auth/register", { method: "POST", body: JSON.stringify({ ...getNameParts(name), email, password }) }); return { user: toUser(result.user), verificationRequired: result.verificationRequired, message: "Check your inbox to verify your email." }; }
  async restoreSession() {
    const storedToken = readStoredAccessToken();
    if (storedToken) this.accessToken = storedToken;

    try {
      if (this.accessToken) {
        return await this.getCurrentUser();
      }
    } catch {
      this.accessToken = undefined;
      writeStoredAccessToken(undefined);
    }

    try {
      const refreshed = await this.request<{ accessToken: string }>("/auth/refresh", { method: "POST", body: "{}" });
      this.accessToken = refreshed.accessToken;
      writeStoredAccessToken(refreshed.accessToken);
      return await this.getCurrentUser();
    } catch {
      this.accessToken = undefined;
      writeStoredAccessToken(undefined);
      return undefined;
    }
  }
  async getCurrentUser() { const result = await this.request<{ user: ApiUser }>("/auth/me"); return toUser(result.user); }
  async requestAuthenticated<T>(path: string, init: RequestInit = {}) {
    try {
      return await this.request<T>(path, init);
    } catch (error) {
      if (!(error instanceof ApiRequestError) || error.status !== 401) throw error;
      this.refreshPromise ??= this.request<{ accessToken: string }>("/auth/refresh", { method: "POST", body: "{}" }).then((refreshed) => {
        this.accessToken = refreshed.accessToken;
        writeStoredAccessToken(refreshed.accessToken);
        return refreshed.accessToken;
      }).finally(() => { this.refreshPromise = undefined; });
      try {
        this.accessToken = await this.refreshPromise;
      } catch (refreshError) {
        this.accessToken = undefined;
        writeStoredAccessToken(undefined);
        throw refreshError;
      }
      return this.request<T>(path, init);
    }
  }
  async logout() { try { await this.request<void>("/auth/logout", { method: "POST" }); } finally { this.accessToken = undefined; writeStoredAccessToken(undefined); } }
  resendVerification(email: string) { return this.request<{ message: string }>("/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) }); }
  async requestPasswordReset(email: string): Promise<{ message: string }> { void email; throw new Error("Password reset is not available through the current backend authentication API."); }

  private async request<T>(path: string, init: RequestInit = {}) { const headers: Record<string, string> = { ...(this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {}), ...(init.headers as Record<string, string> | undefined) }; if (init.body !== undefined && !headers["Content-Type"]) headers["Content-Type"] = "application/json"; const response = await fetch(`${apiBase}${path}`, { ...init, credentials: "include", headers }); const payload = await response.json().catch(() => undefined) as { code?: string; message?: string } | undefined; if (!response.ok) throw new ApiRequestError(response.status, payload?.code, payload?.message ?? "Authentication request failed. Please try again."); return payload as T; }
}

export const authService: AuthService = new ApiAuthService();
