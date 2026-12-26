import { PartnerRequestStatus, PartnerStatus, UserRole, UserStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { canUseAuthenticatedSession, shouldAllowLoginWithoutVerification } from "./auth.service.js";

describe("role-based login rules", () => {
  it("allows a customer to sign in even before their account is active", () => {
    expect(shouldAllowLoginWithoutVerification(UserRole.CUSTOMER, UserStatus.PENDING_VERIFICATION)).toBe(true);
  });

  it("requires B2B roles to be active before login unless the partner profile is already approved", () => {
    expect(shouldAllowLoginWithoutVerification(UserRole.PARTNER, UserStatus.ACTIVE)).toBe(true);
    expect(shouldAllowLoginWithoutVerification(UserRole.PARTNER, UserStatus.PENDING_VERIFICATION, PartnerStatus.APPROVED)).toBe(true);
    expect(shouldAllowLoginWithoutVerification(UserRole.PARTNER, UserStatus.PENDING_VERIFICATION, PartnerRequestStatus.APPROVED)).toBe(true);
    expect(shouldAllowLoginWithoutVerification(UserRole.PARTNER, UserStatus.PENDING_VERIFICATION)).toBe(false);
    expect(shouldAllowLoginWithoutVerification(UserRole.ADMIN, UserStatus.SUSPENDED)).toBe(false);
  });

  it("allows customer sessions even when the account has not been activated yet", () => {
    expect(canUseAuthenticatedSession(UserRole.CUSTOMER, UserStatus.PENDING_VERIFICATION)).toBe(true);
    expect(canUseAuthenticatedSession(UserRole.CUSTOMER, UserStatus.INACTIVE)).toBe(false);
    expect(canUseAuthenticatedSession(UserRole.PARTNER, UserStatus.ACTIVE)).toBe(true);
    expect(canUseAuthenticatedSession(UserRole.PARTNER, UserStatus.PENDING_VERIFICATION)).toBe(false);
  });
});
