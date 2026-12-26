import type { FastifyReply, preHandlerHookHandler } from "fastify";
import { UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AccessTokenService } from "./token.service.js";
import { canUseAuthenticatedSession } from "./auth.service.js";

const tokenService = new AccessTokenService();

const unauthorized = (reply: FastifyReply) => reply.code(401).send({ code: "UNAUTHENTICATED", message: "Authentication is required.", requestId: reply.request.id });

export const requireAuth: preHandlerHookHandler = async (request, reply) => {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return unauthorized(reply);
  try {
    const claims = await tokenService.verify(header.slice(7));
    const [user, session] = await Promise.all([
      prisma.user.findUnique({ where: { id: claims.sub }, select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, status: true } }),
      prisma.refreshSession.findUnique({ where: { id: claims.sid }, select: { userId: true, revokedAt: true, expiresAt: true } }),
    ]);
    if (!user || !session || session.userId !== user.id || session.revokedAt || session.expiresAt <= new Date() || !canUseAuthenticatedSession(user.role, user.status)) return unauthorized(reply);
    request.authUser = user;
  } catch {
    return unauthorized(reply);
  }
};

export const requireRole = (...roles: UserRole[]): preHandlerHookHandler => async (request, reply) => {
  if (!request.authUser) return unauthorized(reply);
  if (!roles.includes(request.authUser.role)) return reply.code(403).send({ code: "FORBIDDEN", message: "You do not have access to this resource.", requestId: request.id });
};

export const requireAnyRole = (...roles: UserRole[]) => requireRole(...roles);