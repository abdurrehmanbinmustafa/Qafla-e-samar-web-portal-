import { z } from "zod";

const date = z.string().datetime({ offset: true }).or(z.string().date());
const money = z.union([z.number(), z.string()]).refine((value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}, "Price must be a non-negative number").transform((value) => String(value));
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional();
const webUrl = z.string().url().max(2000).refine((value) => /^https?:\/\//i.test(value), "URL must use HTTP or HTTPS.");
const roomPrice = z.union([z.number(), z.string()]).refine((value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
}, "Room price must be a non-negative number").transform(String).nullable().optional();
const hotelOption = z.object({
  code: z.string().trim().max(80).nullable().default(null),
  makkahHotel: z.string().trim().max(200).nullable().default(null),
  makkahHotelMapUrl: webUrl.nullable().default(null),
  madinahHotel: z.string().trim().max(200).nullable().default(null),
  madinahHotelMapUrl: webUrl.nullable().default(null),
  sharing: roomPrice.default(null),
  quint: roomPrice.default(null),
  quad: roomPrice.default(null),
  triple: roomPrice.default(null),
  double: roomPrice.default(null),
}).strict().superRefine((option, context) => {
  const prices = [option.sharing, option.quint, option.quad, option.triple, option.double];
  if (prices.every((price) => price === undefined || price === null)) {
    context.addIssue({ code: "custom", message: "Enter at least one room price for each hotel option." });
  }
  prices.forEach((price, index) => {
    if (price !== undefined && price !== null && !/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(price)) {
      context.addIssue({ code: "custom", path: [["sharing", "quint", "quad", "triple", "double"][index]], message: "Room price must use a valid Decimal-compatible value." });
    }
  });
});
const umrahTravelDetails = z.object({
  airlineLogoUrl: webUrl.nullable().default(null),
  includedServices: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  hotelOptions: z.array(hotelOption).min(1).max(100),
}).strict();
const ticketTravelDetails = umrahTravelDetails.optional();

const ticketFields = z.object({
  category: z.enum(["ONE_WAY_GROUP", "UMRAH_GROUP", "UMRAH_PACKAGE"]).default("ONE_WAY_GROUP"),
  fromCity: z.string().trim().min(2).max(120),
  toCity: z.string().trim().min(2).max(120),
  flightName: z.string().trim().min(2).max(200),
  flightNumber: z.string().trim().min(2).max(80),
  travelDate: date,
  departureTime: time,
  arrivalTime: time,
  returnFlightNumber: z.string().trim().min(2).max(80).optional(),
  returnTravelDate: date.optional(),
  returnDepartureTime: time,
  returnArrivalTime: time,
  durationDays: z.number().int().min(1).max(365).optional(),
  baggageAllowance: z.string().trim().max(120).optional(),
  totalSeats: z.number().int().min(1).max(10000).optional(),
  availableSeats: z.number().int().min(0).max(10000).optional(),
  planNumber: z.string().trim().min(1).max(80),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Currency must be a three-letter uppercase code"),
  b2cPrice: money,
  b2bPrice: money,
  travelDetails: ticketTravelDetails,
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
}).strict();

const validateSeatCounts = (value: { totalSeats?: number; availableSeats?: number }, context: z.RefinementCtx) => {
  if (value.totalSeats !== undefined && value.availableSeats !== undefined && value.availableSeats > value.totalSeats) {
    context.addIssue({ code: "custom", path: ["availableSeats"], message: "Available seats cannot exceed total seats." });
  }
};

export const createTicketSchema = ticketFields.superRefine((value, context) => {
  validateSeatCounts(value, context);
  if (value.category === "UMRAH_PACKAGE" && !value.travelDetails) {
    context.addIssue({ code: "custom", path: ["travelDetails"], message: "Umrah package flights require hotel options and room prices." });
  }
  if (value.category === "ONE_WAY_GROUP") return;
  const requiredGroupFields = [
    ["returnFlightNumber", value.returnFlightNumber],
    ["returnTravelDate", value.returnTravelDate],
    ["departureTime", value.departureTime],
    ["arrivalTime", value.arrivalTime],
    ["returnDepartureTime", value.returnDepartureTime],
    ["returnArrivalTime", value.returnArrivalTime],
    ["durationDays", value.durationDays],
    ["baggageAllowance", value.baggageAllowance],
    ["totalSeats", value.totalSeats],
    ["availableSeats", value.availableSeats],
  ] as const;
  for (const [field, fieldValue] of requiredGroupFields) {
    if (fieldValue === undefined || fieldValue === "") {
      context.addIssue({ code: "custom", path: [field], message: "This field is required for Umrah flights." });
    }
  }
});
export const updateTicketSchema = ticketFields.partial().strict().superRefine((value, context) => {
  validateSeatCounts(value, context);
  if (value.category === "UMRAH_PACKAGE" && !value.travelDetails) {
    context.addIssue({ code: "custom", path: ["travelDetails"], message: "Umrah package flights require hotel options and room prices." });
  }
});
export const ticketListQuerySchema = z.object({ category: z.enum(["ONE_WAY_GROUP", "UMRAH_GROUP", "UMRAH_PACKAGE"]).optional() }).strict();

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
