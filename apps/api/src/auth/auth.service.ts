import { randomBytes } from "node:crypto";
import { PartnerRequestStatus, PartnerStatus, Prisma, UserRole, UserStatus } from "@prisma/client";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { MockVerificationEmailService, type VerificationEmailService } from "./email.service.js";
import { Argon2PasswordService, type PasswordService } from "./password.service.js";
import { createOpaqueToken, hashToken, AccessTokenService } from "./token.service.js";
import type { LoginInput, RegisterInput, UpdateProfileInput } from "./schemas.js";

export class AuthError extends Error {
  constructor(public readonly code: string, public readonly statusCode: number, message: string) {
    super(message);
  }
}

const publicUserSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  role: true,
  status: true,
  emailVerifiedAt: true,
} satisfies Prisma.UserSelect;

const normalizePhone = (phone?: string) => phone?.replace(/[\s()-]/g, "") || null;
const genericAuthError = () => new AuthError("AUTHENTICATION_FAILED", 401, "The email or password is incorrect.");

export const shouldAllowLoginWithoutVerification = (role: UserRole, status: UserStatus, partnerStatus?: PartnerStatus | PartnerRequestStatus | null) => {
  if (role === UserRole.CUSTOMER) return status !== UserStatus.INACTIVE && status !== UserStatus.SUSPENDED;
  if (partnerStatus === PartnerStatus.APPROVED) return true;
  return status === UserStatus.ACTIVE;
};

export const canUseAuthenticatedSession = (role: UserRole, status: UserStatus, partnerStatus?: PartnerStatus | PartnerRequestStatus | null) => {
  if (role === UserRole.CUSTOMER) return status !== UserStatus.INACTIVE && status !== UserStatus.SUSPENDED;
  if (partnerStatus === PartnerStatus.APPROVED) return true;
  return status === UserStatus.ACTIVE;
};

export class AuthService {
  constructor(
    private readonly passwordService: PasswordService = new Argon2PasswordService(),
    private readonly tokenService = new AccessTokenService(),
    private readonly emailService: VerificationEmailService = new MockVerificationEmailService(),
  ) {}

  async register(input: RegisterInput) {
    const passwordHash = await this.passwordService.hash(input.password);
    const verificationToken = createOpaqueToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.verificationExpiresInMs());

    try {
      const user = await prisma.$transaction(async (transaction) => {
        const created = await transaction.user.create({
          data: {
            email: input.email,
            phone: normalizePhone(input.phone),
            firstName: input.firstName,
            lastName: input.lastName,
            passwordHash,
            role: UserRole.CUSTOMER,
            status: UserStatus.PENDING_VERIFICATION,
            customer: { create: {} },
            emailVerificationTokens: { create: { tokenHash: hashToken(verificationToken), expiresAt } },
          },
          select: publicUserSelect,
        });
        return created;
      });
      await this.emailService.sendVerification(user.email, verificationToken);
      return { user, verificationRequired: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new AuthError("REGISTRATION_UNAVAILABLE", 409, "Unable to create this account.");
      throw error;
    }
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email }, include: { partner: { select: { status: true } } } });
    if (!user || !(await this.passwordService.verify(input.password, user.passwordHash))) throw genericAuthError();

    const approvedPartnerRequest = user.role === UserRole.PARTNER ? await prisma.partnerRequest.findFirst({ where: { userId: user.id, status: PartnerRequestStatus.APPROVED }, select: { status: true } }) : null;
    const partnerStatus = user.partner?.status ?? (approvedPartnerRequest ? PartnerStatus.APPROVED : null);
    if (user.role === UserRole.PARTNER && partnerStatus === PartnerStatus.APPROVED && user.status !== UserStatus.ACTIVE) {
      await prisma.user.update({ where: { id: user.id }, data: { status: UserStatus.ACTIVE, emailVerifiedAt: user.emailVerifiedAt ?? new Date() } });
      user.status = UserStatus.ACTIVE;
    }
    if (!shouldAllowLoginWithoutVerification(user.role, user.status, partnerStatus)) {
      if (user.status === UserStatus.INACTIVE) throw new AuthError("ACCOUNT_INACTIVE", 403, "This account is inactive.");
      if (user.status === UserStatus.SUSPENDED) throw new AuthError("ACCOUNT_SUSPENDED", 403, "This account has been suspended.");
      if (user.role !== UserRole.CUSTOMER) throw new AuthError("ACCOUNT_NOT_ACTIVE", 403, "This business account must be active.");
      throw genericAuthError();
    }

    const session = await this.createSession(user.id);
    const accessToken = await this.tokenService.issue({ sub: user.id, role: user.role, sid: session.id });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const safeUser = await this.getCurrentUser(user.id);
    return { accessToken, user: safeUser, refreshToken: session.rawToken };
  }

  async refresh(rawToken: string) {
    if (!rawToken) throw new AuthError("INVALID_REFRESH_TOKEN", 401, "The session is no longer valid.");
    const session = await prisma.refreshSession.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: { user: { include: { partner: { select: { status: true } } } } },
    });
    const partnerStatus = session?.user.partner?.status ?? null;
    if (!session || session.revokedAt || session.expiresAt <= new Date() || !canUseAuthenticatedSession(session.user.role, session.user.status, partnerStatus)) throw new AuthError("INVALID_REFRESH_TOKEN", 401, "The session is no longer valid.");

    const replacement = await this.createSession(session.userId);
    await prisma.$transaction([
      prisma.refreshSession.update({ where: { id: session.id }, data: { revokedAt: new Date(), replacedById: replacement.id } }),
    ]);
    const accessToken = await this.tokenService.issue({ sub: session.user.id, role: session.user.role, sid: replacement.id });
    return { accessToken, refreshToken: replacement.rawToken };
  }

  async logout(rawToken?: string) {
    if (!rawToken) return;
    await prisma.refreshSession.updateMany({ where: { tokenHash: hashToken(rawToken), revokedAt: null }, data: { revokedAt: new Date() } });
  }

  async getCurrentUser(userId: string) {
    return prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    return prisma.user.update({
      where: { id: userId },
      data: { firstName: input.firstName, lastName: input.lastName, phone: normalizePhone(input.phone ?? undefined) },
      select: publicUserSelect,
    });
  }

  async verifyEmail(token: string) {
    const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
    if (!record || record.usedAt || record.expiresAt <= new Date()) throw new AuthError("INVALID_VERIFICATION_TOKEN", 400, "The verification link is invalid or expired.");
    const user = await prisma.$transaction(async (transaction) => {
      await transaction.emailVerificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
      return transaction.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date(), status: UserStatus.ACTIVE }, select: publicUserSelect });
    });
    return { user };
  }

  async resendVerification(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== UserStatus.PENDING_VERIFICATION) return;
    const rawToken = createOpaqueToken();
    await prisma.emailVerificationToken.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt: new Date(Date.now() + config.verificationExpiresInMs()) } });
    await this.emailService.sendVerification(user.email, rawToken);
  }

  private async createSession(userId: string) {
    const rawToken = createOpaqueToken();
    const session = await prisma.refreshSession.create({ data: { userId, tokenHash: hashToken(rawToken), expiresAt: new Date(Date.now() + config.refreshExpiresInMs()) } });
    return { ...session, rawToken };
  }
}
