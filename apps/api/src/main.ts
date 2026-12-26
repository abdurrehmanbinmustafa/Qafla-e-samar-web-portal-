import Fastify, { type FastifyReply } from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import sensible from "@fastify/sensible";
import { ZodError } from "zod";
import { config } from "./config.js";
import { prisma } from "./lib/prisma.js";
import { AuthError, AuthService } from "./auth/auth.service.js";
import { loginSchema, refreshSchema, registerSchema, resendVerificationSchema, updateProfileSchema, userStatusSchema, verifyEmailSchema } from "./auth/schemas.js";
import { requireAuth, requireAnyRole } from "./auth/guards.js";
import { UserRole, UserStatus } from "@prisma/client";
import { partnerRequestSchema, partnerUpdateSchema, rejectionSchema } from "./partner/schemas.js";
import { partnerService } from "./partner/partner.service.js";
import { createPackageSchema, packageListQuerySchema, packageStatusSchema, updatePackageSchema } from "./package/schemas.js";
import { packageService } from "./package/package.service.js";
import { bookingListQuerySchema, bookingStatusSchema, bookingVoucherSchema, packageBookingSchema, ticketBookingSchema } from "./booking/schemas.js";
import { bookingService } from "./booking/booking.service.js";
import { createHotelSchema, hotelListQuerySchema, updateHotelSchema } from "./hotel/schemas.js";
import { hotelService } from "./hotel/hotel.service.js";
import { createTicketSchema, ticketListQuerySchema, updateTicketSchema } from "./ticket/schemas.js";
import { ticketService } from "./ticket/ticket.service.js";

const app = Fastify({ bodyLimit: 16 * 1024 * 1024, logger: { redact: ["req.headers.authorization", "req.headers.cookie"] } });
const refreshCookie = "qafla_refresh";
const authService = new AuthService();

await app.register(cookie);
await app.register(cors, {
  origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Cookie", "Idempotency-Key", "X-Idempotency-Key"],
  exposedHeaders: ["Set-Cookie"],
});
await app.register(sensible);
await app.register(rateLimit, { global: false });

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`).join("; ");
    return reply.code(400).send({ code: "VALIDATION_ERROR", message: details || "The request data is invalid.", requestId: request.id });
  }
  if (error instanceof AuthError) return reply.code(error.statusCode).send({ code: error.code, message: error.message, requestId: request.id });
  const statusCode = (error as { statusCode?: number }).statusCode;
  const message = error instanceof Error ? error.message : "The request could not be processed.";
  if (statusCode && statusCode >= 400 && statusCode < 600) return reply.code(statusCode).send({ code: "REQUEST_ERROR", message: statusCode === 413 ? "The request body is too large." : message, requestId: request.id });
  request.log.error({ err: error }, "Unhandled request error");
  return reply.code(500).send({ code: "INTERNAL_ERROR", message: "An unexpected error occurred.", requestId: request.id });
});

const setRefreshCookie = (reply: FastifyReply, token: string) => reply.setCookie(refreshCookie, token, { httpOnly: true, secure: config.isProduction, sameSite: "lax", path: "/api/v1/auth", maxAge: Math.floor(config.refreshExpiresInMs() / 1000) });

app.get("/health", async () => ({ status: "ok" }));
app.get("/api/v1/admin/health", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ status: "ok", service: "api", role: request.authUser!.role, timestamp: new Date().toISOString() }));

app.post("/api/v1/auth/register", { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (request, reply) => {
  const result = await authService.register(registerSchema.parse(request.body));
  return reply.code(201).send(result);
});

app.post("/api/v1/auth/login", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (request, reply) => {
  const result = await authService.login(loginSchema.parse(request.body));
  setRefreshCookie(reply, result.refreshToken);
  return reply.send({ accessToken: result.accessToken, user: result.user });
});

app.post("/api/v1/auth/refresh", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (request, reply) => {
  refreshSchema.parse(request.body ?? {});
  const token = request.cookies[refreshCookie];
  const result = await authService.refresh(token ?? "");
  setRefreshCookie(reply, result.refreshToken);
  return reply.send({ accessToken: result.accessToken });
});

app.post("/api/v1/auth/logout", async (request, reply) => {
  await authService.logout(request.cookies[refreshCookie]);
  reply.clearCookie(refreshCookie, { path: "/api/v1/auth" });
  return reply.code(204).send();
});

app.get("/api/v1/auth/me", { preHandler: requireAuth }, async (request, reply) => reply.send({ user: request.authUser }));
app.patch("/api/v1/auth/me", { preHandler: requireAuth }, async (request, reply) => reply.send({ user: await authService.updateProfile(request.authUser!.id, updateProfileSchema.parse(request.body)) }));
app.post("/api/v1/auth/verify-email", async (request, reply) => reply.send(await authService.verifyEmail(verifyEmailSchema.parse(request.body).token)));
app.post("/api/v1/auth/resend-verification", { config: { rateLimit: { max: 3, timeWindow: "1 minute" } } }, async (request, reply) => { await authService.resendVerification(resendVerificationSchema.parse(request.body).email); return reply.send({ message: "If the account requires verification, a new link has been prepared." }); });

app.get("/api/v1/admin/users", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (_request, reply) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, status: true, emailVerifiedAt: true, lastLoginAt: true, createdAt: true, partner: { select: { id: true, businessName: true, businessType: true, businessCity: true, businessPhone: true, partnershipMessage: true, status: true } } },
  });
  return reply.send({ users });
});

app.patch("/api/v1/admin/users/:id/status", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const userId = (request.params as { id: string }).id;
  const { status } = userStatusSchema.parse(request.body);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) throw new AuthError("USER_NOT_FOUND", 404, "The user could not be found.");
  const updated = await prisma.user.update({ where: { id: userId }, data: { status, ...(status === UserStatus.ACTIVE ? { emailVerifiedAt: new Date() } : {}) }, select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, status: true, emailVerifiedAt: true, lastLoginAt: true, createdAt: true } });
  return reply.send({ user: updated });
});

app.get("/api/v1/admin/auth-check", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN)] }, async () => ({ status: "authorized" }));
app.get("/api/v1/staff/auth-check", { preHandler: [requireAuth, requireAnyRole(UserRole.STAFF)] }, async () => ({ status: "authorized" }));

app.post("/api/v1/partner-requests", { preHandler: [requireAuth, requireAnyRole(UserRole.CUSTOMER)] }, async (request, reply) => {
  const result = await partnerService.submitRequest(request.authUser!.id, partnerRequestSchema.parse(request.body));
  return reply.code(201).send({ request: result });
});

app.get("/api/v1/partner-requests/me", { preHandler: requireAuth }, async (request, reply) => reply.send({ requests: await partnerService.listForUser(request.authUser!.id) }));
app.get("/api/v1/admin/partner-requests", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (_request, reply) => reply.send({ requests: await partnerService.listForReview() }));
app.patch("/api/v1/admin/partners/:userId", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ partner: await partnerService.updatePartner((request.params as { userId: string }).userId, partnerUpdateSchema.parse(request.body)) }));
app.delete("/api/v1/admin/partners/:userId", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => { await partnerService.removePartner((request.params as { userId: string }).userId); return reply.code(204).send(); });
app.post("/api/v1/admin/partner-requests/:id/approve", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const result = await partnerService.approve((request.params as { id: string }).id, request.authUser!.id);
  return reply.send(result);
});
app.post("/api/v1/admin/partner-requests/:id/reject", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const body = rejectionSchema.parse(request.body);
  const result = await partnerService.reject((request.params as { id: string }).id, request.authUser!.id, body.rejectionReason);
  return reply.send({ request: result });
});

app.post("/api/v1/admin/packages", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const result = await packageService.create(createPackageSchema.parse(request.body), request.authUser!.role);
  return reply.code(201).send({ data: result });
});
app.patch("/api/v1/admin/packages/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const result = await packageService.update((request.params as { id: string }).id, updatePackageSchema.parse(request.body), request.authUser!.role);
  return reply.send({ data: result });
});
app.delete("/api/v1/admin/packages/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  await packageService.remove((request.params as { id: string }).id);
  return reply.code(204).send();
});
app.get("/api/v1/admin/packages", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const query = packageListQuerySchema.parse(request.query);
  return reply.send(await packageService.listAdmin({ ...query, status: query.status, type: query.type }, request.authUser!.role));
});
app.get("/api/v1/admin/packages/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await packageService.getAdmin((request.params as { id: string }).id, request.authUser!.role) }));
app.patch("/api/v1/admin/packages/:id/status", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const body = packageStatusSchema.parse(request.body);
  const result = await packageService.update((request.params as { id: string }).id, { status: body.status }, request.authUser!.role);
  return reply.send({ data: result });
});
app.get("/api/v1/packages", { preHandler: requireAuth }, async (request, reply) => {
  const query = packageListQuerySchema.pick({ page: true, limit: true, type: true }).parse(request.query);
  return reply.send(await packageService.listCustomer(query, request.authUser!.role));
});
app.get("/api/v1/packages/:id", { preHandler: requireAuth }, async (request, reply) => reply.send({ data: await packageService.getCustomer((request.params as { id: string }).id, request.authUser!.role) }));

app.get("/api/v1/hotels", { preHandler: requireAuth }, async (request, reply) => reply.send(await hotelService.list(hotelListQuerySchema.parse(request.query), request.authUser!.role)));
app.get("/api/v1/hotels/:id", { preHandler: requireAuth }, async (request, reply) => reply.send({ data: await hotelService.get((request.params as { id: string }).id, request.authUser!.role) }));
app.post("/api/v1/admin/hotels", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.code(201).send({ data: await hotelService.create(createHotelSchema.parse(request.body), request.authUser!.role) }));
app.get("/api/v1/admin/hotels", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send(await hotelService.list(hotelListQuerySchema.parse(request.query), request.authUser!.role, true)));
app.get("/api/v1/admin/hotels/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await hotelService.get((request.params as { id: string }).id, request.authUser!.role, true) }));
app.patch("/api/v1/admin/hotels/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await hotelService.update((request.params as { id: string }).id, updateHotelSchema.parse(request.body), request.authUser!.role) }));
app.delete("/api/v1/admin/hotels/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => { await hotelService.remove((request.params as { id: string }).id); return reply.code(204).send(); });

app.get("/api/v1/tickets", async (request, reply) => reply.send(await ticketService.listActive(ticketListQuerySchema.parse(request.query).category)));
app.get("/api/v1/admin/tickets", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (_request, reply) => reply.send(await ticketService.list()));
app.get("/api/v1/admin/tickets/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await ticketService.get((request.params as { id: string }).id) }));
app.post("/api/v1/admin/tickets", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.code(201).send({ data: await ticketService.create(createTicketSchema.parse(request.body)) }));
app.patch("/api/v1/admin/tickets/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await ticketService.update((request.params as { id: string }).id, updateTicketSchema.parse(request.body)) }));
app.delete("/api/v1/admin/tickets/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => { await ticketService.remove((request.params as { id: string }).id); return reply.code(204).send(); });

const idempotencyKey = (request: { headers: Record<string, unknown> }) => {
  const value = request.headers["idempotency-key"];
  if (typeof value !== "string" || value.trim().length < 16 || value.trim().length > 200) throw new AuthError("IDEMPOTENCY_KEY_REQUIRED", 400, "A valid Idempotency-Key header is required.");
  return value.trim();
};

app.post("/api/v1/bookings/package", { preHandler: [requireAuth, requireAnyRole(UserRole.CUSTOMER, UserRole.PARTNER)] }, async (request, reply) => {
  const result = await bookingService.createPackage(request.authUser!.id, request.authUser!.role, packageBookingSchema.parse(request.body), idempotencyKey(request));
  return reply.code(result.created ? 201 : 200).send({ data: result.booking });
});
app.post("/api/v1/bookings/ticket", { preHandler: [requireAuth, requireAnyRole(UserRole.CUSTOMER, UserRole.PARTNER, UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const result = await bookingService.createTicket(request.authUser!.id, request.authUser!.role, ticketBookingSchema.parse(request.body), idempotencyKey(request));
  return reply.code(result.created ? 201 : 200).send({ data: result.booking });
});
app.get("/api/v1/bookings/me", { preHandler: requireAuth }, async (request, reply) => {
  const query = bookingListQuerySchema.parse(request.query);
  return reply.send(await bookingService.listMine(request.authUser!.id, query));
});
app.get("/api/v1/bookings/:id", { preHandler: requireAuth }, async (request, reply) => reply.send({ data: await bookingService.getForUser((request.params as { id: string }).id, request.authUser!.id, request.authUser!.role) }));
app.get("/api/v1/admin/bookings", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send(await bookingService.listAdmin(bookingListQuerySchema.parse(request.query))));
app.get("/api/v1/admin/bookings/:id", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => reply.send({ data: await bookingService.getAdmin((request.params as { id: string }).id) }));
app.patch("/api/v1/admin/bookings/:id/status", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const result = await bookingService.updateStatus((request.params as { id: string }).id, bookingStatusSchema.parse(request.body).status);
  return reply.send({ data: result });
});
app.patch("/api/v1/admin/bookings/:id/voucher", { preHandler: [requireAuth, requireAnyRole(UserRole.ADMIN, UserRole.STAFF)] }, async (request, reply) => {
  const { ticketNumber, pnr } = bookingVoucherSchema.parse(request.body);
  const result = await bookingService.updateVoucher((request.params as { id: string }).id, ticketNumber, pnr);
  return reply.send({ data: result });
});

await app.listen({ port: config.port, host: "0.0.0.0" });