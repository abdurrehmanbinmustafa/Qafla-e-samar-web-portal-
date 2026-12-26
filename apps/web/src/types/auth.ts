export type AuthUser = {
  id: string;
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: "CUSTOMER" | "PARTNER" | "ADMIN" | "STAFF";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  emailVerifiedAt: string | null;
};

export type AuthResult = {
  user: AuthUser;
  accessToken?: string;
  verificationRequired?: boolean;
  message?: string;
};

export type AuthMode = "login" | "register";
