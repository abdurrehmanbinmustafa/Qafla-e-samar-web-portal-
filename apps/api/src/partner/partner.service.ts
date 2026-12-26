import { PartnerRequestStatus, PartnerStatus, Prisma, UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AuthError } from "../auth/auth.service.js";
import type { PartnerRequestInput, PartnerUpdateInput } from "./schemas.js";
import { PartnerRequestNotifier } from "./partner-notification.service.js";

const safeRequestSelect = {
  id: true,
  userId: true,
  partnerId: true,
  businessName: true,
  businessType: true,
  city: true,
  partnershipMessage: true,
  status: true,
  reviewedByUserId: true,
  reviewedAt: true,
  rejectionReason: true,
  user: { select: { firstName: true, lastName: true, email: true, phone: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PartnerRequestSelect;

const safePartnerSelect = {
  id: true,
  userId: true,
  businessName: true,
  businessType: true,
  businessCity: true,
  businessPhone: true,
  partnershipMessage: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PartnerSelect;

export class PartnerService {
  constructor(private readonly notifier: PartnerRequestNotifier = new PartnerRequestNotifier()) {}

  async submitRequest(userId: string, input: PartnerRequestInput) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true, phone: true, firstName: true, lastName: true, email: true } });
    if (!user || user.role !== UserRole.CUSTOMER) throw new AuthError("PARTNER_REQUEST_NOT_ALLOWED", 403, "Only customer accounts can submit a partner request.");

    const existing = await prisma.partnerRequest.findFirst({ where: { userId, status: { in: [PartnerRequestStatus.PENDING, PartnerRequestStatus.APPROVED] } }, select: { status: true } });
    if (existing) throw new AuthError("PARTNER_REQUEST_EXISTS", 409, "A partner request is already being processed.");

    const request = await prisma.partnerRequest.create({
      data: { ...input, userId, status: PartnerRequestStatus.PENDING },
      select: safeRequestSelect,
    });
    try {
      await this.notifier.notifyAdmin({
        requestId: request.id,
        applicantName: `${user.firstName} ${user.lastName}`.trim(),
        email: user.email,
        phone: user.phone,
        businessName: request.businessName,
        businessType: request.businessType,
        city: request.city,
        message: request.partnershipMessage,
      });
    } catch {
      console.warn("Partner request notification could not be queued", { requestId: request.id });
    }
    return request;
  }

  async listForUser(userId: string) {
    return prisma.partnerRequest.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: safeRequestSelect });
  }

  async listForReview() {
    return prisma.partnerRequest.findMany({ where: { status: PartnerRequestStatus.PENDING }, orderBy: { createdAt: "asc" }, select: safeRequestSelect });
  }

  async updatePartner(userId: string, input: PartnerUpdateInput) {
    const partner = await prisma.partner.findUnique({ where: { userId }, select: { id: true } });
    if (!partner) throw new AuthError("PARTNER_NOT_FOUND", 404, "The partner profile could not be found.");
    return prisma.partner.update({ where: { id: partner.id }, data: input, select: safePartnerSelect });
  }

  async removePartner(userId: string) {
    return prisma.$transaction(async (transaction) => {
      const partner = await transaction.partner.findUnique({ where: { userId }, select: { id: true } });
      if (!partner) throw new AuthError("PARTNER_NOT_FOUND", 404, "The partner profile could not be found.");
      await transaction.partnerRequest.updateMany({ where: { partnerId: partner.id, status: PartnerRequestStatus.APPROVED }, data: { status: PartnerRequestStatus.REJECTED, partnerId: null, rejectionReason: "Partner access was removed by an administrator.", reviewedAt: new Date() } });
      await transaction.partner.delete({ where: { id: partner.id } });
      return transaction.user.update({ where: { id: userId }, data: { role: UserRole.CUSTOMER }, select: { id: true, role: true } });
    });
  }

  async approve(requestId: string, reviewerId: string) {
    try {
      return await prisma.$transaction(async (transaction) => {
        const request = await transaction.partnerRequest.findUnique({ where: { id: requestId } });
        if (!request || request.status !== PartnerRequestStatus.PENDING) throw new AuthError("PARTNER_REQUEST_NOT_PENDING", 409, "This partner request is no longer pending.");

        const applicant = await transaction.user.findUnique({ where: { id: request.userId }, select: { role: true, phone: true } });
        if (!applicant || applicant.role !== UserRole.CUSTOMER) throw new AuthError("PARTNER_REQUEST_NOT_ELIGIBLE", 409, "This account is not eligible for partner approval.");

        const existingPartner = await transaction.partner.findUnique({ where: { userId: request.userId }, select: { id: true } });
        if (existingPartner) throw new AuthError("PARTNER_ALREADY_EXISTS", 409, "This account already has a partner profile.");

        const partner = await transaction.partner.create({
          data: {
            userId: request.userId,
            businessName: request.businessName,
            businessType: request.businessType,
            businessCity: request.city,
            partnershipMessage: request.partnershipMessage,
            businessPhone: applicant.phone,
            status: PartnerStatus.APPROVED,
          },
          select: safePartnerSelect,
        });
        await transaction.user.update({ where: { id: request.userId }, data: { role: UserRole.PARTNER, status: "ACTIVE", emailVerifiedAt: new Date() } });
        const updatedRequest = await transaction.partnerRequest.update({ where: { id: request.id }, data: { status: PartnerRequestStatus.APPROVED, partnerId: partner.id, reviewedByUserId: reviewerId, reviewedAt: new Date(), rejectionReason: null }, select: safeRequestSelect });
        return { request: updatedRequest, partner };
      });
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw error;
    }
  }

  async reject(requestId: string, reviewerId: string, rejectionReason: string) {
    const request = await prisma.partnerRequest.findUnique({ where: { id: requestId }, select: { id: true, status: true } });
    if (!request || request.status !== PartnerRequestStatus.PENDING) throw new AuthError("PARTNER_REQUEST_NOT_PENDING", 409, "This partner request is no longer pending.");
    return prisma.partnerRequest.update({ where: { id: request.id }, data: { status: PartnerRequestStatus.REJECTED, reviewedByUserId: reviewerId, reviewedAt: new Date(), rejectionReason }, select: safeRequestSelect });
  }
}

export const partnerService = new PartnerService();
