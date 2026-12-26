import { describe, expect, it } from "vitest";
import { bookingVoucherSchema, packageBookingSchema, ticketBookingSchema } from "./schemas.js";

const passenger = { type: "ADULT" as const, firstName: "Amina", lastName: "Rahman" };

describe("booking schemas", () => {
  it("accepts a package booking passenger list", () => {
    expect(packageBookingSchema.parse({ packageId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "amina@example.com", contactPhone: "+923001234567", passengers: [passenger] }).passengers).toHaveLength(1);
  });

  it("rejects client totals and invalid passenger types", () => {
    expect(() => packageBookingSchema.parse({ packageId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "amina@example.com", contactPhone: "+923001234567", passengers: [{ ...passenger, type: "VIP" }], totalAmount: 1 })).toThrow();
  });

  it("trims voucher identifiers and allows staff to clear them", () => {
    expect(bookingVoucherSchema.parse({ ticketNumber: " 123456789 ", pnr: " ABC123 " })).toEqual({ ticketNumber: "123456789", pnr: "ABC123" });
    expect(bookingVoucherSchema.parse({ ticketNumber: "", pnr: "" })).toEqual({ ticketNumber: null, pnr: null });
    expect(() => bookingVoucherSchema.parse({ ticketNumber: "T".repeat(41), pnr: "" })).toThrow();
    expect(() => bookingVoucherSchema.parse({ ticketNumber: "", pnr: "P".repeat(21) })).toThrow();
  });

  it("accepts a ticket booking with contact and passenger counts", () => {
    expect(ticketBookingSchema.parse({ ticketId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "amina@example.com", contactPhone: "+923001234567", adults: 2, children: 1 }).adults).toBe(2);
  });

  it("accepts ticket bookings when contact phone is not collected in the form", () => {
    expect(ticketBookingSchema.parse({ ticketId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "amina@example.com", adults: 1, children: 0 }).contactPhone).toBeUndefined();
  });

  it("requires both hotel option and room type for package room bookings", () => {
    const base = { ticketId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "amina@example.com", adults: 1, children: 0 };
    expect(ticketBookingSchema.parse({ ...base, roomType: "quad", hotelOptionIndex: 0 })).toMatchObject({ roomType: "quad", hotelOptionIndex: 0 });
    expect(() => ticketBookingSchema.parse({ ...base, roomType: "quad" })).toThrow();
    expect(() => ticketBookingSchema.parse({ ...base, hotelOptionIndex: 0 })).toThrow();
  });

  it("accepts per-traveler ticket details for adults, children, and infants", () => {
    const details = [
      { type: "ADULT", title: "mr", firstName: "Amina", lastName: "Rahman", passportNumber: "AB1234567", dateOfBirth: "1990-04-03", passportIssuedAt: "2022-06-01", passportExpiry: "2032-05-31" },
      { type: "CHILD", title: "miss", firstName: "Sara", lastName: "Rahman", passportNumber: "CD7654321", dateOfBirth: "2018-07-11", passportIssuedAt: "2023-02-01", passportExpiry: "2028-01-31" },
      { type: "INFANT", title: "mx", firstName: "Ali", lastName: "Rahman", passportNumber: "EF1234567", dateOfBirth: "2025-05-06", passportIssuedAt: "2025-06-01", passportExpiry: "2030-05-31" },
    ];
    const result = ticketBookingSchema.parse({
      ticketId: "00000000-0000-4000-8000-000000000001",
      contactName: "Amina Rahman",
      contactEmail: "amina@example.com",
      contactPhone: "+923001234567",
      adults: 1,
      children: 1,
      infants: 1,
      passengers: details,
    });

    expect(result.passengers).toHaveLength(3);
    expect(result.infants).toBe(1);
  });

  it("rejects passenger details that do not match the selected counts", () => {
    expect(() => ticketBookingSchema.parse({
      ticketId: "00000000-0000-4000-8000-000000000001",
      contactName: "Amina Rahman",
      contactEmail: "amina@example.com",
      contactPhone: "+923001234567",
      adults: 2,
      children: 0,
      passengers: [{ type: "ADULT", title: "mr", firstName: "Amina", lastName: "Rahman", passportNumber: "AB1234567", dateOfBirth: "1990-04-03", passportIssuedAt: "2022-06-01", passportExpiry: "2032-05-31" }],
    })).toThrow();
  });

  it("rejects ticket bookings without an adult or valid contact details", () => {
    expect(() => ticketBookingSchema.parse({ ticketId: "00000000-0000-4000-8000-000000000001", contactName: "Amina Rahman", contactEmail: "not-email", contactPhone: "123", adults: 0, children: 1 })).toThrow();
  });
});
