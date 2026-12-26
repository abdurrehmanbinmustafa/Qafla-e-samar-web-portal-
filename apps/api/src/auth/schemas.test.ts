import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, updateProfileSchema } from "./schemas.js";

describe("authentication request schemas", () => {
  it("normalizes registration email and accepts a valid customer payload", () => {
    const result = registerSchema.parse({ email: " User@Example.com ", password: "correct horse battery", firstName: "Amina", lastName: "Rahman" });
    expect(result.email).toBe("user@example.com");
  });

  it("rejects weak passwords", () => {
    expect(() => registerSchema.parse({ email: "user@example.com", password: "short", firstName: "Amina", lastName: "Rahman" })).toThrow();
  });

  it("rejects client-controlled role escalation", () => {
    expect(() => registerSchema.parse({ email: "user@example.com", password: "correct horse battery", firstName: "Amina", lastName: "Rahman", role: "ADMIN" })).toThrow();
  });

  it("requires both login credentials", () => {
    expect(() => loginSchema.parse({ email: "user@example.com" })).toThrow();
  });

  it("trims profile fields and allows clearing the phone number", () => {
    const result = updateProfileSchema.parse({ firstName: " Amina ", lastName: " Rahman ", phone: " " });
    expect(result).toEqual({ firstName: "Amina", lastName: "Rahman", phone: null });
  });

  it("rejects profile updates with invalid phone numbers or extra fields", () => {
    expect(() => updateProfileSchema.parse({ firstName: "Amina", lastName: "Rahman", phone: "123" })).toThrow();
    expect(() => updateProfileSchema.parse({ firstName: "Amina", lastName: "Rahman", role: "ADMIN" })).toThrow();
  });
});
