import { z } from "zod";

const passenger = z.object({
  type: z.enum(["ADULT", "CHILD", "INFANT"]),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  title: z.enum(["mr", "ms", "mrs", "miss", "mx"]).optional(),
  dateOfBirth: z.string().date().optional(),
  passportIssuedAt: z.string().date().optional(),
  gender: z.string().trim().max(40).optional(),
  nationality: z.string().trim().max(80).optional(),
  passportNumber: z.string().trim().min(3).max(40).optional(),
  passportExpiry: z.string().date().optional(),
  passportIssuingCountry: z.string().trim().length(2).toUpperCase().optional(),
}).strict();

export const packageBookingSchema = z.object({
  packageId: z.string().uuid(),
  contactName: z.string().trim().min(2).max(160),
  contactEmail: z.string().trim().email().max(320),
  contactPhone: z.string().trim().min(7).max(40),
  passengers: z.array(passenger).min(1).max(30),
  notes: z.string().trim().max(2000).optional(),
}).strict();

export const ticketBookingSchema = z.object({
  ticketId: z.string().uuid(),
  roomType: z.enum(["sharing", "quint", "quad", "triple", "double"]).optional(),
  hotelOptionIndex: z.number().int().min(0).optional(),
  contactName: z.string().trim().min(2).max(160),
  contactEmail: z.string().trim().email().max(320),
  contactPhone: z.string().trim().min(7).max(40).optional(),
  adults: z.number().int().min(1).max(30),
  children: z.number().int().min(0).max(29),
  infants: z.number().int().min(0).max(29).default(0),
  passengers: z.array(passenger.extend({
    title: z.enum(["mr", "ms", "mrs", "miss", "mx"]),
    dateOfBirth: z.string().date(),
    passportNumber: z.string().trim().min(3).max(40),
    passportIssuedAt: z.string().date(),
    passportExpiry: z.string().date(),
  })).min(1).max(30).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict().superRefine((value, context) => {
  if ((value.roomType === undefined) !== (value.hotelOptionIndex === undefined)) {
    context.addIssue({ code: "custom", path: ["roomType"], message: "Choose both a room type and a hotel option." });
  }
  if (value.adults + value.children + value.infants > 30) {
    context.addIssue({ code: "custom", path: ["passengers"], message: "A booking can include no more than 30 passengers." });
  }
  if (!value.passengers) return;
  const counts = {
    ADULT: value.passengers.filter(({ type }) => type === "ADULT").length,
    CHILD: value.passengers.filter(({ type }) => type === "CHILD").length,
    INFANT: value.passengers.filter(({ type }) => type === "INFANT").length,
  };
  if (counts.ADULT !== value.adults || counts.CHILD !== value.children || counts.INFANT !== value.infants) {
    context.addIssue({ code: "custom", path: ["passengers"], message: "Passenger details must match the selected passenger counts." });
  }
  value.passengers.forEach((passenger, index) => {
    if (passenger.dateOfBirth > passenger.passportIssuedAt) {
      context.addIssue({ code: "custom", path: ["passengers", index, "passportIssuedAt"], message: "Passport issue date cannot be before the date of birth." });
    }
    if (passenger.passportExpiry <= passenger.passportIssuedAt) {
      context.addIssue({ code: "custom", path: ["passengers", index, "passportExpiry"], message: "Passport expiry date must be after its issue date." });
    }
  });
});

export const bookingListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
  type: z.enum(["PACKAGE", "TICKET"]).optional(),
  search: z.string().trim().max(160).optional(),
}).strict();

export const bookingStatusSchema = z.object({ status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]) }).strict();
export const bookingVoucherSchema = z.object({
  ticketNumber: z.string().trim().max(40).transform((value) => value || null).nullable(),
  pnr: z.string().trim().max(20).transform((value) => value || null).nullable(),
}).strict();

export type PassengerInput = z.infer<typeof passenger>;
export type PackageBookingInput = z.infer<typeof packageBookingSchema>;
export type TicketBookingInput = z.infer<typeof ticketBookingSchema>;
