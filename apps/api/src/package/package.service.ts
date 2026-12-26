import { PackageStatus, PackageType, Prisma, PricingAudience, UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AuthError } from "../auth/auth.service.js";
import type { CreatePackageInput, UpdatePackageInput } from "./schemas.js";

type PackageRecord = Prisma.PackageGetPayload<{ include: { pricing: true; media: true } }>;
type PricingInput = CreatePackageInput["pricing"];

const includePackage = { pricing: true, media: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }] } } satisfies Prisma.PackageInclude;

export const pricingAudienceForRole = (role: UserRole) => {
  if (role === UserRole.CUSTOMER) return [PricingAudience.B2C];
  if (role === UserRole.PARTNER) return [PricingAudience.B2B];
  return [PricingAudience.B2C, PricingAudience.B2B];
};

const toPricingDto = (record: PackageRecord, role: UserRole) => {
  const audiences = pricingAudienceForRole(role);
  const pricing = record.pricing.filter((item) => audiences.includes(item.audience));
  return pricing.reduce<Record<string, unknown>>((result, item) => {
    result[item.audience.toLowerCase()] = { adult: item.adultPrice.toString(), child: item.childPrice.toString(), infant: item.infantPrice.toString(), currency: item.currency };
    return result;
  }, {});
};

export const travelDetailsForRole = (details: Prisma.JsonValue | null, role: UserRole) => {
  if ((role !== UserRole.CUSTOMER && role !== UserRole.PARTNER) || details === null || typeof details !== "object" || Array.isArray(details)) return details;
  const packageDetails = details as Prisma.JsonObject;
  const hotelOptions = packageDetails.hotelOptions;
  if (!Array.isArray(hotelOptions)) return details;
  const audience = role === UserRole.PARTNER ? "b2b" : "b2c";
  return {
    ...packageDetails,
    hotelOptions: hotelOptions.map((option) => {
      if (option === null || typeof option !== "object" || Array.isArray(option)) return option;
      const hotelOption = option as Prisma.JsonObject;
      const roomRates = hotelOption.roomRates;
      if (roomRates === null || typeof roomRates !== "object" || Array.isArray(roomRates)) return option;
      const audienceRates = (roomRates as Prisma.JsonObject)[audience];
      return { ...hotelOption, roomRates: audienceRates === undefined ? {} : { [audience]: audienceRates } };
    }),
  };
};

export const toPackageDto = (record: PackageRecord, role: UserRole) => ({
  id: record.id,
  slug: record.slug,
  name: record.name,
  packageType: record.packageType,
  destination: record.destination,
  durationDays: record.durationDays,
  startDate: record.startDate,
  endDate: record.endDate,
  daysInMakkah: record.daysInMakkah,
  daysInMadinah: record.daysInMadinah,
  makkahHotel: record.makkahHotel,
  madinahHotel: record.madinahHotel,
  description: record.description,
  travelDetails: travelDetailsForRole(record.travelDetails, role),
  status: record.status,
  featured: record.featured,
  media: record.media.map((item) => ({ id: item.id, type: item.type, url: item.url, altText: item.altText, sortOrder: item.sortOrder, isCover: item.isCover })),
  pricing: toPricingDto(record, role),
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const toDate = (value?: string | null) => value ? new Date(value) : null;
const decimal = (value: string) => new Prisma.Decimal(value);

const pricingData = (pricing: PricingInput, currency: string) => [
  { audience: PricingAudience.B2C, adultPrice: decimal(pricing.b2c.adult), childPrice: decimal(pricing.b2c.child), infantPrice: decimal(pricing.b2c.infant), currency },
  { audience: PricingAudience.B2B, adultPrice: decimal(pricing.b2b.adult), childPrice: decimal(pricing.b2b.child), infantPrice: decimal(pricing.b2b.infant), currency },
];

const ensureCompletePricing = (record: PackageRecord) => {
  if (record.pricing.length !== 2 || !record.pricing.some((item) => item.audience === PricingAudience.B2C) || !record.pricing.some((item) => item.audience === PricingAudience.B2B)) throw new AuthError("PACKAGE_PRICING_INCOMPLETE", 409, "The package must have exactly one B2C and one B2B pricing record.");
};

const ensureActivatable = (record: PackageRecord) => {
  ensureCompletePricing(record);
  if (!record.name || !record.destination || record.durationDays <= 0) throw new AuthError("PACKAGE_NOT_READY", 409, "The package is missing required active data.");
};

const ensurePackageConsistency = (record: PackageRecord) => {
  if (record.startDate && record.endDate && Math.round((record.endDate.getTime() - record.startDate.getTime()) / 86400000) + 1 !== record.durationDays) throw new AuthError("PACKAGE_DATE_DURATION_MISMATCH", 400, "Duration must match the inclusive date range.");
  if (record.packageType === PackageType.UMRAH && record.daysInMakkah !== null && record.daysInMadinah !== null && record.daysInMakkah + record.daysInMadinah !== record.durationDays) throw new AuthError("PACKAGE_UMRAH_DURATION_MISMATCH", 400, "Makkah and Madinah days must add up to duration.");
  const currencies = new Set(record.pricing.map((item) => item.currency));
  if (currencies.size > 1) throw new AuthError("PACKAGE_CURRENCY_MISMATCH", 400, "B2C and B2B pricing must use the same currency.");
};

export class PackageService {
  async create(input: CreatePackageInput, role: UserRole) {
    try {
      const record = await prisma.$transaction(async (transaction) => {
        const created = await transaction.package.create({
          data: {
            slug: input.slug,
            name: input.name,
            packageType: input.packageType,
            destination: input.destination,
            durationDays: input.durationDays,
            startDate: toDate(input.startDate),
            endDate: toDate(input.endDate),
            daysInMakkah: input.daysInMakkah,
            daysInMadinah: input.daysInMadinah,
            makkahHotel: input.makkahHotel,
            madinahHotel: input.madinahHotel,
            description: input.description,
            travelDetails: input.travelDetails as Prisma.InputJsonValue | undefined,
            status: input.status,
            featured: input.featured,
            pricing: { create: pricingData(input.pricing, input.currency) },
            media: { create: input.media },
          },
          include: includePackage,
        });
        ensurePackageConsistency(created);
        if (created.status === PackageStatus.ACTIVE) ensureActivatable(created);
        return created;
      });
      return toPackageDto(record, role);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new AuthError("PACKAGE_SLUG_CONFLICT", 409, "A package with this slug already exists.");
      throw error;
    }
  }

  async update(id: string, input: UpdatePackageInput, role: UserRole) {
    try {
      const record = await prisma.$transaction(async (transaction) => {
        const current = await transaction.package.findUnique({ where: { id }, include: includePackage });
        if (!current) throw new AuthError("PACKAGE_NOT_FOUND", 404, "Package not found.");
        ensureCompletePricing(current);

        const updated = await transaction.package.update({
          where: { id },
          data: {
            slug: input.slug,
            name: input.name,
            packageType: input.packageType,
            destination: input.destination,
            durationDays: input.durationDays,
            startDate: input.startDate === undefined ? undefined : toDate(input.startDate),
            endDate: input.endDate === undefined ? undefined : toDate(input.endDate),
            daysInMakkah: input.daysInMakkah,
            daysInMadinah: input.daysInMadinah,
            makkahHotel: input.makkahHotel,
            madinahHotel: input.madinahHotel,
            description: input.description,
            travelDetails: input.travelDetails as Prisma.InputJsonValue | undefined,
            status: input.status,
            featured: input.featured,
          },
          include: includePackage,
        });

        if (input.pricing || input.currency) {
          if (!input.pricing) throw new AuthError("PACKAGE_PRICING_REQUIRED", 400, "Both B2C and B2B pricing are required when changing currency.");
          const currency = input.currency ?? current.pricing[0]?.currency;
          if (!currency) throw new AuthError("PACKAGE_PRICING_INCOMPLETE", 409, "The package pricing currency is missing.");
          for (const existing of current.pricing) {
            const next = existing.audience === PricingAudience.B2C ? input.pricing.b2c : input.pricing.b2b;
            await transaction.packagePricing.update({ where: { id: existing.id }, data: { adultPrice: decimal(next.adult), childPrice: decimal(next.child), infantPrice: decimal(next.infant), currency } });
          }
        }
        if (input.media) {
          await transaction.packageMedia.deleteMany({ where: { packageId: id } });
          if (input.media.length) await transaction.packageMedia.createMany({ data: input.media.map((item) => ({ ...item, packageId: id })) });
        }

        const result = await transaction.package.findUniqueOrThrow({ where: { id }, include: includePackage });
        ensurePackageConsistency(result);
        if (result.status === PackageStatus.ACTIVE) ensureActivatable(result);
        return result;
      });
      return toPackageDto(record, role);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new AuthError("PACKAGE_SLUG_CONFLICT", 409, "A package with this slug already exists.");
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await prisma.package.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") throw new AuthError("PACKAGE_NOT_FOUND", 404, "Package not found.");
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") throw new AuthError("PACKAGE_HAS_BOOKINGS", 409, "This package cannot be deleted because it has bookings.");
      throw error;
    }
  }

  async listAdmin(query: { page: number; limit: number; status?: PackageStatus; type?: PackageType; featured?: boolean; search?: string }, role: UserRole) {
    const where: Prisma.PackageWhereInput = {
      status: query.status,
      packageType: query.type,
      featured: query.featured,
      OR: query.search ? [{ name: { contains: query.search, mode: "insensitive" } }, { slug: { contains: query.search, mode: "insensitive" } }, { destination: { contains: query.search, mode: "insensitive" } }] : undefined,
    };
    const [total, records] = await Promise.all([
      prisma.package.count({ where }),
      prisma.package.findMany({ where, include: includePackage, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (query.page - 1) * query.limit, take: query.limit }),
    ]);
    return { data: records.map((record) => toPackageDto(record, role)), pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
  }

  async getAdmin(id: string, role: UserRole) {
    const record = await prisma.package.findUnique({ where: { id }, include: includePackage });
    if (!record) throw new AuthError("PACKAGE_NOT_FOUND", 404, "Package not found.");
    return toPackageDto(record, role);
  }

  async listCustomer(query: { page: number; limit: number; type?: PackageType }, role: UserRole) {
    const where = { status: PackageStatus.ACTIVE, packageType: query.type };
    const [total, records] = await Promise.all([
      prisma.package.count({ where }),
      prisma.package.findMany({ where, include: includePackage, orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { id: "desc" }], skip: (query.page - 1) * query.limit, take: query.limit }),
    ]);
    return { data: records.map((record) => toPackageDto(record, role)), pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
  }

  async getCustomer(id: string, role: UserRole) {
    const record = await prisma.package.findFirst({ where: { id, status: PackageStatus.ACTIVE }, include: includePackage });
    if (!record) throw new AuthError("PACKAGE_NOT_FOUND", 404, "Package not found.");
    return toPackageDto(record, role);
  }
}

export const packageService = new PackageService();
