import { describe, expect, it } from "vitest";
import { UserRole } from "@prisma/client";
import { travelDetailsForRole } from "./package.service.js";

const travelDetails = {
  hotelOptions: [{
    roomRates: {
      b2c: { sharing: "120000" },
      b2b: { sharing: "110000" },
    },
  }],
};

describe("package hotel room rates", () => {
  it("returns only the current customer's room-rate audience", () => {
    expect(travelDetailsForRole(travelDetails, UserRole.CUSTOMER)).toMatchObject({
      hotelOptions: [{ roomRates: { b2c: { sharing: "120000" } } }],
    });
    expect(JSON.stringify(travelDetailsForRole(travelDetails, UserRole.CUSTOMER))).not.toContain("110000");

    expect(travelDetailsForRole(travelDetails, UserRole.PARTNER)).toMatchObject({
      hotelOptions: [{ roomRates: { b2b: { sharing: "110000" } } }],
    });
    expect(JSON.stringify(travelDetailsForRole(travelDetails, UserRole.PARTNER))).not.toContain("120000");
  });

  it("keeps both audiences available to admins", () => {
    expect(travelDetailsForRole(travelDetails, UserRole.ADMIN)).toEqual(travelDetails);
  });
});
