import { HotelStatus, Prisma, UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AuthError } from "../auth/auth.service.js";
import type { CreateHotelInput, UpdateHotelInput } from "./schemas.js";

const includeHotel = { media: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }] } } satisfies Prisma.HotelInclude;
type HotelRecord = Prisma.HotelGetPayload<{ include: typeof includeHotel }>;

const toDto = (record: HotelRecord, role: UserRole) => ({
  id: record.id, slug: record.slug, name: record.name, city: record.city, country: record.country, address: record.address, stars: record.stars,
  description: record.description, nightlyPrice: (role === UserRole.PARTNER ? record.partnerPrice : record.nightlyPrice).toString(), partnerPrice: role === UserRole.ADMIN || role === UserRole.STAFF ? record.partnerPrice.toString() : undefined,
  currency: record.currency, status: record.status, featured: record.featured, media: record.media,
});

const dataFor = (input: CreateHotelInput | UpdateHotelInput) => ({ ...input, nightlyPrice: input.nightlyPrice === undefined ? undefined : new Prisma.Decimal(input.nightlyPrice), partnerPrice: input.partnerPrice === undefined ? undefined : new Prisma.Decimal(input.partnerPrice), media: undefined });

export class HotelService {
  async list(query: { page: number; limit: number; search?: string }, role: UserRole, admin = false) {
    const where: Prisma.HotelWhereInput = { status: admin ? undefined : HotelStatus.ACTIVE, OR: query.search ? [{ name: { contains: query.search, mode: "insensitive" } }, { city: { contains: query.search, mode: "insensitive" } }, { country: { contains: query.search, mode: "insensitive" } }] : undefined };
    const [total, records] = await Promise.all([prisma.hotel.count({ where }), prisma.hotel.findMany({ where, include: includeHotel, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], skip: (query.page - 1) * query.limit, take: query.limit })]);
    return { data: records.map((record) => toDto(record, role)), pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
  }

  async get(id: string, role: UserRole, admin = false) {
    const record = await prisma.hotel.findFirst({ where: { id, ...(admin ? {} : { status: HotelStatus.ACTIVE }) }, include: includeHotel });
    if (!record) throw new AuthError("HOTEL_NOT_FOUND", 404, "Hotel not found.");
    return toDto(record, role);
  }

  async create(input: CreateHotelInput, role: UserRole) {
    const record = await prisma.hotel.create({ data: { ...dataFor(input), media: { create: input.media } } as Prisma.HotelCreateInput, include: includeHotel });
    return toDto(record, role);
  }

  async update(id: string, input: UpdateHotelInput, role: UserRole) {
    const record = await prisma.hotel.update({ where: { id }, data: dataFor(input) as Prisma.HotelUpdateInput, include: includeHotel });
    if (input.media) { await prisma.hotelMedia.deleteMany({ where: { hotelId: id } }); await prisma.hotelMedia.createMany({ data: input.media.map((item) => ({ ...item, hotelId: id })) }); }
    return toDto(await prisma.hotel.findUniqueOrThrow({ where: { id }, include: includeHotel }), role);
  }

  async remove(id: string) { await prisma.hotel.delete({ where: { id } }); }
}

export const hotelService = new HotelService();