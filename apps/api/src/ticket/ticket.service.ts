import { Prisma, TicketCategory } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AuthError } from "../auth/auth.service.js";
import type { CreateTicketInput, UpdateTicketInput } from "./schemas.js";

const toDecimal = (value: string | number | undefined) => value === undefined ? undefined : new Prisma.Decimal(value);

const normalizeTicket = (record: any) => ({
  id: record.id,
  category: record.category,
  fromCity: record.fromCity,
  toCity: record.toCity,
  flightName: record.flightName,
  flightNumber: record.flightNumber,
  travelDate: record.travelDate.toISOString(),
  departureTime: record.departureTime,
  arrivalTime: record.arrivalTime,
  returnFlightNumber: record.returnFlightNumber,
  returnTravelDate: record.returnTravelDate?.toISOString() ?? null,
  returnDepartureTime: record.returnDepartureTime,
  returnArrivalTime: record.returnArrivalTime,
  durationDays: record.durationDays,
  baggageAllowance: record.baggageAllowance,
  totalSeats: record.totalSeats,
  availableSeats: record.availableSeats,
  planNumber: record.planNumber,
  currency: record.currency,
  b2cPrice: record.b2cPrice.toString(),
  b2bPrice: record.b2bPrice.toString(),
  travelDetails: record.travelDetails,
  status: record.status,
  createdAt: record.createdAt.toISOString(),
  updatedAt: record.updatedAt.toISOString(),
});

export class TicketService {
  async list() {
    const records = await prisma.ticket.findMany({
      orderBy: [{ travelDate: "asc" }, { createdAt: "desc" }],
    });
    return { data: records.map(normalizeTicket) };
  }

  async listActive(category?: TicketCategory) {
    const records = await prisma.ticket.findMany({
      where: { status: "ACTIVE", category },
      orderBy: [{ travelDate: "asc" }, { createdAt: "desc" }],
    });
    return { data: records.map(normalizeTicket) };
  }

  async get(id: string) {
    const record = await prisma.ticket.findUnique({ where: { id } });
    if (!record) throw new AuthError("TICKET_NOT_FOUND", 404, "Ticket not found.");
    return normalizeTicket(record);
  }

  async create(input: CreateTicketInput) {
    const record = await prisma.ticket.create({
      data: {
        category: input.category,
        fromCity: input.fromCity,
        toCity: input.toCity,
        flightName: input.flightName,
        flightNumber: input.flightNumber,
        travelDate: new Date(input.travelDate),
        departureTime: input.departureTime,
        arrivalTime: input.arrivalTime,
        returnFlightNumber: input.returnFlightNumber,
        returnTravelDate: input.returnTravelDate ? new Date(input.returnTravelDate) : undefined,
        returnDepartureTime: input.returnDepartureTime,
        returnArrivalTime: input.returnArrivalTime,
        durationDays: input.durationDays,
        baggageAllowance: input.baggageAllowance,
        totalSeats: input.totalSeats,
        availableSeats: input.availableSeats,
        planNumber: input.planNumber,
        currency: input.currency,
        b2cPrice: new Prisma.Decimal(input.b2cPrice),
        b2bPrice: new Prisma.Decimal(input.b2bPrice),
        travelDetails: input.travelDetails as Prisma.InputJsonValue | undefined,
        status: input.status ?? "ACTIVE",
      },
    });
    return normalizeTicket(record);
  }

  async update(id: string, input: UpdateTicketInput) {
    const record = await prisma.ticket.findUnique({ where: { id } });
    if (!record) throw new AuthError("TICKET_NOT_FOUND", 404, "Ticket not found.");

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        category: input.category,
        fromCity: input.fromCity,
        toCity: input.toCity,
        flightName: input.flightName,
        flightNumber: input.flightNumber,
        travelDate: input.travelDate ? new Date(input.travelDate) : undefined,
        departureTime: input.departureTime,
        arrivalTime: input.arrivalTime,
        returnFlightNumber: input.returnFlightNumber,
        returnTravelDate: input.returnTravelDate ? new Date(input.returnTravelDate) : undefined,
        returnDepartureTime: input.returnDepartureTime,
        returnArrivalTime: input.returnArrivalTime,
        durationDays: input.durationDays,
        baggageAllowance: input.baggageAllowance,
        totalSeats: input.totalSeats,
        availableSeats: input.availableSeats,
        planNumber: input.planNumber,
        currency: input.currency,
        b2cPrice: toDecimal(input.b2cPrice),
        b2bPrice: toDecimal(input.b2bPrice),
        travelDetails: input.travelDetails as Prisma.InputJsonValue | undefined,
        status: input.status,
      },
    });

    return normalizeTicket(updated);
  }

  async remove(id: string) {
    const record = await prisma.ticket.findUnique({ where: { id } });
    if (!record) throw new AuthError("TICKET_NOT_FOUND", 404, "Ticket not found.");
    await prisma.ticket.delete({ where: { id } });
  }
}

export const ticketService = new TicketService();
