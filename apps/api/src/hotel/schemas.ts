import { z } from "zod";

const media = z.object({
  type: z.literal("IMAGE"),
  url: z.union([z.string().url().max(2000), z.string().regex(/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/).max(2_500_000)]),
  altText: z.string().trim().max(300).optional(),
  sortOrder: z.number().int().min(0).default(0),
  isCover: z.boolean().default(false),
}).strict();

const hotelFields = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
  name: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(120),
  address: z.string().trim().max(300).nullable().optional(),
  stars: z.number().int().min(1).max(5),
  description: z.string().trim().max(5000).nullable().optional(),
  nightlyPrice: z.union([z.number(), z.string()]).transform(String),
  partnerPrice: z.union([z.number(), z.string()]).transform(String),
  currency: z.string().trim().regex(/^[A-Z]{3}$/),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).default("DRAFT"),
  featured: z.boolean().default(false),
  media: z.array(media).max(50).default([]),
}).strict();

export const createHotelSchema = hotelFields;
export const updateHotelSchema = hotelFields.partial().strict();
export const hotelListQuerySchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), search: z.string().trim().max(200).optional() }).strict();
export type CreateHotelInput = z.infer<typeof createHotelSchema>;
export type UpdateHotelInput = z.infer<typeof updateHotelSchema>;