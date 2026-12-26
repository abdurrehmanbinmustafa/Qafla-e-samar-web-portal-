import { describe, expect, it } from "vitest";
import { createPackageSchema, packageListQuerySchema } from "./schemas.js";

const validPackage = {
  slug: "umrah-premium-2026",
  name: "Umrah Premium 2026",
  packageType: "UMRAH" as const,
  destination: "Makkah & Madinah",
  durationDays: 11,
  startDate: "2026-11-01",
  endDate: "2026-11-11",
  daysInMakkah: 7,
  daysInMadinah: 4,
  makkahHotel: "Dar Hassan",
  madinahHotel: "Al Diyafah Towers",
  description: "Supported journey.",
  travelDetails: {
    airline: "Airblue",
    airlineLogoUrl: "https://example.com/airblue.png",
    packageCode: "17067",
    includedServices: ["Visa", "Hotel", "Ticket", "Transport"],
    totalSeats: 20,
    availableSeats: 12,
    flightSegments: [{ flightNumber: "PA-170", fromCity: "Karachi", toCity: "Jeddah", travelDate: "2026-10-22", departureTime: "06:05", arrivalTime: "09:30" }],
    hotelOptions: [{ code: "17067", makkahHotel: "Dar Hassan", makkahHotelMapUrl: "https://maps.example.com/makkah", madinahHotel: "Al Diyafah Towers", madinahHotelMapUrl: "https://maps.example.com/madinah", sharing: 217740, quint: null, quad: 224352, triple: 234384, double: 254448, roomRates: { b2c: { sharing: 217740, quint: null, quad: 224352, triple: 234384, double: 254448 }, b2b: { sharing: 207740, quint: null, quad: 214352, triple: 224384, double: 244448 } } }],
  },
  status: "DRAFT" as const,
  featured: false,
  currency: "PKR",
  pricing: {
    b2c: { adult: 350000, child: 300000, infant: 100000 },
    b2b: { adult: 330000, child: 280000, infant: 90000 },
  },
  media: [],
};

describe("package schemas", () => {
  it("accepts one package with both numeric pricing tiers", () => {
    const result = createPackageSchema.parse(validPackage);
    expect(result.pricing.b2c.adult).toBe("350000");
    expect(result.pricing.b2b.adult).toBe("330000");
    expect(result.makkahHotel).toBe("Dar Hassan");
    expect(result.madinahHotel).toBe("Al Diyafah Towers");
    expect(result.travelDetails?.hotelOptions[0]?.sharing).toBe("217740");
    expect(result.travelDetails?.hotelOptions[0]?.roomRates?.b2c?.sharing).toBe("217740");
    expect(result.travelDetails?.hotelOptions[0]?.roomRates?.b2b?.sharing).toBe("207740");
    expect(result.travelDetails?.flightSegments[0]?.flightNumber).toBe("PA-170");
    expect(result.travelDetails?.airlineLogoUrl).toBe("https://example.com/airblue.png");
    expect(result.travelDetails?.hotelOptions[0]?.makkahHotelMapUrl).toBe("https://maps.example.com/makkah");
  });

  it("rejects invalid airline and hotel map URLs", () => {
    expect(() => createPackageSchema.parse({
      ...validPackage,
      travelDetails: { ...validPackage.travelDetails, airlineLogoUrl: "not-a-url" },
    })).toThrow();
    expect(() => createPackageSchema.parse({
      ...validPackage,
      travelDetails: { ...validPackage.travelDetails, airlineLogoUrl: "javascript:alert(1)" },
    })).toThrow();
    expect(() => createPackageSchema.parse({
      ...validPackage,
      travelDetails: {
        ...validPackage.travelDetails,
        hotelOptions: [{ ...validPackage.travelDetails.hotelOptions[0], makkahHotelMapUrl: "not-a-url" }],
      },
    })).toThrow();
  });

  it("rejects package room rates without a price and seats above total inventory", () => {
    expect(() => createPackageSchema.parse({ ...validPackage, travelDetails: { ...validPackage.travelDetails, hotelOptions: [{ code: "17068", sharing: null, quint: null, quad: null, triple: null, double: null }] } })).toThrow();
    expect(() => createPackageSchema.parse({ ...validPackage, travelDetails: { ...validPackage.travelDetails, availableSeats: 21 } })).toThrow();
  });

  it("rejects invalid B2C or B2B hotel room rates", () => {
    expect(() => createPackageSchema.parse({
      ...validPackage,
      travelDetails: {
        ...validPackage.travelDetails,
        hotelOptions: [{
          ...validPackage.travelDetails.hotelOptions[0],
          roomRates: { ...validPackage.travelDetails.hotelOptions[0].roomRates, b2b: { ...validPackage.travelDetails.hotelOptions[0].roomRates.b2b, quad: -1 } },
        }],
      },
    })).toThrow();
  });

  it("rejects an invalid date range", () => {
    expect(() => createPackageSchema.parse({ ...validPackage, endDate: "2026-10-01" })).toThrow();
  });

  it("rejects an invalid Umrah day split", () => {
    expect(() => createPackageSchema.parse({ ...validPackage, daysInMakkah: 8 })).toThrow();
  });

  it("rejects multiple cover media entries", () => {
    const media = [
      { type: "IMAGE" as const, url: "https://example.com/one.jpg", isCover: true },
      { type: "IMAGE" as const, url: "https://example.com/two.jpg", isCover: true },
    ];
    expect(() => createPackageSchema.parse({ ...validPackage, media })).toThrow();
  });

  it("accepts a frontend image data URL", () => {
    const result = createPackageSchema.parse({
      ...validPackage,
      media: [{ type: "IMAGE" as const, url: "data:image/png;base64,AA==", isCover: true }],
    });
    expect(result.media[0]?.url).toBe("data:image/png;base64,AA==");
  });

  it("bounds pagination", () => {
    expect(packageListQuerySchema.parse({ page: "2", limit: "100" })).toMatchObject({ page: 2, limit: 100 });
    expect(() => packageListQuerySchema.parse({ limit: "101" })).toThrow();
  });
});
