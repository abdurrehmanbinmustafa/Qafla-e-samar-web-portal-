import { z } from "zod";

const date = z.string().datetime({ offset: true }).or(z.string().date());
const money = z.union([z.number(), z.string()]).refine((value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}, "Price must be a non-negative number").transform((value) => String(value));
const pricingTier = z.object({ adult: money, child: money, infant: money }).strict();
const pricing = z.object({ b2c: pricingTier, b2b: pricingTier }).strict();
const webUrl = z.string().url().max(2000).refine((value) => /^https?:\/\//i.test(value), "URL must use HTTP or HTTPS.");
const mediaUrl = z.union([
  z.string().url().max(2000),
  z.string().regex(/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/, "Image data must be a valid base64 image.").max(2_500_000),
]);
const media = z.object({
  type: z.enum(["IMAGE", "VIDEO"]),
  url: mediaUrl,
  altText: z.string().trim().max(300).optional(),
  sortOrder: z.number().int().min(0).default(0),
  isCover: z.boolean().default(false),
}).strict();
const roomPrice = z.union([z.number(), z.string()]).refine((value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}, "Room price must be a non-negative number").transform((value) => String(value)).nullable().optional();
const roomRateTier = z.object({
  sharing: roomPrice,
  quint: roomPrice,
  quad: roomPrice,
  triple: roomPrice,
  double: roomPrice,
}).strict();
const roomRates = z.object({
  b2c: roomRateTier.optional(),
  b2b: roomRateTier.optional(),
}).strict();
const packageTravelDetails = z.object({
  airline: z.string().trim().max(120).optional().nullable(),
  airlineLogoUrl: webUrl.optional().nullable(),
  packageCode: z.string().trim().max(80).optional().nullable(),
  includedServices: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  totalSeats: z.number().int().positive().nullable().optional(),
  availableSeats: z.number().int().nonnegative().nullable().optional(),
  flightSegments: z.array(z.object({
    flightNumber: z.string().trim().min(2).max(80),
    fromCity: z.string().trim().min(2).max(120),
    toCity: z.string().trim().min(2).max(120),
    travelDate: date.optional().nullable(),
    departureTime: z.string().trim().max(20).optional().nullable(),
    arrivalTime: z.string().trim().max(20).optional().nullable(),
  }).strict()).max(10).default([]),
  hotelOptions: z.array(z.object({
    code: z.string().trim().max(80).optional().nullable(),
    makkahHotel: z.string().trim().max(200).optional().nullable(),
    makkahHotelMapUrl: webUrl.optional().nullable(),
    madinahHotel: z.string().trim().max(200).optional().nullable(),
    madinahHotelMapUrl: webUrl.optional().nullable(),
    sharing: roomPrice,
    quint: roomPrice,
    quad: roomPrice,
    triple: roomPrice,
    double: roomPrice,
    roomRates: roomRates.optional(),
  }).strict()).max(100).default([]),
}).strict().superRefine((value, context) => {
  if (value.totalSeats !== undefined && value.totalSeats !== null && value.availableSeats !== undefined && value.availableSeats !== null && value.availableSeats > value.totalSeats) {
    context.addIssue({ code: "custom", path: ["availableSeats"], message: "Available seats cannot exceed total seats." });
  }
});

const packageFields = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens").max(160),
  name: z.string().trim().min(2).max(200),
  packageType: z.enum(["UMRAH", "HOLIDAY", "TOUR"]),
  destination: z.string().trim().min(2).max(200),
  durationDays: z.number().int().positive(),
  startDate: date.optional().nullable(),
  endDate: date.optional().nullable(),
  daysInMakkah: z.number().int().nonnegative().optional().nullable(),
  daysInMadinah: z.number().int().nonnegative().optional().nullable(),
  makkahHotel: z.string().trim().max(200).optional().nullable(),
  madinahHotel: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().max(5000).optional().nullable(),
  travelDetails: packageTravelDetails.optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).default("DRAFT"),
  featured: z.boolean().default(false),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Currency must be a three-letter uppercase code"),
  pricing,
  media: z.array(media).max(100).default([]),
}).strict();

const validatePackage = <T extends z.ZodTypeAny>(schema: T) => schema.superRefine((value, context) => {
  const input = value as { startDate?: string | null; endDate?: string | null; durationDays?: number; packageType?: string; daysInMakkah?: number | null; daysInMadinah?: number | null; pricing?: { b2c: { adult: string; child: string; infant: string }; b2b: { adult: string; child: string; infant: string } }; media?: Array<{ isCover: boolean }>; travelDetails?: { hotelOptions?: Array<Record<string, unknown>> } };
  if (input.startDate && input.endDate) {
    const start = new Date(input.startDate).getTime();
    const end = new Date(input.endDate).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) context.addIssue({ code: "custom", path: ["endDate"], message: "End date must not be before start date." });
    else if (input.durationDays !== undefined && Math.round((end - start) / 86400000) + 1 !== input.durationDays) context.addIssue({ code: "custom", path: ["durationDays"], message: "Duration must match the inclusive date range." });
  }
  if (input.packageType === "UMRAH" && input.durationDays !== undefined && input.daysInMakkah !== null && input.daysInMakkah !== undefined && input.daysInMadinah !== null && input.daysInMadinah !== undefined && input.daysInMakkah + input.daysInMadinah !== input.durationDays) context.addIssue({ code: "custom", path: ["daysInMakkah"], message: "Makkah and Madinah days must add up to duration." });
  if (input.pricing?.b2c && input.pricing.b2b) {
    for (const [audience, tier] of Object.entries(input.pricing)) for (const [passenger, amount] of Object.entries(tier as Record<string, string>)) if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) context.addIssue({ code: "custom", path: ["pricing", audience, passenger], message: "Price must use a valid Decimal-compatible value." });
  }
  if ((input.media ?? []).filter((item) => item.isCover).length > 1) context.addIssue({ code: "custom", path: ["media"], message: "Only one cover media item is allowed." });
  input.travelDetails?.hotelOptions?.forEach((option, index) => {
    const prices = ["sharing", "quint", "quad", "triple", "double"] as const;
    const roomRates = option.roomRates && typeof option.roomRates === "object" ? option.roomRates as Record<string, unknown> : {};
    const values: Array<{ key: string; audience?: string; amount: unknown }> = [];
    for (const key of prices) {
      values.push({ key, amount: option[key] });
      for (const audience of ["b2c", "b2b"] as const) {
        const tier = roomRates[audience];
        const rates = tier && typeof tier === "object" ? tier as Record<string, unknown> : {};
        values.push({ key, audience, amount: rates[key] });
      }
    }
    const hasPrice = (amount: unknown) => amount !== null && amount !== undefined && amount !== "";
    if (values.every(({ amount }) => !hasPrice(amount))) context.addIssue({ code: "custom", path: ["travelDetails", "hotelOptions", index], message: "Enter at least one room price for each hotel option." });
    for (const { key, audience, amount } of values) {
      if (hasPrice(amount) && (typeof amount !== "string" || !/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount))) {
        context.addIssue({ code: "custom", path: ["travelDetails", "hotelOptions", index, ...(audience ? ["roomRates", audience, key] : [key])], message: "Room price must use a valid Decimal-compatible value." });
      }
    }
  });
});

export const createPackageSchema = validatePackage(packageFields);

const updateFields = packageFields.partial().extend({ pricing: pricing.optional(), media: z.array(media).max(100).optional() }).strict();
export const updatePackageSchema = validatePackage(updateFields);

export const packageStatusSchema = z.object({ status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]) }).strict();

export const packageListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional(),
  type: z.enum(["UMRAH", "HOLIDAY", "TOUR"]).optional(),
  featured: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  search: z.string().trim().max(200).optional(),
}).strict();

export type CreatePackageInput = z.infer<typeof createPackageSchema>;
export type UpdatePackageInput = z.infer<typeof updatePackageSchema>;
