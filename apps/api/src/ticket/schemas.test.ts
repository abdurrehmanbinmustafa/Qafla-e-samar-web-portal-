import { describe, expect, it } from "vitest";
import { createTicketSchema, updateTicketSchema } from "./schemas.js";

describe("ticket schemas", () => {
  it("accepts manual ticket data with separate customer and partner prices", () => {
    const result = createTicketSchema.parse({
      fromCity: "Lahore",
      toCity: "Jeddah",
      flightName: "Saudi Airlines",
      flightNumber: "SV 401",
      travelDate: "2026-12-10",
      category: "UMRAH_GROUP",
      departureTime: "02:55",
      arrivalTime: "06:00",
      returnFlightNumber: "SV 722",
      returnTravelDate: "2027-01-02",
      returnDepartureTime: "01:55",
      returnArrivalTime: "08:45",
      durationDays: 20,
      baggageAllowance: "1PC 23KG + 7KG hand carry",
      totalSeats: 4,
      availableSeats: 4,
      planNumber: "PLAN-204",
      currency: "PKR",
      b2cPrice: 185000,
      b2bPrice: 150000,
    });

    expect(result.fromCity).toBe("Lahore");
    expect(result.b2cPrice).toBe("185000");
    expect(result.b2bPrice).toBe("150000");
    expect(result.category).toBe("UMRAH_GROUP");
    expect(result.availableSeats).toBe(4);
  });

  it("accepts Umrah package flights with complete return and group details", () => {
    const result = createTicketSchema.parse({
      category: "UMRAH_PACKAGE",
      fromCity: "Lahore",
      toCity: "Jeddah",
      flightName: "Saudi Airlines",
      flightNumber: "SV 401",
      travelDate: "2026-12-10",
      departureTime: "02:55",
      arrivalTime: "06:00",
      returnFlightNumber: "SV 722",
      returnTravelDate: "2026-12-30",
      returnDepartureTime: "01:55",
      returnArrivalTime: "08:45",
      durationDays: 20,
      baggageAllowance: "1PC 23KG + 7KG hand carry",
      totalSeats: 20,
      availableSeats: 16,
      planNumber: "UMRAH-PKG-204",
      currency: "PKR",
      b2cPrice: 285000,
      b2bPrice: 250000,
      travelDetails: {
        airlineLogoUrl: "https://example.com/saudi-airlines.png",
        includedServices: ["Visa", "Hotel", "Transport"],
        hotelOptions: [{
          code: "28717",
          makkahHotel: "Dar Hassan",
          makkahHotelMapUrl: "https://maps.example.com/makkah",
          madinahHotel: "Safeer Sakni 2",
          madinahHotelMapUrl: "https://maps.example.com/madinah",
          sharing: 263588,
          quint: 0,
          quad: 269060,
          triple: 278484,
          double: 296420,
        }],
      },
    });

    expect(result.category).toBe("UMRAH_PACKAGE");
    expect(result.durationDays).toBe(20);
    expect(result.availableSeats).toBe(16);
    expect(result.travelDetails?.hotelOptions[0]?.sharing).toBe("263588");
    expect(result.travelDetails?.includedServices).toContain("Visa");
  });

  it("requires hotel and room prices for Umrah package flights", () => {
    expect(() => createTicketSchema.parse({
      category: "UMRAH_PACKAGE",
      fromCity: "Islamabad",
      toCity: "Jeddah",
      flightName: "Saudi Airlines",
      flightNumber: "SV 726",
      travelDate: "2026-10-31",
      departureTime: "01:35",
      arrivalTime: "05:15",
      returnFlightNumber: "SV 730",
      returnTravelDate: "2026-11-14",
      returnDepartureTime: "03:05",
      returnArrivalTime: "09:45",
      durationDays: 14,
      baggageAllowance: "1 PC 23KG-7KG",
      totalSeats: 15,
      availableSeats: 12,
      planNumber: "2718",
      currency: "PKR",
      b2cPrice: 120000,
      b2bPrice: 110000,
    })).toThrow();
  });

  it("rejects invalid route data", () => {
    expect(() => createTicketSchema.parse({
      fromCity: "",
      toCity: "Jeddah",
      flightName: "Saudi Airlines",
      flightNumber: "SV 401",
      travelDate: "2026-12-10",
      planNumber: "PLAN-204",
      currency: "PKR",
      b2cPrice: -100,
      b2bPrice: 150000,
    })).toThrow();
  });

  it("accepts an explicit status toggle", () => {
    const result = createTicketSchema.parse({
      fromCity: "Karachi",
      toCity: "Madinah",
      flightName: "Pakistan International Airlines",
      flightNumber: "PK 301",
      travelDate: "2026-11-14",
      planNumber: "PLAN-880",
      currency: "PKR",
      b2cPrice: 210000,
      b2bPrice: 175000,
      status: "INACTIVE",
    });

    expect(result.status).toBe("INACTIVE");
  });

  it("allows partial updates for existing ticket records", () => {
    const result = updateTicketSchema.parse({
      toCity: "Madinah",
      b2cPrice: "220000",
    });

    expect(result.toCity).toBe("Madinah");
    expect(result.b2cPrice).toBe("220000");
  });

  it("rejects group availability greater than total capacity and invalid times", () => {
    expect(() => createTicketSchema.parse({
      fromCity: "Islamabad",
      toCity: "Jeddah",
      flightName: "Saudi Airlines",
      flightNumber: "SV 727",
      travelDate: "2026-10-23",
      departureTime: "25:75",
      returnFlightNumber: "SV 722",
      returnTravelDate: "2026-11-12",
      planNumber: "6907",
      currency: "PKR",
      b2cPrice: 167000,
      b2bPrice: 150000,
      totalSeats: 4,
      availableSeats: 5,
    })).toThrow();
  });
});
