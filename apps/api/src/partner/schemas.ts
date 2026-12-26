import { z } from "zod";

export const partnerRequestSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  businessType: z.enum(["TRAVEL_AGENCY", "TOUR_OPERATOR", "CORPORATE", "OTHER"]),
  city: z.string().trim().min(2).max(120),
  partnershipMessage: z.string().trim().max(2000).optional(),
  idCardNumber: z.string().trim().min(5).max(80).optional(),
  idCardDocumentUrl: z.string().url().max(2000).optional(),
}).strict();

export const rejectionSchema = z.object({
  rejectionReason: z.string().trim().min(3).max(1000),
}).strict();

export const partnerUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  businessType: z.enum(["TRAVEL_AGENCY", "TOUR_OPERATOR", "CORPORATE", "OTHER"]),
  businessCity: z.string().trim().min(2).max(120),
  businessPhone: z.string().trim().min(7).max(32).nullable().optional(),
  partnershipMessage: z.string().trim().max(2000).nullable().optional(),
}).strict();

export type PartnerRequestInput = z.infer<typeof partnerRequestSchema>;
export type PartnerUpdateInput = z.infer<typeof partnerUpdateSchema>;
