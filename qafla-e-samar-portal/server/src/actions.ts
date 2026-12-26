import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import { seedHotels, seedPackages, seedTickets } from "./catalog-seed";

const optText = (max: number) => z.string().trim().max(max).optional().nullable();
const optNum = z.number().min(0).max(100_000_000).optional().nullable();
const optInt = z.number().int().min(0).max(100_000).optional().nullable();
const pin = z.string().min(4).max(64);
const phoneField = z.string().trim().min(7).max(30)
  .refine((v) => { const d = v.replace(/\D/g, ""); return d.length >= 10 && d.length <= 15; },
    "Enter a valid phone/WhatsApp number with country code.");
const optEmail = z.string().trim().max(160).email("Enter a valid email address.").optional().nullable()
  .or(z.literal(""));

function ref(prefix: string) {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${s}`;
}
const digits = (v: string) => v.replace(/\D/g, "");
const phoneKey = (v: string) => digits(v).slice(-10);

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`qafla:${text}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function hashSecret(text: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(text), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120_000, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${hex(salt.buffer as ArrayBuffer)}$${hex(bits)}`;
}
async function verifySecret(text: string, stored: string) {
  if (!stored.startsWith("pbkdf2$")) return (await sha256(text)) === stored;
  const [, saltHex = "", expected = ""] = stored.split("$");
  const salt = new Uint8Array(saltHex.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? []);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(text), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120_000, hash: "SHA-256" }, key, 256);
  return hex(bits) === expected;
}
async function getSetting(ctx: Ctx, key: string) {
  const db = ctx.db<typeof schema>();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return row?.value ?? null;
}
async function setSetting(ctx: Ctx, key: string, value: string) {
  const db = ctx.db<typeof schema>();
  const existing = await getSetting(ctx, key);
  if (existing === null) await db.insert(schema.settings).values({ key, value });
  else await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, key));
}
async function clearSetting(ctx: Ctx, key: string) {
  const db = ctx.db<typeof schema>();
  await db.delete(schema.settings).where(eq(schema.settings.key, key));
}
/* Brute-force throttle: 5 failed attempts lock the gate for 15 minutes. */
async function checkLock(ctx: Ctx, gate: string) {
  const until = Number(await getSetting(ctx, `${gate}_lock_until`) ?? 0);
  if (until > Date.now()) {
    const mins = Math.max(1, Math.ceil((until - Date.now()) / 60000));
    throw new Error(`Too many failed attempts. Try again in ${mins} minute(s).`);
  }
}
async function recordFailure(ctx: Ctx, gate: string) {
  const count = Number(await getSetting(ctx, `${gate}_fail_count`) ?? 0) + 1;
  if (count >= 5) {
    await setSetting(ctx, `${gate}_lock_until`, String(Date.now() + 15 * 60_000));
    await clearSetting(ctx, `${gate}_fail_count`);
  } else {
    await setSetting(ctx, `${gate}_fail_count`, String(count));
  }
}
async function clearFailures(ctx: Ctx, gate: string) {
  await clearSetting(ctx, `${gate}_fail_count`);
  await clearSetting(ctx, `${gate}_lock_until`);
}
async function storedPinHash(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "admin_pin_hash"));
  return row?.value ?? null;
}
async function requireAdmin(ctx: Ctx, pinValue: string) {
  const hash = await storedPinHash(ctx);
  if (!hash) throw new Error("Admin PIN is not set yet. The portal owner sets it on first open.");
  await checkLock(ctx, "admin");
  if (!(await verifySecret(pinValue, hash))) {
    await recordFailure(ctx, "admin");
    throw new Error("Wrong admin PIN.");
  }
  await clearFailures(ctx, "admin");
}

const pkgOut = z.object({
  id: z.number(), name: z.string(), packageType: z.string(), destination: z.string(),
  durationDays: z.number(), startDate: z.string().nullable(), endDate: z.string().nullable(),
  daysMakkah: z.number().nullable(), daysMadinah: z.number().nullable(),
  makkahHotel: z.string().nullable(), madinahHotel: z.string().nullable(),
  description: z.string().nullable(), inclusions: z.string().nullable(), currency: z.string(),
  b2cAdult: z.number().nullable(), b2cChild: z.number().nullable(), b2cInfant: z.number().nullable(),
  b2bAdult: z.number().nullable(), b2bChild: z.number().nullable(), b2bInfant: z.number().nullable(),
  roomSharing: z.number().nullable(), roomQuint: z.number().nullable(), roomQuad: z.number().nullable(),
  roomTriple: z.number().nullable(), roomDouble: z.number().nullable(),
  status: z.string(), featured: z.number(),
});
const hotelOut = z.object({
  id: z.number(), name: z.string(), city: z.string(), country: z.string(),
  address: z.string().nullable(), stars: z.number().nullable(), description: z.string().nullable(),
  distanceNote: z.string().nullable(), currency: z.string(),
  nightlyPrice: z.number().nullable(), partnerPrice: z.number().nullable(),
  status: z.string(), featured: z.number(),
});
const ticketOut = z.object({
  id: z.number(), category: z.string(), fromCity: z.string(), toCity: z.string(),
  airline: z.string(), flightNumber: z.string().nullable(), travelDate: z.string().nullable(),
  departureTime: z.string().nullable(), arrivalTime: z.string().nullable(),
  returnFlightNumber: z.string().nullable(), returnDate: z.string().nullable(),
  baggage: z.string().nullable(), totalSeats: z.number().nullable(), availableSeats: z.number().nullable(),
  planNumber: z.string().nullable(), currency: z.string(),
  b2cPrice: z.number().nullable(), b2bPrice: z.number().nullable(),
  notes: z.string().nullable(), status: z.string(),
});
const bookingOut = z.object({
  id: z.number(), reference: z.string(), kind: z.string(), itemId: z.number().nullable(),
  itemTitle: z.string(), audience: z.string(), contactName: z.string(), contactPhone: z.string(),
  contactEmail: z.string().nullable(), city: z.string().nullable(), travelDate: z.string().nullable(),
  adults: z.number(), children: z.number(), infants: z.number(), roomType: z.string().nullable(),
  notes: z.string().nullable(), status: z.string(), adminNote: z.string().nullable(), createdAt: z.string(),
});
const partnerReqOut = z.object({
  id: z.number(), reference: z.string(), businessName: z.string(), businessType: z.string(),
  contactName: z.string(), phone: z.string(), email: z.string().nullable(), city: z.string(),
  message: z.string().nullable(), status: z.string(), hasAccessCode: z.boolean(), createdAt: z.string(),
});
const messageOut = z.object({
  id: z.number(), reference: z.string(), name: z.string(), phone: z.string(),
  email: z.string().nullable(), subject: z.string(), message: z.string(), status: z.string(), createdAt: z.string(),
});

type PkgRow = typeof schema.packages.$inferSelect;
const pubPkg = (p: PkgRow) => ({ ...p, b2bAdult: null, b2bChild: null, b2bInfant: null, createdAt: undefined, updatedAt: undefined });
const fullPkg = (p: PkgRow) => ({ ...p, createdAt: undefined, updatedAt: undefined });
type HotelRow = typeof schema.hotels.$inferSelect;
const pubHotel = (h: HotelRow) => ({ ...h, partnerPrice: null, createdAt: undefined, updatedAt: undefined });
const fullHotel = (h: HotelRow) => ({ ...h, createdAt: undefined, updatedAt: undefined });
type TicketRow = typeof schema.tickets.$inferSelect;
const pubTicket = (t: TicketRow) => ({ ...t, b2bPrice: null, createdAt: undefined, updatedAt: undefined });
const fullTicket = (t: TicketRow) => ({ ...t, createdAt: undefined, updatedAt: undefined });
const outBooking = (b: typeof schema.bookings.$inferSelect) => ({ ...b, createdAt: b.createdAt.toISOString(), updatedAt: undefined });
/* Customer/partner view: internal admin note is never exposed outside PIN-gated admin. */
const pubBooking = (b: typeof schema.bookings.$inferSelect) => ({ ...outBooking(b), adminNote: null });
const outPartnerReq = (p: typeof schema.partnerRequests.$inferSelect) => ({
  ...p, accessCodeHash: undefined, hasAccessCode: Boolean(p.accessCodeHash),
  createdAt: p.createdAt.toISOString(), updatedAt: undefined,
});
const outMessage = (m: typeof schema.contactMessages.$inferSelect) => ({ ...m, createdAt: m.createdAt.toISOString() });

const pkgInput = z.object({
  id: z.number().int().positive().optional().nullable(),
  name: z.string().trim().min(1).max(160),
  packageType: z.enum(["UMRAH", "HAJJ", "HOLIDAY", "TOUR", "VISA"]),
  destination: z.string().trim().min(1).max(120),
  durationDays: z.number().int().min(0).max(120),
  startDate: optText(20), endDate: optText(20),
  daysMakkah: optInt, daysMadinah: optInt,
  makkahHotel: optText(160), madinahHotel: optText(160),
  description: optText(2000), inclusions: optText(2000),
  currency: z.string().trim().max(8),
  b2cAdult: optNum, b2cChild: optNum, b2cInfant: optNum,
  b2bAdult: optNum, b2bChild: optNum, b2bInfant: optNum,
  roomSharing: optNum, roomQuint: optNum, roomQuad: optNum, roomTriple: optNum, roomDouble: optNum,
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]),
  featured: z.number().int().min(0).max(1),
});
const hotelInput = z.object({
  id: z.number().int().positive().optional().nullable(),
  name: z.string().trim().min(1).max(160),
  city: z.string().trim().min(1).max(80),
  country: z.string().trim().min(1).max(80),
  address: optText(240), stars: z.number().int().min(1).max(5).optional().nullable(),
  description: optText(2000), distanceNote: optText(240),
  currency: z.string().trim().max(8),
  nightlyPrice: optNum, partnerPrice: optNum,
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]),
  featured: z.number().int().min(0).max(1),
});
const ticketInput = z.object({
  id: z.number().int().positive().optional().nullable(),
  category: z.enum(["ONE_WAY_GROUP", "UMRAH_GROUP", "UMRAH_PACKAGE"]),
  fromCity: z.string().trim().min(1).max(80),
  toCity: z.string().trim().min(1).max(80),
  airline: z.string().trim().min(1).max(120),
  flightNumber: optText(40), travelDate: optText(20),
  departureTime: optText(20), arrivalTime: optText(20),
  returnFlightNumber: optText(40), returnDate: optText(20),
  baggage: optText(80), totalSeats: optInt, availableSeats: optInt,
  planNumber: optText(60), currency: z.string().trim().max(8),
  b2cPrice: optNum, b2bPrice: optNum, notes: optText(1000),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});


export const Actions = {
  seedRealCatalog: defineAction({
    description: "Inserts the actual Qafla e Samar catalog (packages, hotels, group flights from client rate sheets) once; existing rows are never overwritten.",
    request: z.object({ pin: pin.optional().nullable() }),
    response: z.object({
      packagesInserted: z.number(), hotelsInserted: z.number(), ticketsInserted: z.number(),
      packagesTotal: z.number(), hotelsTotal: z.number(), ticketsTotal: z.number(),
    }),
    async handler(ctx, args) {
      /* One-time seed: after the first run it locks, and only the admin PIN
         can run it again — deleted/retired rows cannot be re-inserted publicly. */
      const alreadySeeded = await getSetting(ctx, "catalog_seeded_v2");
      if (alreadySeeded) {
        if (!args.pin) throw new Error("Catalog already seeded. Admin PIN required to run it again.");
        await requireAdmin(ctx, args.pin);
      }
      const db = ctx.db<typeof schema>();
      const [existingPkgs, existingHotels, existingTickets] = await Promise.all([
        db.select({ name: schema.packages.name }).from(schema.packages),
        db.select({ name: schema.hotels.name, city: schema.hotels.city }).from(schema.hotels),
        db.select({
          flightNumber: schema.tickets.flightNumber, travelDate: schema.tickets.travelDate,
          returnFlightNumber: schema.tickets.returnFlightNumber, returnDate: schema.tickets.returnDate,
        }).from(schema.tickets),
      ]);
      const pkgNames = new Set(existingPkgs.map((r) => r.name.toLowerCase()));
      const hotelKeys = new Set(existingHotels.map((r) => `${r.name.toLowerCase()}|${r.city.toLowerCase()}`));
      const ticketKeys = new Set(existingTickets.map((r) =>
        `${r.flightNumber}|${r.travelDate}|${r.returnFlightNumber}|${r.returnDate}`));
      const newPkgs = seedPackages.filter((p) => !pkgNames.has(p.name.toLowerCase()));
      const newHotels = seedHotels.filter((h) => !hotelKeys.has(`${h.name.toLowerCase()}|${h.city.toLowerCase()}`));
      const newTickets = seedTickets.filter((t) =>
        !ticketKeys.has(`${t.flightNumber}|${t.travelDate}|${t.returnFlightNumber}|${t.returnDate}`));
      for (let i = 0; i < newPkgs.length; i += 40) await db.insert(schema.packages).values(newPkgs.slice(i, i + 40));
      for (let i = 0; i < newHotels.length; i += 40) await db.insert(schema.hotels).values(newHotels.slice(i, i + 40));
      for (let i = 0; i < newTickets.length; i += 40) await db.insert(schema.tickets).values(newTickets.slice(i, i + 40));
      await setSetting(ctx, "catalog_seeded_v2", new Date().toISOString());
      if (newPkgs.length || newHotels.length || newTickets.length) ctx.invalidateQueries();
      return {
        packagesInserted: newPkgs.length, hotelsInserted: newHotels.length, ticketsInserted: newTickets.length,
        packagesTotal: existingPkgs.length + newPkgs.length,
        hotelsTotal: existingHotels.length + newHotels.length,
        ticketsTotal: existingTickets.length + newTickets.length,
      };
    },
  }),

  getPortal: defineAction({
    description: "Returns the public portal catalog: active packages, hotels and tickets with customer (B2C) prices only.",
    request: z.object({}),
    response: z.object({
      packages: z.array(pkgOut), hotels: z.array(hotelOut), tickets: z.array(ticketOut),
      adminPinSet: z.boolean(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [pkgs, hotels, tickets, hash] = await Promise.all([
        db.select().from(schema.packages).where(eq(schema.packages.status, "ACTIVE")).orderBy(desc(schema.packages.featured), asc(schema.packages.name)),
        db.select().from(schema.hotels).where(eq(schema.hotels.status, "ACTIVE")).orderBy(desc(schema.hotels.featured), asc(schema.hotels.name)),
        db.select().from(schema.tickets).where(eq(schema.tickets.status, "ACTIVE")).orderBy(asc(schema.tickets.travelDate), asc(schema.tickets.id)),
        storedPinHash(ctx),
      ]);
      return {
        packages: pkgs.map(pubPkg), hotels: hotels.map(pubHotel), tickets: tickets.map(pubTicket),
        adminPinSet: Boolean(hash),
      };
    },
  }),

  createBooking: defineAction({
    description: "Saves a booking or travel request (package, ticket, hotel, Umrah, Hajj, visa or general) and returns its reference.",
    request: z.object({
      kind: z.enum(["PACKAGE", "TICKET", "HOTEL", "UMRAH", "HAJJ", "VISA", "GENERAL"]),
      itemId: z.number().int().positive().optional().nullable(),
      itemTitle: z.string().trim().min(1).max(200),
      audience: z.enum(["CUSTOMER", "PARTNER"]).default("CUSTOMER"),
      contactName: z.string().trim().min(1).max(120),
      contactPhone: phoneField,
      contactEmail: optEmail, city: optText(80), travelDate: optText(20),
      adults: z.number().int().min(1).max(200),
      children: z.number().int().min(0).max(200),
      infants: z.number().int().min(0).max(200),
      roomType: optText(40), notes: optText(2000),
    }),
    response: z.object({ reference: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const reference = ref("QS");
      await db.insert(schema.bookings).values({
        reference, kind: args.kind, itemId: args.itemId ?? null, itemTitle: args.itemTitle,
        audience: args.audience, contactName: args.contactName, contactPhone: args.contactPhone,
        contactEmail: args.contactEmail || null, city: args.city || null, travelDate: args.travelDate || null,
        adults: args.adults, children: args.children, infants: args.infants,
        roomType: args.roomType || null, notes: args.notes || null,
      });
      ctx.invalidateQueries();
      return { reference };
    },
  }),

  lookupBooking: defineAction({
    description: "Looks up one booking by its reference and the phone number used for it.",
    request: z.object({ reference: z.string().trim().min(3).max(30), phone: phoneField }),
    response: z.object({ booking: bookingOut.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.bookings)
        .where(eq(schema.bookings.reference, args.reference.toUpperCase()));
      if (!row || phoneKey(row.contactPhone) !== phoneKey(args.phone)) return { booking: null };
      return { booking: pubBooking(row) };
    },
  }),

  createPartnerRequest: defineAction({
    description: "Saves a B2B partner (travel agency) request for admin review and returns its reference.",
    request: z.object({
      businessName: z.string().trim().min(1).max(160),
      businessType: z.enum(["TRAVEL_AGENCY", "TOUR_OPERATOR", "CORPORATE", "OTHER"]),
      contactName: z.string().trim().min(1).max(120),
      phone: phoneField,
      email: optEmail,
      city: z.string().trim().min(1).max(80),
      message: optText(2000),
    }),
    response: z.object({ reference: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const reference = ref("QSP");
      await db.insert(schema.partnerRequests).values({
        reference, businessName: args.businessName, businessType: args.businessType,
        contactName: args.contactName, phone: args.phone, email: args.email || null,
        city: args.city, message: args.message || null,
      });
      ctx.invalidateQueries();
      return { reference };
    },
  }),

  createContactMessage: defineAction({
    description: "Saves a contact / enquiry message for the Qafla e Samar team and returns its reference.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      phone: phoneField,
      email: optEmail,
      subject: z.string().trim().min(1).max(120),
      message: z.string().trim().min(1).max(3000),
    }),
    response: z.object({ reference: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const reference = ref("QSM");
      await db.insert(schema.contactMessages).values({
        reference, name: args.name, phone: args.phone, email: args.email || null,
        subject: args.subject, message: args.message,
      });
      ctx.invalidateQueries();
      return { reference };
    },
  }),

  getPartnerCatalog: defineAction({
    description: "For an approved partner (phone plus the secret access code set by admin), returns B2B catalog prices and that partner's bookings.",
    request: z.object({ phone: phoneField, code: z.string().min(4).max(64) }),
    response: z.object({
      approved: z.boolean(), businessName: z.string().nullable(),
      packages: z.array(pkgOut), hotels: z.array(hotelOut), tickets: z.array(ticketOut),
      bookings: z.array(bookingOut),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const reqs = await db.select().from(schema.partnerRequests)
        .where(eq(schema.partnerRequests.status, "APPROVED"));
      const gate = `partner_${phoneKey(args.phone)}`;
      await checkLock(ctx, gate);
      const candidate = reqs.find((r) => phoneKey(r.phone) === phoneKey(args.phone));
      const match = candidate && candidate.accessCodeHash &&
        (await verifySecret(args.code, candidate.accessCodeHash)) ? candidate : undefined;
      if (!match) {
        await recordFailure(ctx, gate);
        return { approved: false, businessName: null, packages: [], hotels: [], tickets: [], bookings: [] };
      }
      await clearFailures(ctx, gate);
      const [pkgs, hotels, tickets, allBookings] = await Promise.all([
        db.select().from(schema.packages).where(eq(schema.packages.status, "ACTIVE")).orderBy(desc(schema.packages.featured), asc(schema.packages.name)),
        db.select().from(schema.hotels).where(eq(schema.hotels.status, "ACTIVE")).orderBy(desc(schema.hotels.featured), asc(schema.hotels.name)),
        db.select().from(schema.tickets).where(eq(schema.tickets.status, "ACTIVE")).orderBy(asc(schema.tickets.travelDate), asc(schema.tickets.id)),
        db.select().from(schema.bookings).orderBy(desc(schema.bookings.id)).limit(500),
      ]);
      return {
        approved: true, businessName: match.businessName,
        packages: pkgs.map(fullPkg), hotels: hotels.map(fullHotel), tickets: tickets.map(fullTicket),
        bookings: allBookings.filter((b) => phoneKey(b.contactPhone) === phoneKey(args.phone)).map(pubBooking),
      };
    },
  }),


  setAdminPin: defineAction({
    description: "Sets the admin PIN. First set is owner-only; changing it needs the current PIN.",
    request: z.object({ newPin: z.string().min(6).max(64), currentPin: pin.optional().nullable() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const hash = await storedPinHash(ctx);
      if (!hash) {
        // First PIN: only from inside Muse (local viewer / owner), never from a shared public link.
        const v = ctx.viewer;
        if (!(v?.isOwner || v?.source === "local")) {
          throw new Error("Only the portal owner can set the first admin PIN. Open the portal inside Muse to set it.");
        }
      } else {
        await checkLock(ctx, "admin");
        if (!args.currentPin || !(await verifySecret(args.currentPin, hash))) { await recordFailure(ctx, "admin"); throw new Error("Current PIN is wrong."); }
        await clearFailures(ctx, "admin");
      }
      const db = ctx.db<typeof schema>();
      const value = await hashSecret(args.newPin);
      if (hash) await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, "admin_pin_hash"));
      else await db.insert(schema.settings).values({ key: "admin_pin_hash", value });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getAdminData: defineAction({
    description: "PIN-gated admin data: full catalog (incl. drafts and B2B prices), bookings, partner requests and messages.",
    request: z.object({ pin }),
    response: z.object({
      packages: z.array(pkgOut), hotels: z.array(hotelOut), tickets: z.array(ticketOut),
      bookings: z.array(bookingOut), partnerRequests: z.array(partnerReqOut), messages: z.array(messageOut),
    }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      const [pkgs, hotels, tickets, bookings, partnerRequests, messages] = await Promise.all([
        db.select().from(schema.packages).orderBy(desc(schema.packages.id)),
        db.select().from(schema.hotels).orderBy(desc(schema.hotels.id)),
        db.select().from(schema.tickets).orderBy(asc(schema.tickets.travelDate), asc(schema.tickets.id)),
        db.select().from(schema.bookings).orderBy(desc(schema.bookings.id)).limit(500),
        db.select().from(schema.partnerRequests).orderBy(desc(schema.partnerRequests.id)).limit(500),
        db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.id)).limit(500),
      ]);
      return {
        packages: pkgs.map(fullPkg), hotels: hotels.map(fullHotel), tickets: tickets.map(fullTicket),
        bookings: bookings.map(outBooking), partnerRequests: partnerRequests.map(outPartnerReq),
        messages: messages.map(outMessage),
      };
    },
  }),

  savePackage: defineAction({
    description: "PIN-gated: creates or updates a package with B2C/B2B and room rates.",
    request: z.object({ pin, item: pkgInput }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args.item;
      const clean = { ...values, startDate: values.startDate || null, endDate: values.endDate || null,
        makkahHotel: values.makkahHotel || null, madinahHotel: values.madinahHotel || null,
        description: values.description || null, inclusions: values.inclusions || null, updatedAt: new Date() };
      if (id) {
        await db.update(schema.packages).set(clean).where(eq(schema.packages.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.packages).values(clean).returning({ id: schema.packages.id });
      if (!row) throw new Error("Package could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  saveHotel: defineAction({
    description: "PIN-gated: creates or updates a hotel with customer and partner nightly rates.",
    request: z.object({ pin, item: hotelInput }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args.item;
      const clean = { ...values, address: values.address || null, description: values.description || null,
        distanceNote: values.distanceNote || null, updatedAt: new Date() };
      if (id) {
        await db.update(schema.hotels).set(clean).where(eq(schema.hotels.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.hotels).values(clean).returning({ id: schema.hotels.id });
      if (!row) throw new Error("Hotel could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  saveTicket: defineAction({
    description: "PIN-gated: creates or updates a group ticket / Umrah group / Umrah package flight.",
    request: z.object({ pin, item: ticketInput }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args.item;
      const clean = { ...values, flightNumber: values.flightNumber || null, travelDate: values.travelDate || null,
        departureTime: values.departureTime || null, arrivalTime: values.arrivalTime || null,
        returnFlightNumber: values.returnFlightNumber || null, returnDate: values.returnDate || null,
        baggage: values.baggage || null, planNumber: values.planNumber || null, notes: values.notes || null,
        updatedAt: new Date() };
      if (id) {
        await db.update(schema.tickets).set(clean).where(eq(schema.tickets.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.tickets).values(clean).returning({ id: schema.tickets.id });
      if (!row) throw new Error("Ticket could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteCatalogItem: defineAction({
    description: "PIN-gated: deletes one package, hotel or ticket from the catalog.",
    request: z.object({ pin, kind: z.enum(["package", "hotel", "ticket"]), id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      if (args.kind === "package") await db.delete(schema.packages).where(eq(schema.packages.id, args.id));
      else if (args.kind === "hotel") await db.delete(schema.hotels).where(eq(schema.hotels.id, args.id));
      else await db.delete(schema.tickets).where(eq(schema.tickets.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updateBookingStatus: defineAction({
    description: "PIN-gated: updates a booking/request status and optional admin note.",
    request: z.object({
      pin, id: z.number().int().positive(),
      status: z.enum(["PENDING", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"]),
      adminNote: optText(1000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db.update(schema.bookings)
        .set({ status: args.status, adminNote: args.adminNote || null, updatedAt: new Date() })
        .where(eq(schema.bookings.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updatePartnerRequestStatus: defineAction({
    description: "PIN-gated: approves or rejects a partner request. Approved partners unlock B2B prices by phone.",
    request: z.object({ pin, id: z.number().int().positive(), status: z.enum(["PENDING", "APPROVED", "REJECTED"]) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db.update(schema.partnerRequests)
        .set({ status: args.status, updatedAt: new Date() })
        .where(eq(schema.partnerRequests.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setPartnerAccessCode: defineAction({
    description: "PIN-gated: sets or resets an approved partner's secret access code for the partner desk.",
    request: z.object({ pin, id: z.number().int().positive(), code: z.string().min(6).max(64) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db.update(schema.partnerRequests)
        .set({ accessCodeHash: await hashSecret(args.code), updatedAt: new Date() })
        .where(eq(schema.partnerRequests.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updateMessageStatus: defineAction({
    description: "PIN-gated: marks a contact message new, read or replied.",
    request: z.object({ pin, id: z.number().int().positive(), status: z.enum(["NEW", "READ", "REPLIED"]) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await requireAdmin(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db.update(schema.contactMessages).set({ status: args.status })
        .where(eq(schema.contactMessages.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
