import { describe, expect, it } from "vitest";
import { partnerRequestSchema, rejectionSchema } from "./schemas.js";

describe("partner request schemas", () => {
  it("accepts and trims a partner request", () => {
    const result = partnerRequestSchema.parse({ businessName: "  Samar Travel  ", businessType: "TRAVEL_AGENCY", city: "  Lahore ", partnershipMessage: "We would like to work together." });
    expect(result.businessName).toBe("Samar Travel");
    expect(result.city).toBe("Lahore");
  });

  it("rejects unknown role or status fields", () => {
    expect(() => partnerRequestSchema.parse({ businessName: "Samar Travel", businessType: "TRAVEL_AGENCY", city: "Lahore", role: "PARTNER" })).toThrow();
  });

  it("requires a rejection reason", () => {
    expect(() => rejectionSchema.parse({ rejectionReason: "" })).toThrow();
  });
});
