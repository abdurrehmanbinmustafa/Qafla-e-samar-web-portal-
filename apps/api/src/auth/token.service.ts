import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { config } from "../config.js";
import type { UserRole } from "@prisma/client";

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const createOpaqueToken = () => randomBytes(48).toString("base64url");

export type AccessTokenClaims = { sub: string; role: UserRole; sid: string };

export class AccessTokenService {
  async issue(claims: AccessTokenClaims) {
    const secret = new TextEncoder().encode(config.accessSecret());
    return new SignJWT({ role: claims.role, sid: claims.sid })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject(claims.sub)
      .setIssuedAt()
      .setExpirationTime(`${config.accessExpiresInSeconds()}s`)
      .sign(secret);
  }

  async verify(token: string) {
    const secret = new TextEncoder().encode(config.accessSecret());
    const result = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    const role = result.payload.role;
    const sid = result.payload.sid;
    if (typeof result.payload.sub !== "string" || typeof role !== "string" || typeof sid !== "string") throw new Error("Invalid access token claims.");
    return { sub: result.payload.sub, role: role as UserRole, sid };
  }
}
