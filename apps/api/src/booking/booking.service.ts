import { type PackageBookingInput, type PassengerInput, type TicketBookingInput } from "./schemas.js";
import { BookingStatus, BookingType, PackageBookingStatus, PackageStatus, PassengerType, Prisma, UserRole } from "@prisma/client";
import { createCipheriv, hkdfSync, randomBytes } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { AuthError } from "../auth/auth.service.js";
import { config } from "../config.js";
import { pricingAudienceForRole } from "../package/package.service.js";
import { type BookingNotificationPayload, type BookingNotificationService, WhatsAppBookingNotifier } from "./booking-notification.service.js";

const includeBooking = {
  user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true } },
  package: { select: { id: true, name: true, slug: true, destination: true } },
  ticket: { select: { id: true, category: true, fromCity: true, toCity: true, flightName: true, flightNumber: true, travelDate: true, returnFlightNumber: true, returnTravelDate: true, departureTime: true, arrivalTime: true, returnDepartureTime: true, returnArrivalTime: true, durationDays: true, baggageAllowance: true, planNumber: true, travelDetails: true } },
  passengers: { include: { passenger: { select: { id: true, firstName: true, lastName: true, passengerType: true, gender: true, nationality: true } } } },
} satisfies Prisma.BookingInclude;

type BookingRecord = Prisma.BookingGetPayload<{ include: typeof includeBooking }>;

const statusTransitions: Record<BookingStatus, BookingStatus[]> = {
  PENDING: [BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  CONFIRMED: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.CANCELLED],
  CANCELLED: [BookingStatus.CANCELLED],
  COMPLETED: [BookingStatus.COMPLETED],
};

const toBookingDto = (record: BookingRecord) => ({
  id: record.id,
  type: record.type,
  status: record.status,
  packageStatus: record.packageStatus,
  ticketNumber: record.ticketNumber,
  pnr: record.pnr,
  currency: record.currency,
  totalAmount: record.totalAmount?.toString() ?? null,
  notes: record.notes,
  customer: { id: record.user.id, role: record.user.role, name: record.contactName ?? `${record.user.firstName} ${record.user.lastName}`, email: record.contactEmail ?? record.user.email, phone: record.contactPhone ?? record.user.phone },
  package: record.package,
  ticket: record.ticket,
  passengers: record.passengers.map(({ passenger }) => ({ id: passenger.id, firstName: passenger.firstName, lastName: passenger.lastName, type: passenger.passengerType, gender: passenger.gender, nationality: passenger.nationality })),
  passengerCount: record.passengers.length || (record.adultCount ?? 0) + (record.childCount ?? 0),
  adultCount: record.adultCount ?? record.passengers.filter(({ passenger }) => passenger.passengerType === PassengerType.ADULT).length,
  childCount: record.childCount ?? record.passengers.filter(({ passenger }) => passenger.passengerType === PassengerType.CHILD).length,
  infantCount: record.passengers.filter(({ passenger }) => passenger.passengerType === PassengerType.INFANT).length,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const audienceFor = (role: UserRole) => {
  const audience = pricingAudienceForRole(role);
  if (audience.length !== 1) throw new AuthError("BOOKING_ROLE_NOT_ALLOWED", 403, "This account cannot create a customer booking request.");
  return audience[0];
};

const idempotencyConflict = () => new AuthError("IDEMPOTENCY_CONFLICT", 409, "This booking request key belongs to another booking.");

const encryptPassportNumber = (passportNumber: string) => {
  const key = Buffer.from(hkdfSync("sha256", config.accessSecret(), "qafla-passport", "passenger-passport-v1", 32));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(passportNumber, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
};

const createPassengers = async (transaction: Prisma.TransactionClient, customerId: string, bookingId: string, passengers: PassengerInput[]) => {
  for (const input of passengers) {
    const passenger = await transaction.passenger.create({
      data: {
        customerId,
        firstName: input.firstName,
        lastName: input.lastName,
        passengerType: input.type as PassengerType,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
        gender: input.gender,
        nationality: input.nationality,
        passportNumberEncrypted: input.passportNumber ? encryptPassportNumber(input.passportNumber) : null,
        passportExpiry: input.passportExpiry ? new Date(input.passportExpiry) : null,
        documentMetadata: {
          ...(input.title ? { title: input.title } : {}),
          ...(input.passportIssuedAt ? { passportIssuedAt: input.passportIssuedAt } : {}),
        },
      },
      select: { id: true },
    });
    await transaction.bookingPassenger.create({ data: { bookingId, passengerId: passenger.id } });
  }
};

export class BookingService {
  constructor(private readonly notifier: BookingNotificationService = new WhatsAppBookingNotifier()) {}

  async createPackage(userId: string, role: UserRole, input: PackageBookingInput, idempotencyKey: string) {
    const existing = await this.findIdempotent(idempotencyKey, userId);
    if (existing) return { booking: toBookingDto(existing), created: false };
    const audience = audienceFor(role);

    try {
      const booking = await prisma.$transaction(async (transaction) => {
        const user = await transaction.user.findUnique({ where: { id: userId }, include: { customer: true } });
        if (!user) throw new AuthError("CUSTOMER_PROFILE_REQUIRED", 409, "A customer profile is required to create a booking.");
        const customer = user.customer ?? await transaction.customer.create({ data: { userId } });
        const packageRecord = await transaction.package.findFirst({ where: { id: input.packageId, status: PackageStatus.ACTIVE }, include: { pricing: true } });
        if (!packageRecord) throw new AuthError("PACKAGE_NOT_AVAILABLE", 409, "This package is no longer available.");
        const pricing = packageRecord.pricing.find((item) => item.audience === audience);
        if (!pricing || packageRecord.pricing.length !== 2) throw new AuthError("PACKAGE_PRICING_INCOMPLETE", 409, "This package cannot accept bookings yet.");

        const totalAmount = input.passengers.reduce((total, passenger) => {
          const price = passenger.type === PassengerType.ADULT ? pricing.adultPrice : passenger.type === PassengerType.CHILD ? pricing.childPrice : pricing.infantPrice;
          return total.add(price);
        }, new Prisma.Decimal(0));
        const booking = await transaction.booking.create({ data: { userId, packageId: packageRecord.id, type: BookingType.PACKAGE, status: BookingStatus.PENDING, packageStatus: PackageBookingStatus.PENDING, currency: pricing.currency, totalAmount, notes: input.notes, contactName: input.contactName, contactEmail: input.contactEmail, contactPhone: input.contactPhone, adultCount: input.passengers.filter((passenger) => passenger.type === PassengerType.ADULT).length, childCount: input.passengers.filter((passenger) => passenger.type === PassengerType.CHILD).length, idempotencyKey }, include: includeBooking });
        await createPassengers(transaction, customer.id, booking.id, input.passengers);
        return transaction.booking.findUniqueOrThrow({ where: { id: booking.id }, include: includeBooking });
      });
      await this.notify(booking, input.notes);
      return { booking: toBookingDto(booking), created: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const duplicate = await this.findIdempotent(idempotencyKey, userId);
        if (duplicate) return { booking: toBookingDto(duplicate), created: false };
        throw idempotencyConflict();
      }
      throw error;
    }
  }

  async createTicket(userId: string, role: UserRole, input: TicketBookingInput, idempotencyKey: string) {
    const existing = await this.findIdempotent(idempotencyKey, userId);
    if (existing) return { booking: toBookingDto(existing), created: false };
    const audience = role === UserRole.PARTNER ? "B2B" : "B2C";

    try {
      const booking = await prisma.$transaction(async (transaction) => {
        const ticket = await transaction.ticket.findFirst({ where: { id: input.ticketId, status: "ACTIVE" } });
        if (!ticket) throw new AuthError("TICKET_NOT_AVAILABLE", 409, "This ticket is no longer available.");
        if (input.roomType && ticket.category !== "UMRAH_PACKAGE") throw new AuthError("TICKET_ROOM_RATE_NOT_AVAILABLE", 400, "Room-based booking is only available for Umrah packages.");
        const travelDetails = ticket.travelDetails as { hotelOptions?: Array<{ code?: string | null; makkahHotel?: string | null; madinahHotel?: string | null; sharing?: string | null; quint?: string | null; quad?: string | null; triple?: string | null; double?: string | null }> } | null;
        const hotelOption = input.hotelOptionIndex === undefined ? undefined : travelDetails?.hotelOptions?.[input.hotelOptionIndex];
        const selectedRoomPrice = input.roomType ? hotelOption?.[input.roomType] : undefined;
        if (input.roomType && (selectedRoomPrice === undefined || selectedRoomPrice === null)) throw new AuthError("TICKET_ROOM_RATE_NOT_AVAILABLE", 409, "This Umrah package room rate is no longer available.");
        const passengerCount = input.adults + input.children;
        if (ticket.availableSeats !== null) {
          const reservation = await transaction.ticket.updateMany({
            where: { id: ticket.id, status: "ACTIVE", availableSeats: { gte: passengerCount } },
            data: { availableSeats: { decrement: passengerCount } },
          });
          if (reservation.count !== 1) throw new AuthError("TICKET_SEATS_UNAVAILABLE", 409, "There are not enough seats remaining for this booking.");
        }
        const unitPrice = input.roomType
          ? new Prisma.Decimal(selectedRoomPrice!)
          : audience === "B2B" ? ticket.b2bPrice : ticket.b2cPrice;
        const roomNote = input.roomType && hotelOption
          ? `Umrah package room booking: ${input.roomType}; hotel option ${input.hotelOptionIndex! + 1}; plan ${hotelOption.code ?? ticket.planNumber}; Makkah hotel ${hotelOption.makkahHotel ?? "on request"}; Madinah hotel ${hotelOption.madinahHotel ?? "on request"}.`
          : undefined;
        const user = await transaction.user.findUnique({ where: { id: userId }, include: { customer: true } });
        if (!user) throw new AuthError("CUSTOMER_PROFILE_REQUIRED", 409, "A customer profile is required to create a booking.");
        const customer = user.customer ?? (input.passengers ? await transaction.customer.create({ data: { userId } }) : undefined);
        const booking = await transaction.booking.create({
          data: {
            userId,
            ticketId: ticket.id,
            type: BookingType.TICKET,
            status: BookingStatus.PENDING,
            currency: ticket.currency,
            totalAmount: unitPrice.mul(passengerCount),
            notes: [roomNote, input.notes].filter(Boolean).join("\n") || undefined,
            contactName: input.contactName,
            contactEmail: input.contactEmail,
            contactPhone: input.contactPhone ?? user.phone,
            adultCount: input.adults,
            childCount: input.children,
            idempotencyKey,
          },
          include: includeBooking,
        });
        if (customer && input.passengers) {
          await createPassengers(transaction, customer.id, booking.id, input.passengers);
          return transaction.booking.findUniqueOrThrow({ where: { id: booking.id }, include: includeBooking });
        }
        return booking;
      });
      await this.notify(booking, input.notes);
      return { booking: toBookingDto(booking), created: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const duplicate = await this.findIdempotent(idempotencyKey, userId);
        if (duplicate) return { booking: toBookingDto(duplicate), created: false };
        throw idempotencyConflict();
      }
      throw error;
    }
  }

  async listMine(userId: string, query: { page: number; limit: number; status?: BookingStatus; type?: BookingType }) {
    const where = { userId, status: query.status, type: query.type };
    const [total, records] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.findMany({ where, include: includeBooking, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (query.page - 1) * query.limit, take: query.limit }),
    ]);
    return { data: records.map(toBookingDto), pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
  }

  async getForUser(id: string, userId: string, role: UserRole) {
    const record = await prisma.booking.findUnique({ where: { id }, include: includeBooking });
    const isStaffOrAdmin = role === UserRole.ADMIN || role === UserRole.STAFF;
    if (!record || (!isStaffOrAdmin && record.userId !== userId)) throw new AuthError("BOOKING_NOT_FOUND", 404, "Booking not found.");
    return toBookingDto(record);
  }

  async listAdmin(query: { page: number; limit: number; status?: BookingStatus; type?: BookingType; search?: string }) {
    const where: Prisma.BookingWhereInput = { status: query.status, type: query.type, OR: query.search ? [{ id: { equals: query.search } }, { user: { email: { contains: query.search, mode: "insensitive" } } }, { user: { firstName: { contains: query.search, mode: "insensitive" } } }, { user: { lastName: { contains: query.search, mode: "insensitive" } } }, { package: { name: { contains: query.search, mode: "insensitive" } } }] : undefined };
    const [total, records] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.findMany({ where, include: includeBooking, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (query.page - 1) * query.limit, take: query.limit }),
    ]);
    return { data: records.map(toBookingDto), pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
  }

  async getAdmin(id: string) {
    const record = await prisma.booking.findUnique({ where: { id }, include: includeBooking });
    if (!record) throw new AuthError("BOOKING_NOT_FOUND", 404, "Booking not found.");
    return toBookingDto(record);
  }

  async updateStatus(id: string, status: BookingStatus) {
    return prisma.$transaction(async (transaction) => {
      const current = await transaction.booking.findUnique({ where: { id }, include: { passengers: true }, });
      if (!current) throw new AuthError("BOOKING_NOT_FOUND", 404, "Booking not found.");
      if (!statusTransitions[current.status].includes(status)) throw new AuthError("INVALID_BOOKING_TRANSITION", 409, "This booking status transition is not allowed.");
      if (current.type === BookingType.TICKET && status === BookingStatus.CANCELLED && current.status !== BookingStatus.CANCELLED && current.ticketId) {
        const ticket = await transaction.ticket.findUnique({ where: { id: current.ticketId }, select: { totalSeats: true, availableSeats: true } });
        if (ticket?.totalSeats !== null && ticket?.totalSeats !== undefined && ticket.availableSeats !== null) {
          const seatsToRestore = (current.adultCount ?? 0) + (current.childCount ?? 0);
          await transaction.ticket.update({
            where: { id: current.ticketId },
            data: { availableSeats: Math.min(ticket.totalSeats, ticket.availableSeats + seatsToRestore) },
          });
        }
      }
      const data = { status, ...(current.type === BookingType.PACKAGE ? { packageStatus: status as PackageBookingStatus } : {}) };
      const record = await transaction.booking.update({ where: { id }, data, include: includeBooking });
      return toBookingDto(record);
    });
  }

  async updateVoucher(id: string, ticketNumber: string | null, pnr: string | null) {
    const current = await prisma.booking.findUnique({ where: { id }, select: { id: true } });
    if (!current) throw new AuthError("BOOKING_NOT_FOUND", 404, "Booking not found.");
    const record = await prisma.booking.update({ where: { id }, data: { ticketNumber, pnr }, include: includeBooking });
    return toBookingDto(record);
  }

  private async findIdempotent(idempotencyKey: string, userId: string) {
    const record = await prisma.booking.findUnique({ where: { idempotencyKey }, include: includeBooking });
    if (record && record.userId !== userId) throw idempotencyConflict();
    return record;
  }

  private async notify(record: BookingRecord, notes?: string) {
    const ticketSummary = record.ticket ? [
      `${record.ticket.fromCity} to ${record.ticket.toCity} - ${record.ticket.flightName} (${record.ticket.flightNumber})`,
      `Travel date: ${record.ticket.travelDate.toISOString().slice(0, 10)}`,
      record.ticket.departureTime ? `Departure: ${record.ticket.departureTime}` : null,
      record.ticket.arrivalTime ? `Arrival: ${record.ticket.arrivalTime}` : null,
      record.ticket.returnFlightNumber ? `Return: ${record.ticket.returnFlightNumber}${record.ticket.returnTravelDate ? ` on ${record.ticket.returnTravelDate.toISOString().slice(0, 10)}` : ""}` : null,
      record.ticket.returnDepartureTime ? `Return departure: ${record.ticket.returnDepartureTime}` : null,
      record.ticket.returnArrivalTime ? `Return arrival: ${record.ticket.returnArrivalTime}` : null,
      record.ticket.durationDays ? `Duration: ${record.ticket.durationDays} days` : null,
      record.ticket.baggageAllowance ? `Baggage: ${record.ticket.baggageAllowance}` : null,
      record.ticket.category === "UMRAH_PACKAGE" ? `Plan: ${record.ticket.planNumber}` : null,
    ].filter((line): line is string => Boolean(line)).join(" | ") : undefined;
    const payload: BookingNotificationPayload = { bookingId: record.id, customerName: record.contactName ?? `${record.user.firstName} ${record.user.lastName}`, phone: record.contactPhone ?? record.user.phone, email: record.contactEmail ?? record.user.email, service: record.type, summary: record.package ? `${record.package.name} - ${record.package.destination}` : ticketSummary ?? "Booking", passengerCount: record.passengers.length || (record.adultCount ?? 0) + (record.childCount ?? 0), passengerDetails: record.passengers.map(({ passenger }) => `${passenger.firstName} ${passenger.lastName} (${passenger.passengerType})`).join(", "), totalAmount: record.totalAmount?.toString() ?? null, currency: record.currency, notes, createdAt: record.createdAt };
    try {
      await this.notifier.notifyAdmin(payload);
    } catch (error) {
      console.warn("Booking notification could not be queued", { bookingId: record.id, error });
    }
  }
}

export const bookingService = new BookingService();
