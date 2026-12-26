import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();
import logo from "./assets/logo.jpg";
import iataLogo from "./assets/iata-logo.png";
import makkahSunset from "./assets/makkah-sunset.webp";
import makkahAerial from "./assets/makkah-aerial.webp";
import makkahCrowd from "./assets/makkah-crowd.webp";
import makkahNight from "./assets/makkah-night.webp";
import madinahSunrise from "./assets/madinah-sunrise.webp";
import madinahSunset from "./assets/madinah-sunset.webp";
import madinahUmbrellas from "./assets/madinah-umbrellas.webp";
import madinahNight from "./assets/madinah-night.webp";
import flightSunset from "./assets/flight-sunset.webp";
import flightRunway from "./assets/flight-runway.webp";
import airportTerminal from "./assets/airport-terminal.webp";
import hotelRoom from "./assets/hotel-room.webp";
import visaDocuments from "./assets/visa-documents.webp";
import pilgrimsPrayer from "./assets/pilgrims-prayer.webp";

type Portal = ApiResponse<typeof api, "getPortal">;
type Pkg = Portal["packages"][number];
type Hotel = Portal["hotels"][number];
type Ticket = Portal["tickets"][number];
type AdminData = ApiResponse<typeof api, "getAdminData">;
type Booking = AdminData["bookings"][number];
type View = "home" | "umrah" | "hajj" | "hotels" | "tickets" | "about" | "contact" | "partner" | "admin" | "lookup";

const TEAM = [
  { name: "Tayyaba Rafique", role: "Sales Executive", phone: "+92 339 0971125", wa: "923390971125" },
  { name: "Saleha Eman", role: "Sales Executive", phone: "+92 319 0301280", wa: "923190301280" },
  { name: "Waqar Sajjad", role: "Manager", phone: "+92 318 0837049", wa: "923180837049" },
];
const EMAIL = "qafla.e.samar@gmail.com";
const OFFICE = "Office No. 17, First Floor, Shalimar Plaza, Aziz Bhatti Road, Rawalpindi Cantt";
const OFFICE_PHONES = ["051-5563650", "051-5565060"];
const EMAIL2 = "qstravels@hotmail.com";
const waLink = (text: string, number = "923390971125") =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
const money = (currency: string, value: number | null) =>
  value === null || value === undefined ? "Rate on request"
  : currency ? `${currency} ${value.toLocaleString()}` : value.toLocaleString();
const prettyDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-base sm:text-[15px] text-[var(--text)] shadow-[inset_0_1px_2px_rgba(43,27,56,0.04)] outline-none transition duration-300 placeholder:text-[#a49aab] focus:-translate-y-px focus:border-[var(--gold)] focus:shadow-[0_10px_24px_rgba(212,175,55,0.16)] focus:ring-4 focus:ring-[rgba(212,175,55,0.18)]";
const labelCls = "block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--dim)] mb-1.5";
const goldBtn =
  "btn-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm font-bold text-[var(--violet)] shadow-[0_10px_24px_rgba(212,175,55,0.35)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#e2c45f] hover:shadow-[0_16px_34px_rgba(212,175,55,0.45)] active:scale-[0.98] disabled:opacity-50 disabled:shadow-none";
const outlineBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--violet)]/70 px-6 py-2.5 text-sm font-bold text-[var(--violet)] transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--violet)] hover:text-white hover:shadow-[0_14px_30px_rgba(43,27,56,0.3)] active:scale-[0.98] disabled:opacity-50";
const violetBtn =
  "btn-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--violet)] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(43,27,56,0.28)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#3d254c] hover:shadow-[0_16px_34px_rgba(43,27,56,0.36)] active:scale-[0.98] disabled:opacity-50";
const ghostLightBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/60 bg-white/5 px-6 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[var(--violet)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)] active:scale-[0.98]";

/* Scroll-reveal wrapper (respects prefers-reduced-motion via CSS) */
function Reveal({ children, className = "", delay = 0, variant = "up" }: {
  children: ReactNode; className?: string; delay?: number; variant?: "up" | "left" | "right" | "zoom";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) { setVisible(true); io.disconnect(); } },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal reveal-${variant} ${visible ? "reveal-visible" : ""} ${className}`}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Animated counter: final value shows from the first paint (never stuck at 0,
   e.g. in a full-page capture or if the observer never fires); the count-up
   plays once when it scrolls into view. */
function AnimatedNumber({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const animatedRef = useRef(false);
  useEffect(() => {
    if (!animatedRef.current) setShown(value);
    const el = ref.current;
    if (!el || animatedRef.current) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      animatedRef.current = true;
      setShown(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      animatedRef.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1500);
        setShown(t >= 1 ? value : Math.round(value * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.1, rootMargin: "0px 0px -20px 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      if (animatedRef.current) setShown(value);
    };
  }, [value]);
  return <span ref={ref} className={className}>{shown.toLocaleString()}{suffix}</span>;
}

function Spinner() { return <span aria-hidden="true" className="spinner" />; }

function SuccessCheck() {
  return (
    <div className="success-ring mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-700 ring-4 ring-emerald-100" aria-hidden="true">✓</div>
  );
}

/* Skeleton loading screen shown while the portal catalog loads. */
function PortalSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading Qafla e Samar portal">
      <section className="relative overflow-hidden bg-[var(--violet-deep)]">
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
          <div className="skeleton skeleton-dark h-4 w-56 rounded-full" />
          <div className="skeleton skeleton-dark mt-6 h-14 w-full max-w-xl rounded-2xl" />
          <div className="skeleton skeleton-dark mt-3 h-14 w-2/3 max-w-md rounded-2xl" />
          <div className="skeleton skeleton-dark mt-6 h-5 w-full max-w-lg rounded-full" />
          <div className="mt-8 flex gap-3">
            <div className="skeleton skeleton-dark h-11 w-52 rounded-full" />
            <div className="skeleton skeleton-dark h-11 w-44 rounded-full" />
          </div>
          <div className="skeleton mt-12 h-28 w-full rounded-[1.5rem] bg-white/90" />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="skeleton h-4 w-40 rounded-full" />
        <div className="skeleton mt-4 h-10 w-72 max-w-full rounded-xl" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white">
              <div className="skeleton h-48 w-full" />
              <div className="grid gap-3 p-5">
                <div className="skeleton h-6 w-3/4 rounded-lg" />
                <div className="skeleton h-4 w-1/2 rounded-full" />
                <div className="skeleton h-11 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-[var(--dim)]">Loading your journey…</p>
      </section>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field-enter block">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`relative pl-5 text-[10px] font-bold uppercase leading-relaxed tracking-[0.2em] sm:text-[11px] sm:tracking-[0.24em] ${light ? "text-[var(--gold)]" : "text-[var(--gold-dark)]"}`}>
      <span aria-hidden="true" className="eyebrow-diamond absolute left-0 top-[5px] inline-block h-[7px] w-[7px] rotate-45 bg-[var(--gold)]" />
      {children}
    </p>
  );
}

function EmptyCatalog({ title, text, go }: { title: string; text: string; go: (v: View) => void }) {
  return (
    <div className="result-pop pattern-lattice-light rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-warm)] px-6 py-12 text-center shadow-[var(--shadow-card)]">
      <span className="relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center">
        <span aria-hidden="true" className="logo-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--gold)]/70" />
        <span className="success-pop flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-[var(--shadow-card)] ring-1 ring-[var(--gold)]/50">
          <img src={logo} alt="" className="h-12 w-12 rounded-full object-cover" />
        </span>
      </span>
      <h3 className="font-display mt-4 text-2xl font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dim)]">{text}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <a className={goldBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share your current rates and details.")} target="_blank" rel="noreferrer">
          Ask on WhatsApp
        </a>
        <button type="button" className={outlineBtn} onClick={() => go("contact")}>Contact the team</button>
      </div>
      <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
        {TEAM.map((person, i) => (
          <span key={person.phone} className="inline-flex items-center gap-3">
            {i > 0 ? <span aria-hidden="true" className="text-[var(--gold-dark)]">·</span> : null}
            <a className="font-bold text-[var(--violet)] hover:text-[var(--gold-dark)]" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
          </span>
        ))}
      </p>
    </div>
  );
}

/* ---------------- Booking / request modal ---------------- */

type BookingTarget = {
  kind: "PACKAGE" | "TICKET" | "HOTEL" | "UMRAH" | "HAJJ" | "VISA" | "GENERAL";
  itemId: number | null;
  itemTitle: string;
  audience: "CUSTOMER" | "PARTNER";
  showRoom?: boolean;
  prefillPhone?: string;
  prefillAdults?: number;
  prefillTravelDate?: string;
};

function BookingModal({ target, onClose }: { target: BookingTarget; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    contactName: "", contactPhone: target.prefillPhone ?? "", contactEmail: "", city: "",
    travelDate: target.prefillTravelDate ?? "",
    adults: String(Math.max(1, target.prefillAdults ?? 1)), children: "0", infants: "0", roomType: "Sharing", notes: "",
  });
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [closing, setClosing] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const close = () => {
    if (prefersReducedMotion()) { onClose(); return; }
    setClosing(true);
    window.setTimeout(onClose, 225);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const submit = useMutation({
    mutationFn: () =>
      api.createBooking({
        kind: target.kind, itemId: target.itemId, itemTitle: target.itemTitle, audience: target.audience,
        contactName: form.contactName.trim(), contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim() || null, city: form.city.trim() || null,
        travelDate: form.travelDate || null,
        adults: Math.max(1, Number(form.adults) || 1),
        children: Math.max(0, Number(form.children) || 0),
        infants: Math.max(0, Number(form.infants) || 0),
        roomType: target.showRoom ? form.roomType : null,
        notes: form.notes.trim() || null,
      }),
    onSuccess: (r) => {
      setReference(r.reference);
      queryClient.invalidateQueries();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Request could not be saved. Please try again."),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.contactName.trim()) return setError("Please enter your name.");
    if (form.contactPhone.replace(/\D/g, "").length < 10) return setError("Please enter a valid WhatsApp number with country code.");
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim()))
      return setError("Please enter a valid email address, or leave it blank.");
    const adults = Number(form.adults), children = Number(form.children), infants = Number(form.infants);
    if (!Number.isInteger(adults) || adults < 1 || adults > 200) return setError("Adults must be between 1 and 200.");
    if (!Number.isInteger(children) || children < 0 || children > 200) return setError("Children must be between 0 and 200.");
    if (!Number.isInteger(infants) || infants < 0 || infants > 200) return setError("Infants must be between 0 and 200.");
    setError("");
    submit.mutate();
  };

  const waText = [
    `Assalam o Alaikum Qafla e Samar, booking request ${reference}`,
    `Service: ${target.itemTitle}`,
    `Name: ${form.contactName} · Phone: ${form.contactPhone}`,
    form.travelDate ? `Travel date: ${form.travelDate}` : "",
    `Passengers: ${form.adults} adults, ${form.children} children, ${form.infants} infants`,
    target.showRoom ? `Room: ${form.roomType}` : "",
    form.notes ? `Notes: ${form.notes}` : "",
  ].filter(Boolean).join("\n");

  return (
    <div className={`modal-backdrop ${closing ? "closing" : ""} fixed inset-0 z-50 flex items-end justify-center bg-[var(--violet-deep)]/70 p-0 backdrop-blur-sm sm:items-center sm:p-4`} role="dialog" aria-modal="true" aria-label={`Book ${target.itemTitle}`}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={`modal-panel ${closing ? "closing" : ""} max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[1.75rem] bg-white p-5 pb-safe shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-7`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Eyebrow>{target.audience === "PARTNER" ? "Partner booking request" : "Booking request"}</Eyebrow>
            <h2 className="font-display mt-1 text-2xl font-bold leading-tight">{target.itemTitle}</h2>
          </div>
          <button type="button" aria-label="Close booking form" onClick={close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-lg transition duration-300 hover:rotate-90 hover:bg-[var(--violet)] hover:text-white">×</button>
        </div>

        {reference ? (
          <div className="result-pop mt-5 text-center">
            <SuccessCheck />
            <h3 className="font-display mt-3 text-xl font-bold">Request saved</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Your reference is <strong className="text-[var(--text)]">{reference}</strong>. Our team will confirm
              availability and the final rate — nothing is charged now.
            </p>
            <div className="mt-5 grid gap-3">
              <a className={`${goldBtn} w-full`} href={waLink(waText)} target="_blank" rel="noreferrer">
                Send this request on WhatsApp
              </a>
              <button type="button" className={`${outlineBtn} w-full`} onClick={close}>Done</button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 grid gap-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name *"><input {...FIELDS.createBooking.contactName} aria-label="Your name" className={inputCls} value={form.contactName} onChange={set("contactName")} autoComplete="name" /></Field>
              <Field label="WhatsApp number *"><input {...FIELDS.createBooking.contactPhone} aria-label="WhatsApp number" className={inputCls} value={form.contactPhone} onChange={set("contactPhone")} placeholder="+92 300 1234567" autoComplete="tel" inputMode="tel" /></Field>
              <Field label="Email"><input {...FIELDS.createBooking.contactEmail} aria-label="Email" className={inputCls} value={form.contactEmail} onChange={set("contactEmail")} type="email" autoComplete="email" /></Field>
              <Field label="Your city"><input {...FIELDS.createBooking.city} aria-label="Your city" className={inputCls} value={form.city} onChange={set("city")} /></Field>
              <Field label="Preferred travel date"><input aria-label="Preferred travel date" className={inputCls} value={form.travelDate} onChange={set("travelDate")} type="date" /></Field>
              {target.showRoom ? (
                <Field label="Room type">
                  <select aria-label="Room type" className={inputCls} value={form.roomType} onChange={set("roomType")}>
                    {["Sharing", "Quint", "Quad", "Triple", "Double"].map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
              ) : null}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Adults"><input aria-label="Adults" className={inputCls} type="number" min={1} max={200} value={form.adults} onChange={set("adults")} /></Field>
              <Field label="Children"><input aria-label="Children" className={inputCls} type="number" min={0} max={200} value={form.children} onChange={set("children")} /></Field>
              <Field label="Infants"><input aria-label="Infants" className={inputCls} type="number" min={0} max={200} value={form.infants} onChange={set("infants")} /></Field>
            </div>
            <Field label="Notes for the team">
              <textarea {...FIELDS.createBooking.notes} aria-label="Notes for the team" className={inputCls} rows={3} value={form.notes} onChange={set("notes")}
                placeholder="Hotel preference, departure city, anything we should know…" />
            </Field>
            {error ? <p role="alert" className="shake rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
            <button type="submit" className={`${goldBtn} w-full`} disabled={submit.isPending}>
              {submit.isPending ? <><Spinner /> Saving request…</> : "Save booking request"}
            </button>
            <p className="text-center text-xs text-[var(--dim)]">
              Final price and availability are confirmed by the Qafla e Samar team before any payment.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- Catalog cards ---------------- */

const ROOMS: Array<[string, keyof Pkg]> = [
  ["Sharing", "roomSharing"], ["Quint", "roomQuint"], ["Quad", "roomQuad"],
  ["Triple", "roomTriple"], ["Double", "roomDouble"],
];

function PackageCard({ pkg, audience, onBook }: {
  pkg: Pkg; audience: "CUSTOMER" | "PARTNER"; onBook: (t: BookingTarget) => void;
}) {
  const [open, setOpen] = useState(false);
  const adult = audience === "PARTNER" ? pkg.b2bAdult : pkg.b2cAdult;
  const child = audience === "PARTNER" ? pkg.b2bChild : pkg.b2cChild;
  const infant = audience === "PARTNER" ? pkg.b2bInfant : pkg.b2cInfant;
  const rooms = ROOMS.filter(([, k]) => pkg[k] !== null);
  return (
    <article className="card-lift flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[var(--shadow-card)]">
      <div className="img-zoom relative h-48 overflow-hidden">
        <img src={pkg.packageType === "HAJJ" ? makkahAerial : [makkahSunset, madinahSunset, makkahCrowd][pkg.id % 3]} alt={`${pkg.destination} — ${pkg.name}`} className="img-fade h-full w-full object-cover" loading="lazy" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/55 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-[var(--violet)]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
          {pkg.packageType}{pkg.durationDays > 0 ? ` · ${pkg.durationDays} days` : ""}
        </span>
        {pkg.featured ? <span className="btn-shine pill-pop absolute right-3 top-3 rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-bold text-[var(--violet)] shadow-[0_8px_20px_rgba(212,175,55,0.45)]">Featured</span> : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <img src={logo} alt="" className="h-7 w-7 rounded-full object-cover" />
          <span className="text-xs font-semibold text-[var(--dim)]">Qafla-e-Samar (PVT) Ltd</span>
        </div>
        <h3 className="font-display mt-2 text-xl font-bold leading-snug">{pkg.name}</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">{pkg.destination}</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px]">
          {pkg.daysMakkah !== null ? <div className="flex justify-between"><dt className="text-[var(--dim)]">Makkah</dt><dd className="font-semibold">{pkg.daysMakkah} days</dd></div> : null}
          {pkg.daysMadinah !== null ? <div className="flex justify-between"><dt className="text-[var(--dim)]">Madinah</dt><dd className="font-semibold">{pkg.daysMadinah} days</dd></div> : null}
          {pkg.makkahHotel ? <div className="col-span-2 flex justify-between gap-2"><dt className="text-[var(--dim)]">Makkah hotel</dt><dd className="text-right font-semibold">{pkg.makkahHotel}</dd></div> : null}
          {pkg.madinahHotel ? <div className="col-span-2 flex justify-between gap-2"><dt className="text-[var(--dim)]">Madinah hotel</dt><dd className="text-right font-semibold">{pkg.madinahHotel}</dd></div> : null}
          <div className="col-span-2 flex justify-between"><dt className="text-[var(--dim)]">Dates</dt>
            <dd className="font-semibold">{pkg.startDate && pkg.endDate ? `${pkg.startDate} → ${pkg.endDate}` : "On request"}</dd></div>
        </dl>
        {pkg.description ? <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{pkg.description}</p> : null}
        {pkg.inclusions || rooms.length > 0 ? (
          <div className={`accordion-body ${open ? "open" : ""}`} aria-hidden={!open}>
          <div className="accordion-inner">
          <div className="mt-3 rounded-xl bg-[var(--surface-muted)] p-3 text-sm">
            {rooms.length > 0 ? (
              <table className="w-full text-left">
                <thead><tr className="text-xs uppercase tracking-wide text-[var(--dim)]"><th className="py-1">Room</th><th className="py-1 text-right">Per person</th></tr></thead>
                <tbody>
                  {rooms.map(([label, k]) => (
                    <tr key={label} className="border-t border-[var(--border)]">
                      <td className="py-1.5 font-medium">{label}</td>
                      <td className="py-1.5 text-right font-bold">{money(pkg.currency, pkg[k] as number | null)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {pkg.inclusions ? <p className="mt-2 whitespace-pre-line text-[var(--dim)]">{pkg.inclusions}</p> : null}
          </div>
          </div>
          </div>
        ) : null}
        <div className="mt-auto pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
            {audience === "PARTNER" ? "Partner rate · per adult" : "From · per adult"}
          </p>
          <p className="font-display text-2xl font-bold">{money(pkg.currency, adult)}</p>
          {child !== null || infant !== null ? (
            <p className="text-xs text-[var(--dim)]">
              Child {money(pkg.currency, child)} · Infant {money(pkg.currency, infant)}
            </p>
          ) : null}
          <div className="mt-3 flex gap-2">
            <button type="button" className={`${goldBtn} group flex-1`} aria-label={`Book ${pkg.name}`}
              onClick={() => onBook({ kind: "PACKAGE", itemId: pkg.id, itemTitle: pkg.name, audience, showRoom: true })}>
              Book this package <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
            {pkg.inclusions || rooms.length > 0 ? (
              <button type="button" className={outlineBtn} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} details of ${pkg.name}`} onClick={() => setOpen(!open)}>
                {open ? "Hide" : "Details"} <span aria-hidden="true" className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`}>▾</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

function HotelCard({ hotel, audience, onBook }: {
  hotel: Hotel; audience: "CUSTOMER" | "PARTNER"; onBook: (t: BookingTarget) => void;
}) {
  const price = audience === "PARTNER" ? hotel.partnerPrice : hotel.nightlyPrice;
  return (
    <article className="card-lift flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[var(--shadow-card)]">
      <div className="img-zoom relative h-44 overflow-hidden">
        <img src={hotel.city.toLowerCase().includes("madin") ? madinahUmbrellas : hotelRoom} alt={`${hotel.name}, ${hotel.city}`} className="img-fade h-full w-full object-cover" loading="lazy" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/55 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-[var(--violet)]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
          {hotel.city}{hotel.stars ? ` · ${"★".repeat(hotel.stars)}` : ""}
        </span>
        {hotel.featured ? <span className="btn-shine pill-pop absolute right-3 top-3 rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-bold text-[var(--violet)] shadow-[0_8px_20px_rgba(212,175,55,0.45)]">Featured</span> : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold leading-snug">{hotel.name}</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">{hotel.city}, {hotel.country}{hotel.address ? ` · ${hotel.address}` : ""}</p>
        {hotel.distanceNote ? <p className="mt-1 text-sm font-medium text-[var(--gold-dark)]">{hotel.distanceNote}</p> : null}
        {hotel.description ? <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{hotel.description}</p> : null}
        <div className="mt-auto pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
            {audience === "PARTNER" ? "Partner nightly rate" : "Nightly rate from"}
          </p>
          <p className="font-display text-2xl font-bold">
            {money(hotel.currency, price)}{price !== null ? <span className="text-sm font-normal text-[var(--dim)]"> / night</span> : null}
          </p>
          <button type="button" className={`${goldBtn} group mt-3 w-full`} aria-label={`Request stay at ${hotel.name}`}
            onClick={() => onBook({ kind: "HOTEL", itemId: hotel.id, itemTitle: `${hotel.name} (${hotel.city})`, audience })}>
            Request this stay <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

const TICKET_CATS: Array<[string, string]> = [
  ["ONE_WAY_GROUP", "One Way Groups"],
  ["UMRAH_GROUP", "Umrah Group"],
  ["UMRAH_PACKAGE", "Umrah Packages"],
];

function TicketCard({ ticket, audience, onBook }: {
  ticket: Ticket; audience: "CUSTOMER" | "PARTNER"; onBook: (t: BookingTarget) => void;
}) {
  const price = audience === "PARTNER" ? ticket.b2bPrice : ticket.b2cPrice;
  return (
    <article className="card-lift rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--gold-dark)]">
            {TICKET_CATS.find(([k]) => k === ticket.category)?.[1] ?? ticket.category}
            {ticket.planNumber ? ` · Plan ${ticket.planNumber}` : ""}
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold">{ticket.fromCity} → {ticket.toCity}</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {ticket.airline}{ticket.flightNumber ? ` · ${ticket.flightNumber}` : ""}
            {ticket.travelDate ? ` · ${ticket.travelDate}` : " · Date on request"}
            {ticket.departureTime ? ` · Dep ${ticket.departureTime}` : ""}
            {ticket.arrivalTime ? ` · Arr ${ticket.arrivalTime}` : ""}
          </p>
          {ticket.returnDate || ticket.returnFlightNumber ? (
            <p className="text-sm text-[var(--dim)]">
              Return{ticket.returnFlightNumber ? ` ${ticket.returnFlightNumber}` : ""}{ticket.returnDate ? ` · ${ticket.returnDate}` : ""}
            </p>
          ) : null}
          <p className="mt-1 text-sm text-[var(--dim)]">
            {ticket.baggage ? `Baggage: ${ticket.baggage}` : ""}
            {ticket.availableSeats !== null ? `${ticket.baggage ? " · " : ""}${ticket.availableSeats} seats available` : ""}
            {ticket.availableSeats !== null && ticket.availableSeats > 0 && ticket.availableSeats <= 5
              ? <span className="pill-pop ml-2 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">Only {ticket.availableSeats} left</span> : null}
            {ticket.availableSeats === 0
              ? <span className="ml-2 rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--dim)]">Sold out — ask for alternatives</span> : null}
          </p>
          {ticket.notes ? <p className="mt-1 text-sm text-[var(--dim)]">{ticket.notes}</p> : null}
          <div aria-hidden="true" className="mt-3 flex items-center gap-2 text-[var(--gold-dark)]">
            <span className="h-2 w-2 shrink-0 rounded-full border-2 border-[var(--gold)] bg-white" />
            <span className="route-dash h-[2px] min-w-16 flex-1" />
            <span className="plane-glide text-sm leading-none">✈</span>
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--gold)]" />
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
            {audience === "PARTNER" ? "Partner price" : "Per person"}
          </p>
          <p className="font-display text-2xl font-bold">{money(ticket.currency, price)}</p>
          <button type="button" className={`${goldBtn} group mt-2`} aria-label={`Book ${ticket.fromCity} to ${ticket.toCity}`}
            onClick={() => onBook({ kind: "TICKET", itemId: ticket.id, itemTitle: `${ticket.fromCity} → ${ticket.toCity} (${ticket.airline}${ticket.travelDate ? `, ${ticket.travelDate}` : ""})`, audience })}>
            Book seats <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function PageHero({ eyebrow, title, text, image, alt, actions }: {
  eyebrow: string; title: string; text: string; image: string; alt: string; actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-[var(--violet-deep)] text-white">
      <img src={image} alt={alt} fetchPriority="high" decoding="async" className="hero-slide-active absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[var(--violet-deep)]/92 via-[var(--violet)]/68 to-[var(--violet)]/25" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--violet-deep)]/70 to-transparent" />
      <span aria-hidden="true" className="float-slow absolute right-[12%] top-10 hidden h-3 w-3 rotate-45 bg-[var(--gold)]/70 lg:block" />
      <span aria-hidden="true" className="float-slower absolute right-[22%] top-28 hidden h-2 w-2 rotate-45 bg-[var(--gold-light)]/60 lg:block" />
      <span aria-hidden="true" className="float-slow absolute bottom-16 right-[7%] hidden h-2.5 w-2.5 rotate-45 border border-[var(--gold)]/70 lg:block" />
      <span aria-hidden="true" className="absolute bottom-5 right-6 hidden flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.28em] text-white/70 lg:flex">
        Scroll <span className="scroll-cue text-base leading-none text-[var(--gold)]">⌄</span>
      </span>
      <div className="hero-copy relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-semibold text-white/70">
          <span>Home</span>
          <span aria-hidden="true" className="text-[var(--gold)]">›</span>
          <span aria-current="page" className="text-white">{eyebrow}</span>
        </nav>
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/88">{text}</p>
        {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
        <div className="gold-rule mt-8 max-w-xs" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <header className="mb-8">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display mt-3 text-3xl font-bold leading-[1.12] sm:text-4xl lg:text-[2.75rem]">{title}</h2>
      <span aria-hidden="true" className="head-line mt-4 block h-[3px] w-16 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)]" />
      {text ? <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">{text}</p> : null}
    </header>
  );
}

/* ---------------- Home ---------------- */

const HERO_SLIDES = [
  { src: makkahSunset, alt: "Pilgrims around the Kaaba in Makkah at sunset", label: "Makkah" },
  { src: madinahSunrise, alt: "Prophet's Mosque in Madinah at sunrise", label: "Madinah" },
  { src: flightSunset, alt: "Passenger aircraft taking off at sunset", label: "Flights" },
  { src: makkahAerial, alt: "Masjid al-Haram and the Makkah clock tower at golden hour", label: "Makkah" },
  { src: madinahSunset, alt: "Green dome of the Prophet's Mosque at sunset", label: "Madinah" },
  { src: makkahNight, alt: "Masjid al-Haram in Makkah illuminated at night", label: "Makkah" },
  { src: airportTerminal, alt: "Travellers walking through an airport terminal at golden hour", label: "Group tickets" },
];

function Home({ data, go, onBook }: { data: Portal; go: (v: View) => void; onBook: (t: BookingTarget) => void }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [service, setService] = useState("UMRAH");
  const [travelDate, setTravelDate] = useState("");
  const [passengers, setPassengers] = useState("2");
  const touchX = useRef<number | null>(null);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5600);
    return () => window.clearInterval(id);
  }, [paused, slide]);

  const startRequest = () => {
    const titles: Record<string, string> = {
      UMRAH: "Umrah package request",
      HAJJ: "Hajj registration interest",
      VISA: "Umrah visa only request",
      HOTEL: "Makkah / Madinah hotel request",
      TICKET: "Flight ticket request",
    };
    const kind = service as BookingTarget["kind"];
    onBook({
      kind, itemId: null, audience: "CUSTOMER",
      itemTitle: titles[service] ?? "Travel request",
      showRoom: service === "UMRAH" || service === "HAJJ",
      prefillAdults: Math.max(1, parseInt(passengers, 10) || 1),
      prefillTravelDate: travelDate || undefined,
    });
  };

  const services: Array<{ title: string; text: string; image: string; alt: string; action: () => void; cta: string }> = [
    { title: "Umrah Packages", text: "Visa, flights, Makkah & Madinah hotels and transport — arranged together.", image: makkahSunset, alt: "Pilgrims around the Kaaba in Makkah at sunset", action: () => go("umrah"), cta: "Explore packages" },
    { title: "Hajj Guidance", text: "Register your interest early and plan with trusted, step-by-step guidance.", image: pilgrimsPrayer, alt: "Pilgrims in ihram praying beside the Kaaba", action: () => go("hajj"), cta: "Plan Hajj" },
    { title: "Hotels in Makkah & Madinah", text: "Stays selected for families and groups, close to the Haramain.", image: hotelRoom, alt: "Comfortable hotel room with a large bed", action: () => go("hotels"), cta: "View hotels" },
    { title: "Group Flight Tickets", text: "One-way groups, Umrah groups and package flights on scheduled airlines.", image: flightSunset, alt: "Passenger aircraft taking off at sunset", action: () => go("tickets"), cta: "See flights" },
    { title: "Visa Only", text: "Umrah visa processing for individual travellers and partner agencies.", image: visaDocuments, alt: "Passports and boarding passes ready for travel", action: () => onBook({ kind: "VISA", itemId: null, itemTitle: "Umrah visa only request", audience: "CUSTOMER" }), cta: "Request visa" },
    { title: "Partner (B2B) Desk", text: "Partner rates on packages, hotels and tickets for travel agencies.", image: airportTerminal, alt: "Travellers walking through an airport terminal", action: () => go("partner"), cta: "Become a partner" },
  ];

  const steps = [
    ["01", "Send a request", "Choose a service and share your dates and passengers — it takes a minute."],
    ["02", "We confirm details", "Our team checks live visa, flight and hotel availability for your dates."],
    ["03", "Written quotation", "You receive complete details and the final rate in writing before any payment."],
    ["04", "Travel with support", "Documents, tickets and guidance stay with you from departure to return."],
  ];

  return (
    <main>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-[var(--violet-deep)] text-white" aria-labelledby="hero-title"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; setPaused(true); }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX ?? null;
          if (start !== null && end !== null && Math.abs(end - start) > 48) {
            setSlide((cur) => (cur + (end < start ? 1 : HERO_SLIDES.length - 1)) % HERO_SLIDES.length);
          }
          touchX.current = null;
          window.setTimeout(() => setPaused(false), 4000);
        }}>
        {HERO_SLIDES.map((s, i) => (
          <img key={s.src} src={s.src} alt={i === slide ? s.alt : ""} aria-hidden={i !== slide}
            loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"} decoding="async"
            className={`hero-slide absolute inset-0 h-full w-full object-cover ${i === slide ? (i % 2 ? "hero-slide-active-alt" : "hero-slide-active") : ""}`}
            style={{ opacity: i === slide ? 1 : 0 }} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--violet-deep)]/94 via-[var(--violet)]/66 to-[var(--violet)]/18" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--violet-deep)]/85 to-transparent" />
        <span aria-hidden="true" className="float-slow absolute right-[10%] top-14 hidden h-3.5 w-3.5 rotate-45 bg-[var(--gold)]/70 lg:block" />
        <span aria-hidden="true" className="float-slower absolute right-[20%] top-36 hidden h-2 w-2 rotate-45 bg-[var(--gold-light)]/60 lg:block" />
        <span aria-hidden="true" className="float-slow absolute bottom-24 right-[6%] hidden h-2.5 w-2.5 rotate-45 border border-[var(--gold)]/70 lg:block" />
        <span aria-hidden="true" className="absolute bottom-6 right-6 hidden flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.28em] text-white/70 lg:flex">
          Scroll <span className="scroll-cue text-base leading-none text-[var(--gold)]">⌄</span>
        </span>
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pt-24">
          <Reveal>
            <Eyebrow light>Qafla-e-Samar (PVT) Ltd · Hajj · Umrah · Travel</Eyebrow>
            <h1 id="hero-title" className="font-display mt-5 max-w-3xl text-5xl font-bold leading-[1.04] sm:text-6xl lg:text-7xl">
              Elevating your <span className="float-soft inline-block italic text-[var(--gold-light)]">Journey.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              All-inclusive Umrah packages, priority visa processing and competitive flight
              ticketing — seamless travel management from takeoff to return.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className={goldBtn} onClick={() => go("umrah")}>Explore Umrah Packages</button>
              <button type="button" className={ghostLightBtn} onClick={() => go("tickets")}>Book Tickets &amp; Visa</button>
            </div>
            <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-semibold text-white/85">
              <li className="flex items-center gap-2">
                <img src={iataLogo} alt="" className="h-7 w-auto rounded bg-white p-0.5" /> IATA accredited agency
              </li>
              <li><a className="hover:text-[var(--gold)]" href="tel:+923390971125">+92 339 0971125</a></li>
              <li className="hidden sm:inline">Rawalpindi Cantt, Pakistan</li>
            </ul>
          </Reveal>

          {/* Quick request bar */}
          <Reveal delay={120} className="mt-12">
            <form aria-label="Quick travel request"
              className="grid gap-3 rounded-[1.5rem] bg-white p-4 text-[var(--text)] shadow-[var(--shadow-lift)] sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_auto] lg:items-end"
              onSubmit={(e) => { e.preventDefault(); startRequest(); }}>
              <Field label="I am planning">
                <select aria-label="Service" className={inputCls} value={service} onChange={(e) => setService(e.target.value)}>
                  <option value="UMRAH">Umrah package</option>
                  <option value="HAJJ">Hajj</option>
                  <option value="VISA">Visa only</option>
                  <option value="HOTEL">Hotel in Makkah / Madinah</option>
                  <option value="TICKET">Flight ticket</option>
                </select>
              </Field>
              <Field label="Preferred travel date">
                <input aria-label="Preferred travel date" className={inputCls} type="date" value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)} />
              </Field>
              <Field label="Passengers">
                <select aria-label="Passengers" className={inputCls} value={passengers} onChange={(e) => setPassengers(e.target.value)}>
                  {["1", "2", "3", "4", "5", "6+"].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
              <button type="submit" className={`${goldBtn} w-full lg:w-auto`}>Request quote →</button>
              <p className="text-xs text-[var(--dim)] sm:col-span-2 lg:col-span-4">
                No payment now — the team confirms availability and the final rate in writing first.
              </p>
            </form>
          </Reveal>

          <div className="mt-8 flex items-center gap-2" aria-label="Hero slide selection">
            {HERO_SLIDES.map((s, i) => (
              <button key={s.src} type="button" aria-label={`View slide ${i + 1}: ${s.label}`} aria-current={i === slide}
                onClick={() => setSlide(i)}
                className="flex h-11 min-w-8 items-center justify-center">
                <span aria-hidden="true" className={`relative block h-2 overflow-hidden rounded-full transition-all duration-500 ${i === slide ? "w-12 bg-white/30" : "w-2 bg-white/45"}`}>
                  {i === slide ? <span key={slide} className={`hero-progress absolute inset-0 rounded-full bg-[var(--gold)] ${paused ? "[animation-play-state:paused]" : ""}`} /> : null}
                </span>
              </button>
            ))}
            <span key={`cap-${slide}`} className="hero-caption ml-3 text-xs font-bold uppercase tracking-[0.24em] text-[var(--gold-light)]">
              {HERO_SLIDES[slide]?.label}
            </span>
            <span className="hidden text-xs font-semibold tracking-widest text-white/60 sm:inline">
              {String(slide + 1).padStart(2, "0")} / {String(HERO_SLIDES.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </section>

      {/* ---------- Services marquee ---------- */}
      <div className="marquee border-b border-[var(--border)] bg-[var(--surface-warm)] py-3.5" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex shrink-0 items-center">
              {["Umrah Packages", "Hajj Guidance", "Visa Only", "Makkah & Madinah Hotels", "Group Flight Tickets", "Private & Sharing Transport", "Partner (B2B) Desk"].map((item) => (
                <span key={item} className="flex items-center gap-6 pr-6 text-[13px] font-bold uppercase tracking-[0.18em] text-[var(--violet)]">
                  {item}
                  <span className="diamond-spin inline-block h-[7px] w-[7px] rotate-45 bg-[var(--gold)]" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Services ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="services-title">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="What we arrange" title="Every part of the journey, one team"
              text="Visa, flights, hotels and transport — coordinated together so nothing is left to chance." />
          </div>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc, i) => (
            <Reveal key={svc.title} delay={(i % 3) * 110} variant="zoom" className="h-full">
              <button type="button" onClick={svc.action} aria-label={`${svc.cta}: ${svc.title}`}
                className="img-zoom card-lift group relative block h-64 w-full overflow-hidden rounded-[1.5rem] text-left shadow-[var(--shadow-card)]">
                <img src={svc.image} alt={svc.alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/92 via-[var(--violet)]/35 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <span className="text-[11px] font-bold tracking-[0.22em] text-[var(--gold)]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display mt-1 block text-[1.55rem] font-bold leading-tight">{svc.title}</span>
                  <span className="mt-1 block max-w-sm text-sm leading-relaxed text-white/85">{svc.text}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-light)]">
                    {svc.cta} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Approach + trust band ---------- */}
      <section className="pattern-lattice-light bg-[var(--surface-muted)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-4 lg:px-8">
          <Reveal>
            <Eyebrow>The Qafla approach</Eyebrow>
            <h2 className="font-display mt-3 text-3xl font-bold leading-tight sm:text-4xl">Discover. Explore. Experience.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--dim)]">
              We bring the pieces of travel together with clarity, care, and useful support.
            </p>
            <button type="button" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-dark)] hover:gap-2.5 transition-all" onClick={() => go("about")}>
              Learn more <span aria-hidden="true">→</span>
            </button>
          </Reveal>
          {[
            ["01 / Clear value", "Value without guesswork", "See the essentials side by side and compare available options before deciding which journey fits your plans.", ["Package pricing", "Trip duration and type", "Available journey details"]],
            ["02 / Thoughtful planning", "Guidance at every stage", "Make sense of your options, review the journey details, and plan your next step with more confidence.", ["Explore available packages", "Review the details that matter", "Choose a clear next step"]],
            ["03 / Human support", "Support that stays close", "Questions are part of planning. Reach out for help with package details or the booking process.", ["Ask about package details", "Get help with booking steps", "Know where to go for support"]],
          ].map(([kicker, title, text, points], i) => (
            <Reveal key={title as string} delay={i * 90}>
              <article className="card-lift h-full rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--gold-dark)]">{kicker as string}</p>
                <h3 className="font-display mt-2 text-xl font-bold">{title as string}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{text as string}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {(points as string[]).map((p) => (
                    <li key={p} className="flex gap-2">
                      <span aria-hidden="true" className="eyebrow-diamond mt-0.5 inline-block h-[7px] w-[7px] shrink-0 rotate-45 bg-[var(--gold)]" />{p}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="gradient-pan relative overflow-hidden bg-gradient-to-br from-[var(--violet-deep)] via-[var(--violet)] to-[var(--violet-soft)] text-white">
        <div className="pattern-lattice drift-lattice absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[auto_1fr_auto] md:items-center lg:px-8">
          <div className="flex items-center gap-6">
            <img src={iataLogo} alt="IATA accredited agency" className="float-soft h-16 w-auto rounded-xl bg-white p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.3)]" />
            <div>
              <p className="font-display text-4xl font-bold text-[var(--gold)]"><AnimatedNumber value={20} suffix="+" /></p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Years of experience</p>
            </div>
          </div>
          <p className="max-w-2xl text-[15px] leading-relaxed text-white/85">
            We ticket on every airline — no carrier is off the table. As an IATA accredited agency we book
            and issue on all scheduled airlines, to any destination you need.
          </p>
          <a className={goldBtn} href="tel:+923390971125">Call the team</a>
        </div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-3 gap-4 border-t border-white/10 px-4 py-8 text-center sm:px-6 lg:px-8">
          {[
            [6, "", "Services, one team"],
            [2, "", "Holy cities — Makkah & Madinah"],
            [4, "", "Clear booking steps"],
          ].map(([value, suffix, label]) => (
            <Reveal key={label as string} variant="zoom">
              <p className="font-display text-3xl font-bold text-[var(--gold)] sm:text-4xl">
                <AnimatedNumber value={value as number} suffix={suffix as string} />
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">{label as string}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Packages ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="packages-title">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="Journeys with meaning" title="Umrah packages"
              text="Thoughtful stays, clear details, and support at every step of your journey." />
            <button type="button" className={`${outlineBtn} mb-8`} onClick={() => go("umrah")}>View all packages →</button>
          </div>
        </Reveal>
        {data.packages.filter((p) => p.packageType === "UMRAH").length === 0 ? (
          <Reveal>
            <EmptyCatalog go={go} title="Packages & rates on request"
              text="Current Umrah and Hajj packages are shared by our team with live hotel and flight availability. Send a request and we will reply with complete details and rates." />
          </Reveal>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.packages.filter((p) => p.packageType === "UMRAH").slice(0, 3).map((p, i) => (
              <Reveal key={p.id} delay={i * 110} variant="zoom" className="h-full"><PackageCard pkg={p} audience="CUSTOMER" onBook={onBook} /></Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Destinations showcase ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8" aria-label="Makkah and Madinah">
        <div className="grid gap-5 lg:grid-cols-2">
          {[
            { city: "Makkah", line: "Hotels near Masjid al-Haram, arranged around your dates.", image: makkahCrowd, alt: "Pilgrims circling the Kaaba in Makkah at sunrise" },
            { city: "Madinah", line: "Calm stays near the Prophet's Mosque for unhurried days.", image: madinahSunrise, alt: "Prophet's Mosque in Madinah at sunrise" },
          ].map((d, i) => (
            <Reveal key={d.city} delay={i * 120} variant={i === 0 ? "left" : "right"}>
              <button type="button" onClick={() => go("hotels")} aria-label={`Hotels in ${d.city}`}
                className="img-zoom group relative block h-80 w-full overflow-hidden rounded-[1.75rem] text-left shadow-[var(--shadow-card)]">
                <img src={d.image} alt={d.alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/90 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                  <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--gold)]">Stay in</span>
                  <span className="font-display mt-1 block text-4xl font-bold">{d.city}</span>
                  <span className="mt-1 block max-w-md text-sm text-white/85">{d.line}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-light)]">
                    Explore stays <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Hotels ---------- */}
      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHead eyebrow="Hotels" title="A stay that feels like part of the journey."
                text="Discover comfortable places to pause, selected for the way you travel." />
              <button type="button" className={`${outlineBtn} mb-8`} onClick={() => go("hotels")}>Explore all stays →</button>
            </div>
          </Reveal>
          {data.hotels.length === 0 ? (
            <Reveal>
              <EmptyCatalog go={go} title="Makkah & Madinah hotels on request"
                text="Tell us your dates and preferred distance from Haram — we will share available hotels with nightly rates." />
            </Reveal>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.hotels.slice(0, 3).map((h, i) => (
                <Reveal key={h.id} delay={i * 110} variant="zoom" className="h-full"><HotelCard hotel={h} audience="CUSTOMER" onBook={onBook} /></Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- Flights ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="Flights" title="Find a route that takes you further."
              text="Compare available flights with the details you need to plan your next journey." />
            <button type="button" className={`${outlineBtn} mb-8`} onClick={() => go("tickets")}>Explore all flights →</button>
          </div>
        </Reveal>
        {data.tickets.length === 0 ? (
          <Reveal>
            <EmptyCatalog go={go} title="Group fares on request"
              text="One-way groups, Umrah groups and Umrah package flights are issued against live seat availability. Ask the team for today's fares." />
          </Reveal>
        ) : (
          <div className="grid gap-4">
            {data.tickets.slice(0, 3).map((t, i) => (
              <div key={t.id} className="stagger-item" style={{ animationDelay: `${i * 110}ms` }}><TicketCard ticket={t} audience="CUSTOMER" onBook={onBook} /></div>
            ))}
          </div>
        )}

        {/* How it works */}
        <Reveal className="mt-16">
          <SectionHead eyebrow="How booking works" title="Four clear steps, no surprises"
            text="Every request is confirmed by a real person from our Rawalpindi Cantt office before any payment." />
        </Reveal>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([num, title, text], i) => (
            <Reveal key={num} delay={i * 90}>
              <li className="card-lift group relative h-full rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
                <span className="font-display inline-block text-4xl font-bold text-[var(--gold)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-110">{num}</span>
                <h3 className="mt-3 text-base font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{text}</p>
                {i < steps.length - 1 ? (
                  <span aria-hidden="true" className="step-arrow absolute -right-4 top-10 z-10 hidden text-lg text-[var(--gold-dark)] lg:block">→</span>
                ) : null}
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="relative overflow-hidden">
        <img src={makkahNight} alt="Masjid al-Haram in Makkah illuminated at night" className="hero-slide-active absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0" style={{ backgroundColor: "rgba(29,18,38,0.8)" }} />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center text-white sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--gold)]">
              We believe not only business but strong Relationship
            </p>
            <h2 className="font-display mx-auto mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
              Plan your sacred journey with people who stay close.
            </h2>
            <div className="gold-rule mx-auto mt-7 max-w-[10rem]" aria-hidden="true"><span /></div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" className={goldBtn}
                onClick={() => onBook({ kind: "UMRAH", itemId: null, itemTitle: "Umrah package request", audience: "CUSTOMER", showRoom: true })}>
                Request Umrah package
              </button>
              <a className={ghostLightBtn}
                href={waLink("Assalam o Alaikum Qafla-e-Samar, please share Umrah package details.")} target="_blank" rel="noreferrer">
                WhatsApp the team
              </a>
            </div>
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-white/75">
              {TEAM.map((person, i) => (
                <span key={person.phone} className="inline-flex items-center gap-3">
                  {i > 0 ? <span aria-hidden="true" className="text-white/40">·</span> : null}
                  <a className="font-semibold text-white hover:text-[var(--gold)]" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
                </span>
              ))}
            </p>
            <p className="mt-2 text-sm text-white/60">{OFFICE}</p>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

/* ---------------- Catalog views ---------------- */

/* Shared building blocks so Umrah / Hajj / Hotels / Tickets all meet the
   same complete, international-standard page structure. */

function TrustBar() {
  const labelCls = "block text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--gold-dark)]";
  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface-warm)]">
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-5 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:px-8 xl:grid-cols-[auto_1fr_auto] xl:gap-x-0">
        {/* Accreditation */}
        <div className="stagger-item">
          <span className={labelCls}>Accreditation</span>
          <span className="mt-2.5 flex items-center gap-3">
            <span className="float-soft flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-white px-2 shadow-sm ring-1 ring-[var(--border)]">
              <img src={iataLogo} alt="IATA accredited agency" className="max-h-9 w-auto" />
            </span>
            <span className="whitespace-nowrap text-sm font-bold leading-snug text-[var(--violet)]">
              IATA accredited agency
            </span>
          </span>
        </div>

        {/* Office */}
        <div className="stagger-item border-t border-[var(--border)] pt-5 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0 xl:justify-self-center xl:px-10" style={{ animationDelay: "110ms" }}>
          <span className={labelCls}>Office</span>
          <address className="mt-2.5 text-sm font-medium not-italic leading-[1.55] text-[var(--dim)]">
            <span className="block">Office No. 17, First Floor, Shalimar Plaza,</span>
            <span className="block">Aziz Bhatti Road, Rawalpindi Cantt</span>
          </address>
        </div>

        {/* Contact — phones on one line, email directly beneath them */}
        <div className="stagger-item border-t border-[var(--border)] pt-5 sm:col-span-2 xl:col-span-1 xl:border-l xl:border-t-0 xl:pl-10 xl:pt-0" style={{ animationDelay: "220ms" }}>
          <span className={labelCls}>Call / WhatsApp</span>
          <span className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-sm">
            {TEAM.map((person, i) => (
              <span key={person.phone} className="inline-flex items-center gap-3.5">
                {i > 0 ? <span aria-hidden="true" className="hidden text-[var(--gold-dark)] sm:inline">·</span> : null}
                <a className="whitespace-nowrap font-bold tabular-nums text-[var(--violet)] underline-offset-4 hover:text-[var(--gold-dark)] hover:underline"
                  href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
              </span>
            ))}
          </span>
          <a className="mt-1.5 block whitespace-nowrap text-sm font-semibold text-[var(--violet)] underline-offset-4 hover:text-[var(--gold-dark)] hover:underline"
            href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
      </div>
    </div>
  );
}

function InfoGrid({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([title, text], i) => (
        <Reveal key={title} delay={(i % 3) * 90} className="h-full">
          <article className="card-lift group h-full rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
            <span className="group-bob inline-block rounded-full bg-[var(--surface-warm)] px-2.5 py-1 text-[11px] font-bold tracking-[0.22em] text-[var(--gold-dark)] ring-1 ring-[var(--gold)]/40">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="font-display mt-2 text-xl font-bold leading-snug">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{text}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

function StepsRow({ steps }: { steps: Array<[string, string]> }) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(([title, text], i) => (
        <Reveal key={title} delay={i * 90} className="h-full">
          <li className="card-lift group relative h-full rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
            <span className="font-display inline-block text-4xl font-bold text-[var(--gold)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-110">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 text-base font-bold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{text}</p>
            {i < steps.length - 1 ? (
              <span aria-hidden="true" className="step-arrow absolute -right-4 top-10 z-10 hidden text-lg text-[var(--gold-dark)] lg:block">→</span>
            ) : null}
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

function Checklist({ items, note }: { items: string[]; note?: string }) {
  return (
    <div className="pattern-lattice-light rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-warm)] p-6 shadow-[var(--shadow-card)] sm:p-8">
      <ul className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
        {items.map((item, i) => (
          <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
            <span aria-hidden="true" className="check-pop mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-[13px] font-bold text-[var(--violet)] shadow-[0_6px_16px_rgba(212,175,55,0.4)]" style={{ animationDelay: `${i * 90}ms` }}>✓</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-5 border-t border-[var(--border)] pt-4 text-sm leading-relaxed text-[var(--dim)]">{note}</p> : null}
    </div>
  );
}

function FaqSection({ faqs }: { faqs: Array<[string, string]> }) {
  return (
    <div className="grid gap-3.5 lg:grid-cols-2">
      {faqs.map(([q, a], i) => (
        <Reveal key={q} delay={(i % 2) * 90} className="h-full"><FaqItem question={q} answer={a} /></Reveal>
      ))}
    </div>
  );
}

function CtaBand({ title, text, primaryLabel, onPrimary, waText }: {
  title: string; text: string; primaryLabel: string; onPrimary: () => void; waText: string;
}) {
  return (
    <Reveal>
      <div className="gradient-pan relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[var(--violet-deep)] via-[var(--violet)] to-[var(--violet-soft)] p-6 text-white shadow-[var(--shadow-lift)] sm:p-10">
        <div aria-hidden="true" className="pattern-lattice drift-lattice pointer-events-none absolute inset-0 opacity-60" />
        <span aria-hidden="true" className="float-slow absolute right-8 top-6 hidden h-3 w-3 rotate-45 bg-[var(--gold)]/60 sm:block" />
        <span aria-hidden="true" className="float-slower absolute bottom-6 right-20 hidden h-2 w-2 rotate-45 bg-[var(--gold-light)]/50 sm:block" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/85">{text}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {TEAM.map((person, i) => (
                <span key={person.phone} className="inline-flex items-center gap-3">
                  {i > 0 ? <span aria-hidden="true" className="text-white/40">·</span> : null}
                  <a className="font-bold text-white hover:text-[var(--gold)]" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
                </span>
              ))}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={goldBtn} onClick={onPrimary}>{primaryLabel}</button>
            <a className={ghostLightBtn} href={waLink(waText)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function RelatedServices({ go, current }: { go: (v: View) => void; current: View }) {
  const all: Array<[View, string, string, string]> = [
    ["umrah", "Umrah Packages", "Complete packages, visa only and custom plans.", makkahSunset],
    ["hajj", "Hajj", "Registration interest and step-by-step guidance.", makkahAerial],
    ["hotels", "Hotels", "Makkah & Madinah stays near the Haramain.", hotelRoom],
    ["tickets", "Tickets", "One-way groups, Umrah groups and package flights.", flightSunset],
  ];
  const items = all.filter(([v]) => v !== current);
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8" aria-label="Related services">
      <Reveal><SectionHead eyebrow="Continue planning" title="Related services" /></Reveal>
      <div className="grid gap-5 sm:grid-cols-3">
        {items.map(([view, title, text, image], i) => (
          <Reveal key={view} delay={i * 90} variant="zoom" className="h-full">
            <button type="button" onClick={() => go(view)} aria-label={`Open ${title}`}
              className="img-zoom card-lift group relative block h-48 w-full overflow-hidden rounded-[1.5rem] text-left shadow-[var(--shadow-card)]">
              <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/92 via-[var(--violet)]/30 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="font-display block text-2xl font-bold">{title}</span>
                <span className="mt-0.5 block text-sm text-white/85">{text}</span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-light)]">
                  Explore <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ResultsMeta({ count, noun, onClear }: { count: number; noun: string; onClear?: () => void }) {
  return (
    <p className="mb-5 flex flex-wrap items-center gap-3 text-sm text-[var(--dim)]" role="status">
      <span><strong key={count} className="count-change text-[var(--text)]">{count}</strong> {noun} available</span>
      {onClear ? (
        <button type="button" onClick={onClear} className="font-bold text-[var(--gold-dark)] underline-offset-4 hover:underline">
          Clear filters
        </button>
      ) : null}
    </p>
  );
}

function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="result-pop border-breathe rounded-[1.75rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-6 py-12 text-center">
      <h3 className="font-display text-2xl font-bold">No matches for these filters</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dim)]">
        Try a different search, or clear the filters to see everything available.
      </p>
      <button type="button" className={`${outlineBtn} mt-5`} onClick={onClear}>Clear filters</button>
    </div>
  );
}

const chipCls = (active: boolean) =>
  `min-h-11 rounded-full px-5 py-2 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.96] ${active
    ? "chip-active bg-[var(--violet)] text-[var(--gold)] shadow-[0_10px_24px_rgba(43,27,56,0.3)]"
    : "border border-[var(--border)] bg-white text-[var(--dim)] hover:border-[var(--gold)] hover:text-[var(--text)] hover:shadow-[0_10px_24px_rgba(43,27,56,0.12)]"}`;

const BOOKING_STEPS: Array<[string, string]> = [
  ["Send a request", "Choose a service and share your dates and passengers — it takes a minute, and nothing is charged now."],
  ["We confirm availability", "Our team checks live visa, flight and hotel availability for your exact dates."],
  ["Written quotation", "You receive complete details and the final rate in writing before any payment."],
  ["Travel with support", "Documents, tickets and guidance stay with you from departure to return."],
];

function UmrahView({ data, go, onBook }: { data: Portal; go: (v: View) => void; onBook: (t: BookingTarget) => void }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [duration, setDuration] = useState("any");
  const [sort, setSort] = useState("featured");
  const all = data.packages.filter((p) => p.packageType !== "HAJJ" && p.packageType !== "TOUR");
  const pkgs = useMemo(() => {
    const list = all.filter((p) =>
      (type === "ALL" || p.packageType === type) &&
      (duration === "any" || (duration === "short" ? p.durationDays <= 15 : duration === "mid" ? p.durationDays >= 16 && p.durationDays <= 21 : p.durationDays >= 22)) &&
      `${p.name} ${p.destination} ${p.makkahHotel ?? ""} ${p.madinahHotel ?? ""}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") list.sort((a, b) => (a.b2cAdult ?? Infinity) - (b.b2cAdult ?? Infinity));
    if (sort === "price-high") list.sort((a, b) => (b.b2cAdult ?? -1) - (a.b2cAdult ?? -1));
    if (sort === "duration") list.sort((a, b) => a.durationDays - b.durationDays);
    return list;
  }, [all, search, type, duration, sort]);
  const clear = () => { setSearch(""); setType("ALL"); setDuration("any"); setSort("featured"); };
  const filtered = search !== "" || type !== "ALL" || duration !== "any";
  return (
    <main>
      <PageHero eyebrow="Umrah packages" title="Journeys with meaning, planned with care."
        text="Visa, flights, Makkah & Madinah hotels and transport — arranged together, with clear details and a written quotation before you decide."
        image={makkahSunset} alt="Pilgrims around the Kaaba in Makkah at sunset"
        actions={<>
          <button type="button" className={goldBtn}
            onClick={() => onBook({ kind: "UMRAH", itemId: null, itemTitle: "Custom Umrah package request", audience: "CUSTOMER", showRoom: true })}>
            Request a package
          </button>
          <a className={ghostLightBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share Umrah package details.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
        </>} />
      <TrustBar />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Umrah packages">
        <div className="toolbar-enter mb-2 flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Choose your journey" title="Umrah packages"
            text="Compare duration, hotels and room rates side by side. Rates are per person and confirmed in your written quotation." />
          <div className="mb-8 flex flex-wrap gap-3">
            <Field label="Search packages">
              <input aria-label="Search packages" className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Hotel, city, package…" />
            </Field>
            <Field label="Duration">
              <select aria-label="Filter by duration" className={inputCls} value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="any">Any duration</option>
                <option value="short">Up to 15 days</option>
                <option value="mid">16–21 days</option>
                <option value="long">22+ days</option>
              </select>
            </Field>
            <Field label="Sort by">
              <select aria-label="Sort packages" className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured first</option>
                <option value="price-low">Lowest adult price</option>
                <option value="price-high">Highest adult price</option>
                <option value="duration">Shortest duration</option>
              </select>
            </Field>
          </div>
        </div>
        <div className="toolbar-enter mb-6 flex flex-wrap gap-2" role="group" aria-label="Package type" style={{ animationDelay: "120ms" }}>
          {([["ALL", "All packages"], ["UMRAH", "Umrah"], ["VISA", "Visa only"], ["HOLIDAY", "Holiday"]] as Array<[string, string]>).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)} className={chipCls(type === key)}>
              {label}
            </button>
          ))}
        </div>
        {all.length === 0 ? (
          <EmptyCatalog go={go} title="Umrah packages on request"
            text="Packages are prepared against live visa, flight and hotel availability, so rates change with dates. Send a request with your dates and passengers — the team replies with complete options." />
        ) : pkgs.length === 0 ? (
          <NoResults onClear={clear} />
        ) : (
          <>
            <ResultsMeta count={pkgs.length} noun={pkgs.length === 1 ? "package" : "packages"} onClear={filtered ? clear : undefined} />
            <div key={`${search}|${type}|${duration}|${sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pkgs.map((p, i) => (
                <div key={p.id} className="stagger-item h-full" style={{ animationDelay: `${(i % 9) * 80}ms` }}>
                  <PackageCard pkg={p} audience="CUSTOMER" onBook={onBook} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="What's arranged" title="Everything in one coordinated plan"
              text="Take a complete package, or pick only the parts you need — visa only, hotels, transport or flights. Your quotation states exactly what is included." />
          </Reveal>
          <InfoGrid items={[
            ["Umrah visa processing", "Visa application handled by the team, with document checking before submission so avoidable delays are caught early."],
            ["Flights & group tickets", "Scheduled-airline tickets and group seats matched to your dates, issued through our IATA-accredited desk."],
            ["Makkah & Madinah hotels", "Stays selected around your budget and preferred distance from Masjid al-Haram and the Prophet's Mosque."],
            ["Private & sharing transport", "Airport transfers and intercity travel in private vehicles or shared coaches — your choice, stated in the quotation."],
            ["Room types for every family", "Sharing, quint, quad, triple and double rooms with per-person rates, so families and groups can plan honestly."],
            ["Guidance before you travel", "Clear briefing on documents, luggage, ziyarat visits and what to expect at each step of the journey."],
          ]} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <SectionHead eyebrow="Before you apply" title="Documents you will need"
            text="Keep these ready and the process moves quickly. Requirements can change, so the team confirms the current list for your case before submission." />
        </Reveal>
        <Reveal>
          <Checklist
            items={[
              "Passport with sufficient validity for travel (the team confirms the current requirement)",
              "CNIC copy for each traveller",
              "Recent passport-size photographs with white background",
              "Family / relationship documents where applicable (e.g. for children travelling with parents)",
              "Confirmed travel dates and passenger details exactly as printed on passports",
              "Any vaccination or health documents currently required by the authorities",
            ]}
            note="Names, dates of birth and passport numbers must match your passport exactly — a single spelling difference can delay a visa or ticket. Send clear scans and the team will verify everything before applying." />
        </Reveal>

        <Reveal className="mt-16">
          <SectionHead eyebrow="How booking works" title="Four clear steps, no surprises" />
        </Reveal>
        <StepsRow steps={BOOKING_STEPS} />
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal><SectionHead eyebrow="Good to know" title="Umrah questions, answered" /></Reveal>
          <FaqSection faqs={[
            ["Can I book visa only, without a full package?", "Yes. Umrah visa only is available for individual travellers and partner agencies, with or without transport. Send a visa request and the team will confirm the current requirements and rate."],
            ["What does the package price include?", "Each package card and your written quotation state exactly what is included — visa, flights, hotels, transport and nights in each city. If something is not listed, ask before paying; nothing is assumed."],
            ["How are room rates charged?", "Room rates are per person. Sharing, quint, quad, triple and double options let you balance privacy and budget; the exact rate for your dates is confirmed in the quotation."],
            ["How early should I book?", "As early as your dates are known. Hotel rooms near Haram and group flight seats are limited, and earlier booking usually means better choice."],
            ["Can the package be customized?", "Yes — extra nights, a specific hotel, private transport, different dates or a longer stay in one city. Send a custom request with your priorities."],
            ["When do I pay?", "Only after you receive the written quotation with complete details and the final rate. Nothing is charged through this portal."],
          ]} />
          <div className="mt-10">
            <CtaBand title="Need a custom Umrah plan?"
              text="Visa only, private or sharing transport, hotels near Haram, or a complete package — tell us your dates and passengers and we will build it around you."
              primaryLabel="Request custom package"
              onPrimary={() => onBook({ kind: "UMRAH", itemId: null, itemTitle: "Custom Umrah package request", audience: "CUSTOMER", showRoom: true })}
              waText="Assalam o Alaikum Qafla-e-Samar, please share Umrah package details." />
          </div>
        </div>
      </section>

      <RelatedServices go={go} current="umrah" />
    </main>
  );
}

function HajjView({ data, go, onBook }: { data: Portal; go: (v: View) => void; onBook: (t: BookingTarget) => void }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const all = data.packages.filter((p) => p.packageType === "HAJJ");
  const pkgs = useMemo(() => {
    const list = all.filter((p) =>
      `${p.name} ${p.destination} ${p.makkahHotel ?? ""} ${p.madinahHotel ?? ""}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") list.sort((a, b) => (a.b2cAdult ?? Infinity) - (b.b2cAdult ?? Infinity));
    if (sort === "duration") list.sort((a, b) => a.durationDays - b.durationDays);
    return list;
  }, [all, search, sort]);
  const clear = () => { setSearch(""); setSort("featured"); };
  return (
    <main>
      <PageHero eyebrow="Hajj" title="Plan a meaningful pilgrimage with trusted guidance."
        text="Hajj arrangements follow official quotas and schedules. Register your interest early so the team can guide you through every step, from documents to departure."
        image={makkahAerial} alt="Masjid al-Haram filled with pilgrims at golden hour"
        actions={<>
          <button type="button" className={goldBtn}
            onClick={() => onBook({ kind: "HAJJ", itemId: null, itemTitle: "Hajj registration interest", audience: "CUSTOMER", showRoom: true })}>
            Register Hajj interest
          </button>
          <a className={ghostLightBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share Hajj details.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
        </>} />
      <TrustBar />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Hajj packages">
        <div className="toolbar-enter mb-2 flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Hajj journeys" title="Hajj packages & registration"
            text="Announced packages appear here with full details. Until official details are released, register your interest and the team will update you first." />
          {all.length > 0 ? (
            <div className="mb-8 flex flex-wrap gap-3">
              <Field label="Search packages">
                <input aria-label="Search Hajj packages" className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Package, hotel…" />
              </Field>
              <Field label="Sort by">
                <select aria-label="Sort Hajj packages" className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="featured">Featured first</option>
                  <option value="price-low">Lowest adult price</option>
                  <option value="duration">Shortest duration</option>
                </select>
              </Field>
            </div>
          ) : null}
        </div>
        {all.length === 0 ? (
          <EmptyCatalog go={go} title="Hajj details on request"
            text="Hajj packages and registration guidance are shared directly by the team as official details are announced. Register your interest now and we will keep you updated at every announcement." />
        ) : pkgs.length === 0 ? (
          <NoResults onClear={clear} />
        ) : (
          <>
            <ResultsMeta count={pkgs.length} noun={pkgs.length === 1 ? "package" : "packages"} onClear={search ? clear : undefined} />
            <div key={`${search}|${sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pkgs.map((p, i) => (
                <div key={p.id} className="stagger-item h-full" style={{ animationDelay: `${(i % 9) * 80}ms` }}>
                  <PackageCard pkg={p} audience="CUSTOMER" onBook={onBook} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="What we arrange" title="Guidance at every stage of Hajj"
              text="Hajj is a once-in-a-lifetime journey with official procedures. We prepare you for each stage so there are no surprises." />
          </Reveal>
          <InfoGrid items={[
            ["Registration guidance", "Help understanding official announcements, eligibility and deadlines as soon as they are released."],
            ["Documents & verification", "Passport, CNIC, photographs and supporting documents checked carefully before any submission."],
            ["Flights & accommodation", "Travel and stays in Makkah and Madinah arranged around the official Hajj schedule."],
            ["Transport during the days of Hajj", "Movements between Makkah, Mina, Arafat and Muzdalifah explained clearly in your briefing."],
            ["Preparation briefing", "A practical session on rituals, packing, health preparation and what to expect day by day."],
            ["Family updates", "A clear point of contact at our office so family at home can reach the team when needed."],
          ]} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <SectionHead eyebrow="Prepare early" title="Documents & readiness checklist"
            text="Hajj places are limited by official quota, so prepared documents matter. The team confirms the exact current requirements for your case." />
        </Reveal>
        <Reveal>
          <Checklist
            items={[
              "Passport with sufficient validity for the Hajj season",
              "CNIC copy for each applicant",
              "Recent passport-size photographs with white background",
              "Family / relationship documents where applicable",
              "Medical fitness and vaccination documents as required by the authorities",
              "A reliable mobile / WhatsApp number for official updates",
            ]}
            note="Registering interest does not guarantee a Hajj place — allocation follows the official quota and schedule. What early registration does guarantee is that your documents are ready and you hear every announcement in time." />
        </Reveal>

        <Reveal className="mt-16">
          <SectionHead eyebrow="How it works" title="From interest to departure" />
        </Reveal>
        <StepsRow steps={[
          ["Register your interest", "Share your details and passengers so the team can keep you updated from the first announcement."],
          ["Official announcement", "When quotas, dates and requirements are released, we explain your options clearly."],
          ["Documents & confirmation", "Documents are verified and submitted, and your place is confirmed through official channels."],
          ["Briefing & departure", "Preparation briefing, tickets and documents in hand — travel with the team supporting you."],
        ]} />
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal><SectionHead eyebrow="Good to know" title="Hajj questions, answered" /></Reveal>
          <FaqSection faqs={[
            ["When should I register my interest?", "As early as possible. Hajj places follow an official quota, and prepared applicants are best placed when registration opens."],
            ["Does registering guarantee a Hajj place?", "No — allocation is decided through official channels. We will always be honest about your position and never promise what is not in our control."],
            ["What will the package include?", "Announced packages list flights, accommodation, transport and guidance in full, and your written quotation confirms the final details and rate before payment."],
            ["Can elderly parents travel with support?", "Tell us about mobility or health needs when you register, so accommodation, transport and assistance can be planned realistically."],
            ["What documents should I prepare first?", "Passport, CNIC and photographs. Keep names and details consistent across every document — the team will verify them with you."],
            ["How will I receive updates?", "By phone and WhatsApp on the number you register with, at every official announcement that affects your application."],
          ]} />
          <div className="mt-10">
            <CtaBand title="Begin your Hajj preparation today"
              text="Register your interest and the team will guide you through announcements, documents and preparation — step by step, with no obligation."
              primaryLabel="Register Hajj interest"
              onPrimary={() => onBook({ kind: "HAJJ", itemId: null, itemTitle: "Hajj registration interest", audience: "CUSTOMER", showRoom: true })}
              waText="Assalam o Alaikum Qafla-e-Samar, please share Hajj details." />
          </div>
        </div>
      </section>

      <RelatedServices go={go} current="hajj" />
    </main>
  );
}

function HotelsView({ data, go, onBook }: { data: Portal; go: (v: View) => void; onBook: (t: BookingTarget) => void }) {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [stars, setStars] = useState("any");
  const [sort, setSort] = useState("featured");
  const cities = ["All", ...Array.from(new Set(data.hotels.map((h) => h.city)))];
  const hotels = useMemo(() => {
    const list = data.hotels.filter((h) =>
      (city === "All" || h.city === city) &&
      (stars === "any" || (h.stars ?? 0) >= Number(stars)) &&
      `${h.name} ${h.city} ${h.address ?? ""}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") list.sort((a, b) => (a.nightlyPrice ?? Infinity) - (b.nightlyPrice ?? Infinity));
    if (sort === "price-high") list.sort((a, b) => (b.nightlyPrice ?? -1) - (a.nightlyPrice ?? -1));
    if (sort === "rating") list.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
    return list;
  }, [data.hotels, search, city, stars, sort]);
  const clear = () => { setSearch(""); setCity("All"); setStars("any"); setSort("featured"); };
  const filtered = search !== "" || city !== "All" || stars !== "any";
  return (
    <main>
      <PageHero eyebrow="Hotels" title="A stay that feels like part of the journey."
        text="Makkah and Madinah hotels selected for the way you travel — close to the Haramain, comfortable for families and groups, with nightly rates confirmed in writing."
        image={hotelRoom} alt="Comfortable hotel room prepared for guests"
        actions={<>
          <button type="button" className={goldBtn}
            onClick={() => onBook({ kind: "HOTEL", itemId: null, itemTitle: "Makkah / Madinah hotel request", audience: "CUSTOMER" })}>
            Request a hotel
          </button>
          <a className={ghostLightBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share Makkah and Madinah hotel rates.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
        </>} />
      <TrustBar />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Hotels">
        <div className="toolbar-enter mb-2 flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Stays" title="Hotels in Makkah & Madinah"
            text="Filter by city and star rating, and compare nightly rates. Final availability for your dates is confirmed by the team." />
          <div className="mb-8 flex flex-wrap gap-3">
            <Field label="Search hotels">
              <input aria-label="Search hotels" className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Hotel name, area…" />
            </Field>
            <Field label="Star rating">
              <select aria-label="Filter by star rating" className={inputCls} value={stars} onChange={(e) => setStars(e.target.value)}>
                <option value="any">Any rating</option>
                <option value="3">3 stars & above</option>
                <option value="4">4 stars & above</option>
                <option value="5">5 stars</option>
              </select>
            </Field>
            <Field label="Sort by">
              <select aria-label="Sort hotels" className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured first</option>
                <option value="price-low">Lowest nightly price</option>
                <option value="price-high">Highest nightly price</option>
                <option value="rating">Star rating</option>
              </select>
            </Field>
          </div>
        </div>
        {cities.length > 1 ? (
          <div className="toolbar-enter mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter hotels by city" style={{ animationDelay: "120ms" }}>
            {cities.map((c) => (
              <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={chipCls(city === c)}>
                {c === "All" ? "All cities" : c}
              </button>
            ))}
          </div>
        ) : null}
        {data.hotels.length === 0 ? (
          <EmptyCatalog go={go} title="Hotels & nightly rates on request"
            text="Share your dates, city and preferred distance from Haram — available hotels with rates will be sent to you." />
        ) : hotels.length === 0 ? (
          <NoResults onClear={clear} />
        ) : (
          <>
            <ResultsMeta count={hotels.length} noun={hotels.length === 1 ? "hotel" : "hotels"} onClear={filtered ? clear : undefined} />
            <div key={`${search}|${city}|${stars}|${sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((h, i) => (
                <div key={h.id} className="stagger-item h-full" style={{ animationDelay: `${(i % 9) * 80}ms` }}>
                  <HotelCard hotel={h} audience="CUSTOMER" onBook={onBook} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="Choosing your stay" title="What to consider before you book"
              text="The right hotel depends on more than the nightly rate. We help you weigh the details that shape your days in the holy cities." />
          </Reveal>
          <InfoGrid items={[
            ["Distance from Haram", "Walking distance matters most for elderly travellers and families. Tell us your preferred distance and we match hotels honestly."],
            ["Room sharing options", "Double, triple, quad, quint and sharing rooms — per-person rates make group and family stays affordable."],
            ["Meals & breakfast", "Some hotels include breakfast or meals, others are room-only. Your quotation states exactly what is included."],
            ["Check-in & check-out", "Standard hotel timings apply and early check-in depends on availability — we coordinate it with your flight times where possible."],
            ["Shuttle & transport", "Hotels further from Haram may offer shuttle services. Ask us to confirm before you choose, especially during peak season."],
            ["Peak-season availability", "Ramadan and Hajj season rooms sell out early. Booking ahead secures better locations and rates."],
          ]} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <SectionHead eyebrow="How booking works" title="Four clear steps, no surprises" />
        </Reveal>
        <StepsRow steps={[
          ["Tell us your dates", "City, dates, guests and preferred distance from Haram — a minute is all it takes."],
          ["We check live availability", "Rooms and nightly rates are confirmed against real inventory for your dates."],
          ["Written confirmation", "Hotel name, room type, nights and final rate in writing before any payment."],
          ["Stay with support", "Voucher in hand before travel, and the team reachable if plans change."],
        ]} />
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal><SectionHead eyebrow="Good to know" title="Hotel questions, answered" /></Reveal>
          <FaqSection faqs={[
            ["Are rates per room or per person?", "Hotel cards show the nightly rate; package room rates are per person. Your written quotation always states which one applies, so there is no confusion."],
            ["Can I book hotels without a package?", "Yes. Hotel-only bookings in Makkah and Madinah are available for individuals, families, groups and partner agencies."],
            ["How close are the hotels to Haram?", "Each hotel lists its distance note where available. Tell us the maximum walking distance you are comfortable with and we will only offer suitable options."],
            ["Can I request a specific hotel?", "Of course. Send the hotel name with your dates and we will check availability and the best available rate."],
            ["What if my dates change?", "Contact the team as early as possible. Changes follow the hotel's policy and availability, which we will explain before confirming anything."],
            ["When do I pay?", "After written confirmation of hotel, room type, nights and final rate. Nothing is charged through this portal."],
          ]} />
          <div className="mt-10">
            <CtaBand title="Tell us where you want to stay"
              text="Dates, city, guests and preferred distance from Haram — we reply with available hotels and nightly rates in writing."
              primaryLabel="Request a hotel"
              onPrimary={() => onBook({ kind: "HOTEL", itemId: null, itemTitle: "Makkah / Madinah hotel request", audience: "CUSTOMER" })}
              waText="Assalam o Alaikum Qafla-e-Samar, please share Makkah and Madinah hotel rates." />
          </div>
        </div>
      </section>

      <RelatedServices go={go} current="hotels" />
    </main>
  );
}

function TicketsView({ data, go, onBook }: { data: Portal; go: (v: View) => void; onBook: (t: BookingTarget) => void }) {
  const [cat, setCat] = useState(() =>
    TICKET_CATS.find(([key]) => data.tickets.some((t) => t.category === key))?.[0] ?? "ONE_WAY_GROUP");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");
  const [seatsOnly, setSeatsOnly] = useState(false);
  const inCat = data.tickets.filter((t) => t.category === cat);
  const tickets = useMemo(() => {
    const list = inCat.filter((t) =>
      (!seatsOnly || (t.availableSeats ?? 0) > 0) &&
      `${t.fromCity} ${t.toCity} ${t.airline} ${t.flightNumber ?? ""}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") list.sort((a, b) => (a.b2cPrice ?? Infinity) - (b.b2cPrice ?? Infinity));
    if (sort === "price-high") list.sort((a, b) => (b.b2cPrice ?? -1) - (a.b2cPrice ?? -1));
    if (sort === "seats") list.sort((a, b) => (b.availableSeats ?? 0) - (a.availableSeats ?? 0));
    if (sort === "date") list.sort((a, b) => (a.travelDate ?? "9999").localeCompare(b.travelDate ?? "9999"));
    return list;
  }, [inCat, search, sort, seatsOnly]);
  const clear = () => { setSearch(""); setSort("date"); setSeatsOnly(false); };
  const filtered = search !== "" || seatsOnly;
  return (
    <main>
      <PageHero eyebrow="Flight tickets" title="Find a fare that takes you further."
        text="One-way group flights, Umrah groups and Umrah package flights in one place — issued through our IATA-accredited desk on scheduled airlines."
        image={flightRunway} alt="Passenger aircraft taking off into a golden sky"
        actions={<>
          <button type="button" className={goldBtn}
            onClick={() => onBook({ kind: "GENERAL", itemId: null, itemTitle: "Flight ticket request", audience: "CUSTOMER" })}>
            Request a ticket quote
          </button>
          <a className={ghostLightBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share flight ticket fares.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
        </>} />
      <TrustBar />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Flight tickets">
        <div className="toolbar-enter mb-2 flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Choose your journey" title="Group tickets & flights"
            text="Select a category, compare routes, dates and fares. Seats are confirmed against live availability before ticketing." />
          <div className="mb-8 flex flex-wrap items-end gap-3">
            <Field label="Search flights">
              <input aria-label="Search flights" className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="City, airline, flight no…" />
            </Field>
            <Field label="Sort by">
              <select aria-label="Sort flights" className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="date">Travel date</option>
                <option value="price-low">Lowest fare</option>
                <option value="price-high">Highest fare</option>
                <option value="seats">Most seats available</option>
              </select>
            </Field>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-bold">
              <input type="checkbox" aria-label="Only flights with seats available" className="h-5 w-5 accent-[#2b1b38]"
                checked={seatsOnly} onChange={(e) => setSeatsOnly(e.target.checked)} />
              Seats available only
            </label>
          </div>
        </div>
        <div className="toolbar-enter mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Ticket categories" style={{ animationDelay: "120ms" }}>
          {TICKET_CATS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={cat === key} onClick={() => setCat(key)} className={chipCls(cat === key)}>
              {label}{data.tickets.filter((t) => t.category === key).length ? ` (${data.tickets.filter((t) => t.category === key).length})` : ""}
            </button>
          ))}
        </div>
        {inCat.length === 0 ? (
          <EmptyCatalog go={go} title="Fares on request"
            text="Group seats sell against live inventory. Tell us your route and dates and the team will share available flights with fares." />
        ) : tickets.length === 0 ? (
          <NoResults onClear={clear} />
        ) : (
          <>
            <ResultsMeta count={tickets.length} noun={tickets.length === 1 ? "flight" : "flights"} onClear={filtered ? clear : undefined} />
            <div key={`${cat}|${search}|${sort}|${seatsOnly}`} className="grid gap-4">
              {tickets.map((t, i) => (
                <div key={t.id} className="stagger-item" style={{ animationDelay: `${Math.min(i, 10) * 70}ms` }}>
                  <TicketCard ticket={t} audience="CUSTOMER" onBook={onBook} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="Understanding your ticket" title="Group fares, explained clearly"
              text="Group tickets offer strong fares on fixed dates. Here is what to check before you book — and what we confirm for you in writing." />
          </Reveal>
          <InfoGrid items={[
            ["One-way groups", "Pre-blocked seats on a single sector at group fares — ideal when your return is open or arranged separately."],
            ["Umrah groups", "Outbound and return seats planned around Umrah travel, matched with visa and hotel dates."],
            ["Umrah package flights", "Flights bundled into complete Umrah packages, so visa, hotels and travel dates align perfectly."],
            ["Baggage allowance", "Checked and hand baggage are stated on each flight. Confirm the allowance before packing — excess baggage is charged by the airline."],
            ["Names & date changes", "Tickets are issued exactly as per passport. Changes and refunds follow the airline's fare rules, explained before ticketing."],
            ["Live seat availability", "Group seats are limited and sell quickly. A seat is only yours once ticketed — we confirm before taking payment."],
          ]} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <SectionHead eyebrow="How booking works" title="Four clear steps, no surprises" />
        </Reveal>
        <StepsRow steps={[
          ["Share route & dates", "Departure city, destination, dates and passengers — or pick a listed group flight."],
          ["We check live seats", "Availability and the exact fare are confirmed against real inventory."],
          ["Written fare confirmation", "Flight, timings, baggage and final fare in writing before any payment."],
          ["Ticket issued", "E-ticket sent to you, with the team reachable for changes or questions."],
        ]} />
      </section>

      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal><SectionHead eyebrow="Good to know" title="Ticket questions, answered" /></Reveal>
          <FaqSection faqs={[
            ["What is a group ticket?", "Seats blocked in advance on a scheduled flight and sold at a group fare. Dates and flights are fixed, which is how the fare stays competitive."],
            ["Can I change my travel date?", "It depends on the airline's fare rules for that ticket. We explain change and refund conditions in writing before ticketing, so you decide with full information."],
            ["How much baggage is included?", "Each flight listing states its baggage allowance. If it is not shown, ask the team — allowances differ by airline and fare."],
            ["What details do you need to issue a ticket?", "Passenger names exactly as on passports, dates of birth and passport copies. A spelling difference can cause problems at the airport, so we verify before issuing."],
            ["Do you ticket on all airlines?", "As an IATA accredited agency we book and issue on scheduled airlines — tell us your route and we will compare the best available options."],
            ["When do I pay?", "After written confirmation of flight, timings, baggage and final fare. Nothing is charged through this portal."],
          ]} />
          <div className="mt-10">
            <CtaBand title="Need a fare for your dates?"
              text="Route, dates and passengers — we reply with available flights, baggage details and the final fare in writing."
              primaryLabel="Request a ticket quote"
              onPrimary={() => onBook({ kind: "GENERAL", itemId: null, itemTitle: "Flight ticket request", audience: "CUSTOMER" })}
              waText="Assalam o Alaikum Qafla-e-Samar, please share flight ticket fares." />
          </div>
        </div>
      </section>

      <RelatedServices go={go} current="tickets" />
    </main>
  );
}

/* ---------------- About / Contact / Lookup ---------------- */

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`h-full rounded-[1.25rem] border bg-white px-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${open ? "border-[var(--gold)]/70" : "border-[var(--border)] hover:border-[var(--gold)]/50"}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-bold">
        {question}
        <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg transition-all duration-300 ${open ? "rotate-45 bg-[var(--gold)] text-[var(--violet)]" : "bg-[var(--surface-muted)] text-[var(--gold-dark)]"}`}>+</span>
      </button>
      <div className={`accordion-body ${open ? "open" : ""}`}>
        <div className="accordion-inner">
          <p className="pb-5 text-sm leading-relaxed text-[var(--dim)]">{answer}</p>
        </div>
      </div>
    </div>
  );
}

function AboutView({ go }: { go: (v: View) => void }) {
  const faqs: Array<[string, string]> = [
    ["How do I book a trip with Qafla-e-Samar (PVT) Ltd?", "Choose a package, hotel or flight on this portal and send a booking request, or message the team on WhatsApp. We confirm availability and the final rate before any payment."],
    ["Can I customize my travel itinerary?", "Yes. Visa only, private or sharing transport, specific hotels, extra nights — tell us your dates and priorities and we shape the plan around you."],
    ["How can I reach you if plans change during my trip?", `Call our helpline at ${TEAM[0]?.phone} or contact us on WhatsApp. For immediate safety or medical emergencies, contact the local emergency services first.`],
    ["How does payment work for a booking?", "Payment details are shared in the written quotation or booking confirmation from our team. Nothing is charged through this portal."],
    ["Are there any hidden fees or charges?", "Prices shown are guidance and can change with availability, supplier rates, exchange rates, taxes and travel dates. The final price is the one in your written quotation."],
    ["What if I need to cancel or change a booking?", "Contact the team as early as possible. Changes and cancellations follow the terms in your booking confirmation and supplier rules."],
  ];
  const services: Array<[View, string, string]> = [
    ["umrah", "Umrah Packages", "Complete packages, visa only, private or sharing transport and hotels in Makkah & Madinah."],
    ["hajj", "Hajj Services", "Registration interest, document guidance and honest updates at every official step."],
    ["hotels", "Hotels", "Makkah & Madinah stays selected around your budget and distance from the Haramain."],
    ["tickets", "Flights & Group Tickets", "One-way groups, Umrah groups and package flights through our IATA-accredited desk."],
    ["partner", "Partner / B2B Desk", "Dedicated support and partner rates for travel agencies and tour operators."],
    ["contact", "Visa Consultancy", "Umrah visa guidance with document checking before submission, so delays are caught early."],
  ];
  return (
    <main>
      <PageHero eyebrow="About us" title="Travel with clarity, care, and confidence."
        text="Qafla-e-Samar (PVT) Ltd supports Hajj and Umrah journeys, flights, hotels and visa consultancy from Rawalpindi Cantt — for individual travellers, families, groups and partner agencies."
        image={madinahSunset} alt="Green dome of the Prophet's Mosque at sunset"
        actions={<>
          <button type="button" className={goldBtn} onClick={() => go("contact")}>Contact our team</button>
          <a className={ghostLightBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share details about your services.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
        </>} />
      <TrustBar />

      {/* Who we are */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Who we are">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal variant="left">
            <SectionHead eyebrow="Who we are" title="Human support, thoughtfully applied" />
            <div className="space-y-4 text-[15px] leading-relaxed text-[var(--dim)]">
              <p>We start with your destination, dates, and priorities, then help you review relevant options. Flights, accommodation, documentation, and trip details come together in a clearer process.</p>
              <p>Our team explains the available choices and next steps, so you can make informed decisions — from flights and hotels to Umrah, Hajj, and visa consultancy, we support journeys at every stage.</p>
              <p>We work with individual travellers, families, groups, corporate organisations, government institutions and partner travel agencies. Our IATA accreditation supports established ticketing processes and informed airline booking assistance.</p>
            </div>
            <blockquote className="card-lift mt-6 rounded-[1.5rem] border border-[var(--gold)]/50 bg-[var(--surface-warm)] p-6">
              <p className="font-display text-xl font-bold leading-snug text-[var(--violet)] sm:text-2xl">
                “We believe not only business but strong Relationship.”
              </p>
              <footer className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--gold-dark)]">
                Qafla-e-Samar (PVT) Ltd · Rawalpindi Cantt
              </footer>
            </blockquote>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <span className="flex items-center gap-3">
                <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-white px-2 shadow-sm ring-1 ring-[var(--border)]">
                  <img src={iataLogo} alt="IATA accredited agency" className="max-h-11 w-auto" />
                </span>
                <span className="text-sm font-bold leading-snug">IATA<br />accredited agency</span>
              </span>
              <span>
                <span className="font-display block text-3xl font-bold"><AnimatedNumber value={20} suffix="+" /></span>
                <span className="text-xs uppercase tracking-widest text-[var(--dim)]">Years of experience</span>
              </span>
              <span>
                <span className="font-display block text-3xl font-bold">6</span>
                <span className="text-xs uppercase tracking-widest text-[var(--dim)]">Service areas, one team</span>
              </span>
            </div>
          </Reveal>
          <Reveal variant="right" className="relative">
            <div className="img-zoom overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-lift)]">
              <img src={makkahNight} alt="Masjid al-Haram in Makkah illuminated at night" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <div className="img-zoom float-soft absolute -bottom-8 left-4 hidden w-56 overflow-hidden rounded-[1.25rem] shadow-[var(--shadow-lift)] ring-4 ring-white sm:block lg:-left-8">
              <img src={madinahSunrise} alt="Prophet's Mosque in Madinah at sunrise" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <p className="mt-4 text-right text-xs font-bold uppercase tracking-[0.18em] text-[var(--gold-dark)] sm:mt-12">
              Makkah · Madinah · Beyond
            </p>
          </Reveal>
        </div>
      </section>

      {/* What we do */}
      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="What we do" title="Every part of the journey, under one roof"
              text="Take a complete package, or pick only the parts you need. Each service is handled by the same team, so nothing falls between desks." />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(([view, title, text], i) => (
              <Reveal key={title} delay={(i % 3) * 90} className="h-full">
                <button type="button" onClick={() => go(view)} aria-label={`Open ${title}`}
                  className="card-lift group flex h-full w-full flex-col rounded-[1.5rem] border border-[var(--border)] bg-white p-6 text-left shadow-[var(--shadow-card)]">
                  <span className="group-bob inline-block self-start rounded-full bg-[var(--surface-warm)] px-2.5 py-1 text-[11px] font-bold tracking-[0.22em] text-[var(--gold-dark)] ring-1 ring-[var(--gold)]/40">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display mt-2 text-xl font-bold leading-snug">{title}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{text}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-dark)]">
                    Explore <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values + who we serve */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <SectionHead eyebrow="How we work" title="The standards behind every booking" />
        </Reveal>
        <InfoGrid items={[
          ["Clarity before payment", "Complete details and the final rate in a written quotation before you pay anything. Nothing is charged through this portal."],
          ["Honest availability", "Visa, flight and hotel availability is checked live for your exact dates — and if something cannot be confirmed, we say so plainly."],
          ["Documents checked early", "Names, dates and passport details are verified before submission, so avoidable visa and ticketing delays are caught in time."],
          ["One coordinated plan", "Tickets, accommodation, transport, tours and visa support come together in a single conversation with one accountable team."],
          ["Support that stays close", "A real person on call and WhatsApp before departure, during your journey, and after you return home."],
          ["Relationships over transactions", "Families, groups and partner agencies return because the relationship matters more than a single booking."],
        ]} />

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <Reveal variant="left">
            <SectionHead eyebrow="Who we serve" title="Built for every kind of traveller" />
            <Checklist items={[
              "Individual travellers and first-time Umrah pilgrims",
              "Families travelling with children or elderly parents",
              "Groups and community / mosque delegations",
              "Corporate organisations and government institutions",
              "Partner travel agencies through the B2B desk",
              "Travellers who need visa only, hotels or tickets alone",
            ]} />
          </Reveal>
          <Reveal variant="right">
            <SectionHead eyebrow="Visit us" title="Our office in Rawalpindi Cantt" />
            <div className="gradient-pan relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[var(--violet-deep)] via-[var(--violet)] to-[var(--violet-soft)] p-6 text-white shadow-[var(--shadow-lift)] sm:p-8">
              <div aria-hidden="true" className="pattern-lattice drift-lattice pointer-events-none absolute inset-0 opacity-60" />
              <span aria-hidden="true" className="float-slow absolute right-7 top-6 h-3 w-3 rotate-45 bg-[var(--gold)]/60" />
              <p className="relative text-xs font-bold uppercase tracking-[0.22em] text-[var(--gold)]">Head office</p>
              <address className="font-display relative mt-3 text-2xl font-bold not-italic leading-snug">
                Office No. 17, First Floor,<br />Shalimar Plaza, Aziz Bhatti Road,<br />Rawalpindi Cantt
              </address>
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                {TEAM.map((person, i) => (
                  <span key={person.phone} className="inline-flex items-center gap-3">
                    {i > 0 ? <span aria-hidden="true" className="text-white/40">·</span> : null}
                    <a className="font-bold text-white hover:text-[var(--gold)]" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
                  </span>
                ))}
              </p>
              <a className="mt-1.5 block text-sm font-semibold text-white/90 hover:text-[var(--gold)]" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <div className="mt-6 flex flex-wrap gap-3">
                <a className={goldBtn} target="_blank" rel="noreferrer"
                  href="https://maps.google.com/?q=Office+No.+17,+Shalimar+Plaza,+Aziz+Bhatti+Road,+Rawalpindi">
                  Get directions
                </a>
                <button type="button" className={ghostLightBtn} onClick={() => go("contact")}>All contact options</button>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <SectionHead eyebrow="Booking process" title="Four clear steps, no surprises" />
        </Reveal>
        <StepsRow steps={BOOKING_STEPS} />
      </section>

      {/* FAQ + CTA */}
      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
            <SectionHead eyebrow="FAQs" title="The useful answers, in one place."
              text="Straightforward guidance for searching, tracking, booking, and getting support." />
          </Reveal>
          <FaqSection faqs={faqs} />
          <div className="mt-10">
            <CtaBand title="Planning a journey? Start with a conversation."
              text="Tell us your dates, passengers and priorities — the team will reply with clear options and a written quotation before any payment."
              primaryLabel="Contact our team"
              onPrimary={() => go("contact")}
              waText="Assalam o Alaikum Qafla-e-Samar, please share details about your services." />
          </div>
        </div>
      </section>
    </main>
  );
}

function ContactView({ go }: { go: (v: View) => void }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "General enquiry", message: "" });
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const chooseTopic = (subject: string) => {
    setForm((f) => ({ ...f, subject }));
    formRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };
  const submit = useMutation({
    mutationFn: () => api.createContactMessage({
      name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || null,
      subject: form.subject, message: form.message.trim(),
    }),
    onSuccess: (r) => setReference(r.reference),
    onError: (e) => setError(e instanceof Error ? e.message : "Message could not be saved."),
  });
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please enter your name.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid WhatsApp number with country code.");
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return setError("Please enter a valid email address, or leave it blank.");
    if (!form.message.trim()) return setError("Please write your message.");
    setError("");
    submit.mutate();
  };
  const topics = ["General enquiry", "Umrah package", "Hajj", "Hotel booking", "Flight ticket", "Visa only", "Partner / B2B"];
  const channels: Array<{ icon: string; title: string; text: string; action: string; href: string; external?: boolean }> = [
    { icon: "☎", title: "Call us", text: TEAM[0]?.phone ?? "", action: "Call now", href: `tel:${(TEAM[0]?.phone ?? "").replace(/\s/g, "")}` },
    { icon: "✆", title: "WhatsApp", text: "Fastest for rates & details", action: "Chat now", href: waLink("Assalam o Alaikum Qafla-e-Samar, please share details."), external: true },
    { icon: "✉", title: "Email us", text: EMAIL, action: "Write email", href: `mailto:${EMAIL}` },
    { icon: "⌖", title: "Visit office", text: "Shalimar Plaza, Rawalpindi Cantt", action: "Get directions", href: "https://maps.google.com/?q=Office+No.+17,+Shalimar+Plaza,+Aziz+Bhatti+Road,+Rawalpindi", external: true },
  ];
  return (
    <main>
      <PageHero eyebrow="Contact us" title="Talk to the Qafla e Samar team."
        text="Call, WhatsApp, email or visit our Rawalpindi Cantt office — a real person will reply with clear details and next steps."
        image={airportTerminal} alt="Travellers walking through an airport terminal at golden hour"
        actions={<>
          <a className={goldBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share details.")} target="_blank" rel="noreferrer">
            WhatsApp the team
          </a>
          <a className={ghostLightBtn} href={`tel:${(TEAM[0]?.phone ?? "").replace(/\s/g, "")}`}>
            Call {TEAM[0]?.phone}
          </a>
        </>} />
      <TrustBar />

      {/* Quick channels */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8" aria-label="Ways to reach us">
        <Reveal>
          <SectionHead eyebrow="Ways to reach us" title="Choose the channel that suits you"
            text="For rates and availability, WhatsApp is usually quickest. For documents and detailed itineraries, email works best." />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => (
            <Reveal key={c.title} delay={i * 90} variant="zoom" className="h-full">
              <a href={c.href} {...(c.external ? { target: "_blank", rel: "noreferrer" } : {})}
                aria-label={`${c.title}: ${c.text}`}
                className="card-lift group flex h-full flex-col rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
                <span aria-hidden="true" className="group-bob flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-warm)] text-xl text-[var(--gold-dark)] ring-1 ring-[var(--gold)]/50">
                  {c.icon}
                </span>
                <span className="font-display mt-4 text-xl font-bold">{c.title}</span>
                <span className="mt-1 flex-1 break-words text-sm leading-relaxed text-[var(--dim)]">{c.text}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--gold-dark)]">
                  {c.action} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>

        {/* Topic routing */}
        <Reveal className="mt-12">
          <h2 className="font-display text-2xl font-bold">What is your enquiry about?</h2>
          <p className="mt-1.5 text-sm text-[var(--dim)]">Pick a topic and the message form below is set up for you.</p>
          <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label="Enquiry topic">
            {topics.map((topic) => (
              <button key={topic} type="button" aria-pressed={form.subject === topic}
                onClick={() => chooseTopic(topic)} className={chipCls(form.subject === topic)}>
                {topic}
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Details + form */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
        <div>
          <SectionHead eyebrow="Contact details" title="Call or WhatsApp the team" />
          <article className="card-lift rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
            <ul className="grid gap-2">
              {TEAM.map((person) => (
                <li key={person.phone} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-2 py-2 transition duration-300 hover:translate-x-1 hover:bg-[var(--surface-warm)]">
                  <a className="text-lg font-bold tabular-nums tracking-wide hover:text-[var(--gold-dark)]"
                    href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
                  <span className="flex gap-2">
                    <a className={outlineBtn} href={`tel:${person.phone.replace(/\s/g, "")}`} aria-label={`Call ${person.phone}`}>Call</a>
                    <a className={goldBtn} href={waLink("Assalam o Alaikum Qafla-e-Samar, please share details.", person.wa)}
                      target="_blank" rel="noreferrer" aria-label={`WhatsApp ${person.phone}`}>WhatsApp</a>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-[var(--border)] px-2 pt-4 text-sm leading-relaxed text-[var(--dim)]">
              Already sent a request? Keep your reference code ready, or track it online.
            </p>
            <button type="button" className={`${outlineBtn} mt-3`} onClick={() => go("lookup")}>Track my request →</button>
          </article>

          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <a className="card-lift block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-5" href={`mailto:${EMAIL}`}>
              <span className="block text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">Email us</span>
              <span className="mt-1.5 block break-all font-semibold">{EMAIL}</span>
              <span className="block break-all font-semibold">{EMAIL2}</span>
            </a>
            <div className="card-lift block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-5">
              <span className="block text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">Office phones</span>
              <span className="mt-1.5 grid gap-1">
                {OFFICE_PHONES.map((ph) => (
                  <a key={ph} className="font-semibold tabular-nums hover:text-[var(--gold-dark)]" href={`tel:+92${ph.slice(1).replace("-", "")}`}>{ph}</a>
                ))}
              </span>
            </div>
            <a className="card-lift block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-5 sm:col-span-2" target="_blank" rel="noreferrer"
              href="https://maps.google.com/?q=Office+No.+17,+Shalimar+Plaza,+Aziz+Bhatti+Road,+Rawalpindi">
              <span className="block text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">Visit our office · Get directions →</span>
              <address className="mt-1.5 block font-semibold not-italic leading-relaxed">{OFFICE}</address>
            </a>
            <a className="card-lift block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-5 sm:col-span-2"
              href="https://www.qstravels.com" target="_blank" rel="noreferrer">
              <span className="block text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">Website</span>
              <span className="mt-1.5 block font-semibold">www.qstravels.com</span>
            </a>
          </div>

          <div className="card-lift mt-5 flex items-center gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-card)]">
            <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-white px-2 ring-1 ring-[var(--border)]">
              <img src={iataLogo} alt="IATA accredited agency" className="max-h-11 w-auto" />
            </span>
            <p className="text-sm leading-relaxed text-[var(--dim)]">
              <strong className="text-[var(--text)]">IATA accredited agency.</strong>{" "}
              Established ticketing processes and informed airline booking assistance, from Rawalpindi Cantt.
            </p>
          </div>
        </div>

        <div ref={formRef} className="panel-enter scroll-mt-28 self-start rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] sm:p-8 lg:sticky lg:top-28">
          <SectionHead eyebrow="Send a message" title="How can we help?"
            text="Share your dates and passengers and the team replies on your WhatsApp number with clear options." />
          {reference ? (
            <div className="result-pop text-center">
              <SuccessCheck />
              <h3 className="font-display mt-3 text-xl font-bold">Message saved</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                Reference <strong className="text-[var(--text)]">{reference}</strong> — the team will contact you on {form.phone}.
                Keep this reference for follow-up.
              </p>
              <a className={`${goldBtn} mt-5 w-full`} target="_blank" rel="noreferrer"
                href={waLink(`Assalam o Alaikum Qafla e Samar (${reference}): ${form.message}`)}>
                Also send on WhatsApp
              </a>
              <button type="button" className={`${outlineBtn} mt-3 w-full`} onClick={() => go("lookup")}>
                Track my request
              </button>
              <button type="button" className={`${outlineBtn} mt-3 w-full`}
                onClick={() => { setReference(""); setForm({ name: "", phone: "", email: "", subject: "General enquiry", message: "" }); }}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name *"><input {...FIELDS.createContactMessage.name} aria-label="Your name" className={inputCls} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Full name" /></Field>
                <Field label="WhatsApp number *"><input {...FIELDS.createContactMessage.phone} aria-label="WhatsApp number" className={inputCls} value={form.phone} onChange={set("phone")} placeholder="+92 300 1234567" autoComplete="tel" inputMode="tel" /></Field>
              </div>
              <Field label="Email (optional)"><input {...FIELDS.createContactMessage.email} aria-label="Email" className={inputCls} value={form.email} onChange={set("email")} type="email" autoComplete="email" placeholder="you@example.com" /></Field>
              <Field label="Subject">
                <select aria-label="Subject" className={inputCls} value={form.subject} onChange={set("subject")}>
                  {topics.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Message *">
                <textarea {...FIELDS.createContactMessage.message} aria-label="Message" className={inputCls} rows={5} value={form.message} onChange={set("message")}
                  placeholder="Service, travel dates, passengers, route — share every detail you have…" />
              </Field>
              {error ? <p role="alert" className="shake rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
              <button type="submit" className={`${goldBtn} w-full`} disabled={submit.isPending}>
                {submit.isPending ? <><Spinner /> Saving…</> : "Send message"}
              </button>
              <p className="text-center text-xs leading-relaxed text-[var(--dim)]">
                Your details are used only to respond to this enquiry. Nothing is charged through this portal —
                payment details come later, in your written quotation.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* Before you message + FAQ */}
      <section className="bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <Reveal variant="left">
              <SectionHead eyebrow="Before you message" title="Include these for a faster, exact reply" />
              <Checklist
                items={[
                  "The service you need — Umrah, Hajj, hotel, ticket or visa only",
                  "Preferred travel dates and how flexible they are",
                  "Number of passengers — adults, children and infants",
                  "Departure city and preferred route, if known",
                  "Room preference — sharing, quint, quad, triple or double",
                  "Any special needs — elderly parents, wheelchair, extra nights",
                ]}
                note="With these details the team can check live availability and reply with complete options instead of asking follow-up questions." />
            </Reveal>
            <Reveal variant="right">
              <SectionHead eyebrow="Good to know" title="Contact questions, answered" />
              <div className="grid gap-3.5">
                {([
                  ["How will the team reply to my message?", "On the WhatsApp number you provide in the form. Keep your reference code ready so the team can find your enquiry quickly."],
                  ["I already sent a booking request. How do I follow up?", "Use Track my request with your reference code and phone number to see its current status, or WhatsApp the team with the reference."],
                  ["Can I visit the office in person?", `Yes — ${OFFICE}. Tap Get directions above, or call ahead on ${OFFICE_PHONES[0]} so the right person is available for you.`],
                  ["I am a travel agency. Who do I contact?", "Choose Partner / B2B as your topic above, or open the Become a partner page to request partner rates and the partner desk."],
                  ["What if plans change during my trip?", `Call ${TEAM[0]?.phone} or message us on WhatsApp. For immediate safety or medical emergencies, contact the local emergency services first.`],
                ] as Array<[string, string]>).map(([q, a]) => (
                  <FaqItem key={q} question={q} answer={a} />
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold">Prefer to browse first?</h3>
                <p className="mt-1 text-sm text-[var(--dim)]">Explore packages, hotels and flights — then send a request in a minute.</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {([["umrah", "Umrah"], ["hajj", "Hajj"], ["hotels", "Hotels"], ["tickets", "Tickets"], ["about", "About us"]] as Array<[View, string]>).map(([view, label]) => (
                  <button key={view} type="button" onClick={() => go(view)} className={outlineBtn}>{label}</button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function LookupView() {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Booking | null | undefined>(undefined);
  const [error, setError] = useState("");
  const lookup = useMutation({
    mutationFn: () => api.lookupBooking({ reference: reference.trim(), phone: phone.trim() }),
    onSuccess: (r) => { setResult(r.booking); setError(""); },
    onError: (e) => setError(e instanceof Error ? e.message : "Lookup failed."),
  });
  const progressSteps = ["PENDING", "CONTACTED", "CONFIRMED", "COMPLETED"];
  const progressIndex = result ? progressSteps.indexOf(result.status) : -1;
  return (
    <main className="relative mx-auto max-w-2xl overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <span aria-hidden="true" className="float-slow absolute right-8 top-10 hidden h-3 w-3 rotate-45 bg-[var(--gold)]/50 sm:block" />
      <span aria-hidden="true" className="float-slower absolute right-24 top-28 hidden h-2 w-2 rotate-45 bg-[var(--gold)]/40 sm:block" />
      <Reveal variant="zoom">
        <span className="relative mb-6 flex h-20 w-20 items-center justify-center">
          <span aria-hidden="true" className="logo-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--gold)]/70" />
          <span className="float-soft flex h-16 w-16 items-center justify-center rounded-full bg-[var(--violet)] shadow-[var(--shadow-lift)]">
            <img src={logo} alt="" className="h-12 w-12 rounded-full object-cover" />
          </span>
        </span>
        <SectionHead eyebrow="Track request" title="Check your booking request"
          text="Enter the reference you received (for example QS-ABC123) and the WhatsApp number used for the request." />
      </Reveal>
      <Reveal delay={120}>
      <form className="grid gap-4 rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] sm:p-8"
        onSubmit={(e) => { e.preventDefault();
          if (!reference.trim() || !phone.trim()) { setError("Enter both your reference and WhatsApp number."); return; }
          if (phone.replace(/\D/g, "").length < 10) { setError("Enter the full WhatsApp number with country code."); return; }
          setError(""); lookup.mutate(); }}>
        <Field label="Reference"><input {...FIELDS.lookupBooking.reference} aria-label="Booking reference" className={inputCls} value={reference} onChange={(e) => { setReference(e.target.value); setResult(undefined); }} placeholder="QS-XXXXXX" /></Field>
        <Field label="WhatsApp number"><input {...FIELDS.lookupBooking.phone} aria-label="WhatsApp number for lookup" className={inputCls} value={phone} onChange={(e) => { setPhone(e.target.value); setResult(undefined); }} placeholder="+92 300 1234567" inputMode="tel" /></Field>
        {error ? <p role="alert" className="shake rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <button type="submit" className={`${goldBtn} group w-full`} disabled={lookup.isPending}>
          {lookup.isPending ? <><Spinner /> Checking…</> : <>Check status <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span></>}
        </button>
      </form>
      </Reveal>
      {lookup.isPending ? (
        <div className="panel-enter mt-5 grid gap-3 rounded-[1.75rem] border border-[var(--border)] bg-white p-6" aria-busy="true" aria-label="Checking your request">
          <div className="skeleton h-6 w-2/3 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded-full" />
          <div className="skeleton h-4 w-3/5 rounded-full" />
        </div>
      ) : null}
      {result === null ? (
        <p className="result-pop mt-5 rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-800">
          No request found with that reference and number. Check both, or WhatsApp the team at {TEAM[0]?.phone}.
        </p>
      ) : result ? (
        <article className="result-pop mt-5 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-warm)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold">{result.itemTitle}</h3>
            <StatusPill status={result.status} />
          </div>
          {result.status === "CANCELLED" ? (
            <p className="notice-pop mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              This request was cancelled. WhatsApp the team if you would like to restart it.
            </p>
          ) : (
            <div className="mt-6" aria-label={`Request progress: ${result.status.toLowerCase()}`}>
              <div className="relative mx-2">
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--border)]" />
                <span aria-hidden="true" className="bar-anim absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold)]"
                  style={{ width: `${progressIndex <= 0 ? 0 : (progressIndex / (progressSteps.length - 1)) * 100}%` }} />
                <ol className="relative flex items-center justify-between">
                  {progressSteps.map((step, i) => (
                    <li key={step} className="flex flex-col items-center gap-2">
                      <span aria-hidden="true"
                        className={`check-pop flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ring-4 ring-[var(--surface-warm)] ${i < progressIndex ? "bg-[var(--gold)] text-[var(--violet)]" : i === progressIndex ? "pulse-dot bg-[var(--violet)] text-[var(--gold)]" : "bg-white text-[var(--dim)] ring-1 ring-[var(--border)]"}`}
                        style={{ animationDelay: `${i * 140}ms` }}>
                        {i < progressIndex ? "✓" : i + 1}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${i === progressIndex ? "text-[var(--violet)]" : "text-[var(--dim)]"}`}>
                        {step === "PENDING" ? "Received" : step === "CONTACTED" ? "Contacted" : step === "CONFIRMED" ? "Confirmed" : "Completed"}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="stagger-item"><dt className="text-[var(--dim)]">Reference</dt><dd className="font-bold">{result.reference}</dd></div>
            <div className="stagger-item" style={{ animationDelay: "80ms" }}><dt className="text-[var(--dim)]">Requested</dt><dd className="font-semibold">{prettyDate(result.createdAt)}</dd></div>
            <div className="stagger-item" style={{ animationDelay: "160ms" }}><dt className="text-[var(--dim)]">Name</dt><dd className="font-semibold">{result.contactName}</dd></div>
            <div className="stagger-item" style={{ animationDelay: "240ms" }}><dt className="text-[var(--dim)]">Passengers</dt><dd className="font-semibold">{result.adults} adults · {result.children} children · {result.infants} infants</dd></div>
            {result.travelDate ? <div><dt className="text-[var(--dim)]">Travel date</dt><dd className="font-semibold">{result.travelDate}</dd></div> : null}
            {result.roomType ? <div><dt className="text-[var(--dim)]">Room</dt><dd className="font-semibold">{result.roomType}</dd></div> : null}
          </dl>
          <a className={`${goldBtn} mt-5`} target="_blank" rel="noreferrer"
            href={waLink(`Assalam o Alaikum Qafla e Samar, please share the status of my booking request ${result.reference}.`)}>
            Ask team on WhatsApp
          </a>
        </article>
      ) : null}
    </main>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "CONFIRMED" || status === "APPROVED" || status === "COMPLETED" ? "bg-emerald-100 text-emerald-800"
    : status === "CANCELLED" || status === "REJECTED" ? "bg-rose-100 text-rose-800"
    : status === "CONTACTED" || status === "READ" ? "bg-sky-100 text-sky-800"
    : "bg-amber-100 text-amber-800";
  return <span key={status} className={`pill-pop rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${tone}`}>{status}</span>;
}

/* ---------------- Partner ---------------- */

function PartnerView({ onBook }: { onBook: (t: BookingTarget) => void }) {
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [showOptional, setShowOptional] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [catalogTab, setCatalogTab] = useState<"all" | "packages" | "tickets" | "hotels">("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [form, setForm] = useState({
    businessName: "", businessType: "TRAVEL_AGENCY", contactName: "", phone: "", email: "", city: "", message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"businessName" | "contactName" | "phone" | "city" | "email", string>>>({});
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setFieldErrors((errs) => ({ ...errs, [k]: undefined }));
  };
  const submit = useMutation({
    mutationFn: () => api.createPartnerRequest({
      businessName: form.businessName.trim(),
      businessType: form.businessType as "TRAVEL_AGENCY" | "TOUR_OPERATOR" | "CORPORATE" | "OTHER",
      contactName: form.contactName.trim(), phone: form.phone.trim(),
      email: form.email.trim() || null, city: form.city.trim(), message: form.message.trim() || null,
    }),
    onSuccess: (r) => { setReference(r.reference); setError(""); },
    onError: (e) => setError(e instanceof Error ? e.message : "Partner request could not be saved. Please try again."),
  });

  const [partnerPhone, setPartnerPhone] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [catalogCreds, setCatalogCreds] = useState({ phone: "", code: "" });
  const catalog = useQuery({
    queryKey: ["partner-catalog", catalogCreds.phone, catalogCreds.code],
    queryFn: () => api.getPartnerCatalog({ phone: catalogCreds.phone, code: catalogCreds.code }),
    enabled: catalogCreds.phone.length >= 7 && catalogCreds.code.length >= 4,
  });
  const approved = catalog.data?.approved === true;

  const goToStart = (next: "new" | "existing") => {
    setMode(next);
    window.requestAnimationFrame(() => {
      document.getElementById("partner-start")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start",
      });
    });
  };

  const submitRequest = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldErrors = {};
    if (!form.businessName.trim()) errs.businessName = "Write your agency / business name.";
    if (!form.contactName.trim()) errs.contactName = "Write your name.";
    if (form.phone.replace(/\D/g, "").length < 10) errs.phone = "Write a valid WhatsApp number with country code, e.g. +92 300 1234567.";
    if (!form.city.trim()) errs.city = "Write your city.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = "This email does not look correct — fix it or leave it blank.";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      if (errs.email) setShowOptional(true);
      setError("Please fill the highlighted fields, then press send again.");
      return;
    }
    setError("");
    submit.mutate();
  };

  const waPartnerText = [
    "Assalam o Alaikum Qafla-e-Samar, I want to become a partner.",
    form.businessName.trim() ? `Business: ${form.businessName.trim()}` : "",
    form.contactName.trim() ? `Name: ${form.contactName.trim()}` : "",
    form.city.trim() ? `City: ${form.city.trim()}` : "",
    form.phone.trim() ? `WhatsApp: ${form.phone.trim()}` : "",
    "Please guide me and share partner rates.",
  ].filter(Boolean).join("\n");

  const fieldError = (key: keyof typeof fieldErrors) =>
    fieldErrors[key] ? <span role="alert" className="mt-1.5 block text-[13px] font-semibold text-rose-700">{fieldErrors[key]}</span> : null;
  const errRing = (key: keyof typeof fieldErrors) =>
    fieldErrors[key] ? "border-rose-400 ring-4 ring-rose-100" : "";

  const search = catalogSearch.trim().toLowerCase();
  const matchSearch = (text: string) => !search || text.toLowerCase().includes(search);
  const visiblePackages = (catalog.data?.packages ?? []).filter((p) =>
    matchSearch(`${p.name} ${p.destination} ${p.packageType} ${p.makkahHotel ?? ""} ${p.madinahHotel ?? ""}`));
  const visibleTickets = (catalog.data?.tickets ?? []).filter((t) =>
    matchSearch(`${t.fromCity} ${t.toCity} ${t.airline} ${t.flightNumber ?? ""} ${t.category}`));
  const visibleHotels = (catalog.data?.hotels ?? []).filter((h) =>
    matchSearch(`${h.name} ${h.city} ${h.country}`));
  const catalogTabs: Array<["all" | "packages" | "tickets" | "hotels", string, number]> = [
    ["all", "All", (catalog.data?.packages.length ?? 0) + (catalog.data?.tickets.length ?? 0) + (catalog.data?.hotels.length ?? 0)],
    ["packages", "Packages", catalog.data?.packages.length ?? 0],
    ["tickets", "Flights", catalog.data?.tickets.length ?? 0],
    ["hotels", "Hotels", catalog.data?.hotels.length ?? 0],
  ];
  const nothingVisible =
    (catalogTab === "all" || catalogTab === "packages" ? visiblePackages.length === 0 : true) &&
    (catalogTab === "all" || catalogTab === "tickets" ? visibleTickets.length === 0 : true) &&
    (catalogTab === "all" || catalogTab === "hotels" ? visibleHotels.length === 0 : true);

  return (
    <main>
      <PageHero eyebrow="Become a partner" title="Partner with us in 3 easy steps."
        text="For travel agencies and tour operators: get partner rates on Umrah packages, visa, hotels, transport and group flights — one team handles everything for your customers."
        image={madinahNight} alt="Minarets of the Prophet's Mosque in Madinah at night"
        actions={<>
          <button type="button" className={goldBtn} onClick={() => goToStart("new")}>Start — it takes 1 minute</button>
          <button type="button" className={ghostLightBtn} onClick={() => goToStart("existing")}>I already have a code</button>
        </>} />
      <TrustBar />

      {/* How it works — 3 simple steps */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-label="How becoming a partner works">
        <Reveal><SectionHead eyebrow="How it works" title="Simple from start to finish"
          text="No documents and no payment to send a request. Just your business name and WhatsApp number." /></Reveal>
        <ol className="grid gap-5 md:grid-cols-3">
          {[
            ["Send a short request", "Fill only 4 things below — business name, your name, WhatsApp number and city. Or simply message us on WhatsApp."],
            ["We approve and give you a code", "Our team checks your request, approves it and shares your secret partner code on WhatsApp."],
            ["See partner rates and book", "Open this page, enter your number and code, and book packages, flights and hotels at partner rates for your customers."],
          ].map(([title, text], i) => (
            <Reveal key={title} delay={i * 100} className="h-full">
              <li className="card-lift group relative h-full rounded-[1.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--violet)] font-display text-xl font-bold text-[var(--gold)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{text}</p>
                {i < 2 ? <span aria-hidden="true" className="step-arrow absolute -right-4 top-12 z-10 hidden text-xl text-[var(--gold-dark)] md:block">→</span> : null}
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={120}>
          <div className="mt-6 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-6 shadow-[var(--shadow-card)] sm:p-7">
            <h3 className="font-display text-xl font-bold">What partners get</h3>
            <ul className="mt-4 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
              {[
                "Partner (B2B) rates on packages, hotels and group flights",
                "Umrah visa only — with or without transport",
                "Private and sharing transport in Saudi Arabia",
                "Complete Umrah packages to sell under your own agency name",
                "One team for visa, flights, hotels and transport",
                "Your booking requests saved on your number, easy to follow",
              ].map((item, i) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <span aria-hidden="true" className="check-pop mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-[13px] font-bold text-[var(--violet)]" style={{ animationDelay: `${i * 80}ms` }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* One simple choice: new partner OR existing partner */}
      <section id="partner-start" className="scroll-mt-28 border-y border-[var(--border)] bg-[var(--surface-muted)]">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <Reveal>
            <div className="text-center">
              <div className="flex justify-center"><Eyebrow>Start here</Eyebrow></div>
              <h2 className="font-display mt-3 text-3xl font-bold leading-tight sm:text-4xl">Which one are you?</h2>
              <p className="mx-auto mt-2 max-w-xl text-[15px] text-[var(--dim)]">Choose one — we will show only that form, nothing extra.</p>
            </div>
          </Reveal>

          <div className="toolbar-enter mt-7 grid gap-3 sm:grid-cols-2" role="group" aria-label="Choose partner option">
            <button type="button" aria-pressed={mode === "new"} onClick={() => setMode("new")}
              className={`rounded-[1.25rem] border-2 p-5 text-left transition duration-300 hover:-translate-y-0.5 ${mode === "new" ? "border-[var(--gold)] bg-white shadow-[var(--shadow-lift)]" : "border-[var(--border)] bg-white/70 hover:border-[var(--gold)]/60"}`}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-bold ${mode === "new" ? "bg-[var(--gold)] text-[var(--violet)]" : "bg-[var(--surface-muted)] text-[var(--dim)]"}`}>1</span>
              <span className="mt-3 block text-base font-bold">I am new</span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">I want to become a partner and get partner rates.</span>
              {mode === "new" ? <span className="chip-active mt-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">✓ Selected — form below</span> : null}
            </button>
            <button type="button" aria-pressed={mode === "existing"} onClick={() => setMode("existing")}
              className={`rounded-[1.25rem] border-2 p-5 text-left transition duration-300 hover:-translate-y-0.5 ${mode === "existing" ? "border-[var(--gold)] bg-white shadow-[var(--shadow-lift)]" : "border-[var(--border)] bg-white/70 hover:border-[var(--gold)]/60"}`}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-bold ${mode === "existing" ? "bg-[var(--gold)] text-[var(--violet)]" : "bg-[var(--surface-muted)] text-[var(--dim)]"}`}>2</span>
              <span className="mt-3 block text-base font-bold">I already have a code</span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">My request is approved — show me partner rates.</span>
              {mode === "existing" ? <span className="chip-active mt-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">✓ Selected — form below</span> : null}
            </button>
          </div>

          {mode === "new" ? (
            <div key="new" className="panel-enter mt-6 rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              {reference ? (
                <div className="result-pop text-center">
                  <SuccessCheck />
                  <h3 className="font-display mt-3 text-2xl font-bold">Request sent — thank you!</h3>
                  <p className="mt-2 text-sm text-[var(--dim)]">Your reference number is</p>
                  <p className="mt-1 inline-block rounded-xl bg-[var(--surface-warm)] px-5 py-2 font-display text-2xl font-bold tracking-wide ring-1 ring-[var(--gold)]/50">{reference}</p>
                  <ol className="mx-auto mt-6 grid max-w-md gap-3 text-left text-sm">
                    {[
                      "Tap the WhatsApp button below so our team sees your request right away.",
                      "We approve your request and send your secret partner code on WhatsApp.",
                      "Come back to this page, choose “I already have a code”, and see partner rates.",
                    ].map((step, i) => (
                      <li key={step} className="stagger-item flex gap-3" style={{ animationDelay: `${i * 110}ms` }}>
                        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--violet)] text-[13px] font-bold text-[var(--gold)]">{i + 1}</span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 grid gap-3">
                    <a className={`${goldBtn} w-full !min-h-12 text-base`} target="_blank" rel="noreferrer"
                      href={waLink(`Assalam o Alaikum Qafla-e-Samar, I just sent partner request ${reference} — ${form.businessName}, ${form.city}. Please approve and share my partner code.`)}>
                      Inform team on WhatsApp
                    </a>
                    <button type="button" className={`${outlineBtn} w-full`}
                      onClick={() => { setPartnerPhone(form.phone); setMode("existing"); }}>
                      I received my code — open partner rates
                    </button>
                    <button type="button" className="text-sm font-bold text-[var(--dim)] underline-offset-4 hover:text-[var(--violet)] hover:underline"
                      onClick={() => { setReference(""); setForm({ businessName: "", businessType: "TRAVEL_AGENCY", contactName: "", phone: "", email: "", city: "", message: "" }); }}>
                      Send another request
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-2xl font-bold">Become a partner</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                    Only <strong className="text-[var(--text)]">4 things</strong> are needed. Everything else is optional.
                  </p>
                  <form className="mt-6 grid gap-4" noValidate onSubmit={submitRequest}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="1 · Business / agency name *">
                        <input {...FIELDS.createPartnerRequest.businessName} aria-label="Business name" className={`${inputCls} ${errRing("businessName")}`}
                          value={form.businessName} onChange={set("businessName")} placeholder="e.g. Al Noor Travels" autoComplete="organization" />
                        {fieldError("businessName")}
                      </Field>
                      <Field label="2 · Your name *">
                        <input {...FIELDS.createPartnerRequest.contactName} aria-label="Partner contact name" className={`${inputCls} ${errRing("contactName")}`}
                          value={form.contactName} onChange={set("contactName")} placeholder="e.g. Ahmed Khan" autoComplete="name" />
                        {fieldError("contactName")}
                      </Field>
                      <Field label="3 · WhatsApp number *">
                        <input {...FIELDS.createPartnerRequest.phone} aria-label="Partner WhatsApp number" className={`${inputCls} ${errRing("phone")}`}
                          value={form.phone} onChange={set("phone")} placeholder="+92 300 1234567" inputMode="tel" autoComplete="tel" />
                        {fieldError("phone") ?? <span className="mt-1.5 block text-[13px] text-[var(--dim)]">Our team will contact you and send your code on this number.</span>}
                      </Field>
                      <Field label="4 · Your city *">
                        <input {...FIELDS.createPartnerRequest.city} aria-label="Business city" className={`${inputCls} ${errRing("city")}`}
                          value={form.city} onChange={set("city")} placeholder="e.g. Lahore" autoComplete="address-level2" />
                        {fieldError("city")}
                      </Field>
                    </div>

                    <button type="button" aria-expanded={showOptional} onClick={() => setShowOptional(!showOptional)}
                      className="flex min-h-11 items-center justify-between rounded-xl bg-[var(--surface-muted)] px-4 text-left text-sm font-bold text-[var(--violet)] transition hover:bg-[var(--surface-warm)]">
                      Add more details <span className="font-semibold text-[var(--dim)]">(optional — you can skip this)</span>
                      <span aria-hidden="true" className={`text-lg transition-transform duration-300 ${showOptional ? "rotate-45" : ""}`}>+</span>
                    </button>
                    <div className={`accordion-body ${showOptional ? "open" : ""}`}>
                      <div className="accordion-inner">
                        <div className="grid gap-4 pb-1 sm:grid-cols-2">
                          <Field label="Business type">
                            <select aria-label="Business type" className={inputCls} value={form.businessType} onChange={set("businessType")}>
                              <option value="TRAVEL_AGENCY">Travel agency</option>
                              <option value="TOUR_OPERATOR">Tour operator</option>
                              <option value="CORPORATE">Corporate / company</option>
                              <option value="OTHER">Other</option>
                            </select>
                          </Field>
                          <Field label="Email (optional)">
                            <input {...FIELDS.createPartnerRequest.email} aria-label="Partner email" className={`${inputCls} ${errRing("email")}`}
                              value={form.email} onChange={set("email")} type="email" placeholder="you@example.com" autoComplete="email" />
                            {fieldError("email")}
                          </Field>
                          <div className="sm:col-span-2">
                            <Field label="Anything we should know? (optional)">
                              <textarea {...FIELDS.createPartnerRequest.message} aria-label="Partner message" className={inputCls} rows={3}
                                value={form.message} onChange={set("message")}
                                placeholder="e.g. About 20 passengers every month. I need visa, hotels and transport rates." />
                            </Field>
                          </div>
                        </div>
                      </div>
                    </div>

                    {error ? <p role="alert" className="shake rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p> : null}
                    <button type="submit" className={`${goldBtn} w-full !min-h-12 text-base`} disabled={submit.isPending}>
                      {submit.isPending ? <><Spinner /> Sending…</> : "Send partner request →"}
                    </button>
                    <p className="text-center text-[13px] text-[var(--dim)]">No payment now. No documents now. We only contact you on WhatsApp.</p>
                  </form>

                  <div className="my-6 flex items-center gap-4" aria-hidden="true">
                    <span className="h-px flex-1 bg-[var(--border)]" />
                    <span className="text-xs font-bold uppercase tracking-widest text-[var(--dim)]">or even easier</span>
                    <span className="h-px flex-1 bg-[var(--border)]" />
                  </div>
                  <a className={`${violetBtn} w-full !min-h-12 text-base`} target="_blank" rel="noreferrer" href={waLink(waPartnerText)}>
                    Just message us on WhatsApp
                  </a>
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
                    {TEAM.map((person, i) => (
                      <span key={person.phone} className="inline-flex items-center gap-3">
                        {i > 0 ? <span aria-hidden="true" className="text-[var(--gold-dark)]">·</span> : null}
                        <a className="font-bold text-[var(--violet)] hover:text-[var(--gold-dark)]" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
                      </span>
                    ))}
                  </p>
                </>
              )}
            </div>
          ) : (
            <div key="existing" className="panel-enter mt-6 rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <h3 className="font-display text-2xl font-bold">See partner rates</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                Enter the <strong className="text-[var(--text)]">same WhatsApp number</strong> you used in your partner request,
                plus the <strong className="text-[var(--text)]">secret code</strong> our team sent you after approval.
              </p>
              <form className="mt-6 grid gap-4" noValidate onSubmit={(e) => {
                e.preventDefault();
                const creds = { phone: partnerPhone.trim(), code: partnerCode.trim() };
                if (creds.phone === catalogCreds.phone && creds.code === catalogCreds.code) void catalog.refetch();
                else setCatalogCreds(creds);
              }}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your WhatsApp number">
                    <input {...FIELDS.getPartnerCatalog.phone} aria-label="Approved partner phone" className={inputCls} value={partnerPhone}
                      onChange={(e) => setPartnerPhone(e.target.value)} placeholder="+92 300 1234567" inputMode="tel" autoComplete="tel" />
                  </Field>
                  <Field label="Your secret code">
                    <span className="relative block">
                      <input {...FIELDS.getPartnerCatalog.code} aria-label="Partner access code" className={`${inputCls} pr-20`}
                        type={showCode ? "text" : "password"} value={partnerCode}
                        onChange={(e) => setPartnerCode(e.target.value)} placeholder="Code from our team" autoComplete="current-password" />
                      <button type="button" aria-label={showCode ? "Hide access code" : "Show access code"}
                        onClick={() => setShowCode(!showCode)}
                        className="absolute right-1.5 top-1/2 min-h-9 -translate-y-1/2 rounded-full bg-[var(--surface-muted)] px-3 text-xs font-bold text-[var(--violet)] transition hover:bg-[var(--surface-warm)]">
                        {showCode ? "Hide" : "Show"}
                      </button>
                    </span>
                  </Field>
                </div>
                <button type="submit" className={`${violetBtn} w-full !min-h-12 text-base`}
                  disabled={catalog.isFetching || partnerPhone.replace(/\D/g, "").length < 10 || partnerCode.trim().length < 4}>
                  {catalog.isFetching ? <><Spinner /> Checking…</> : "Open partner rates →"}
                </button>
                <p className="text-center text-sm text-[var(--dim)]">
                  Forgot your code, or not approved yet?{" "}
                  <a className="font-bold text-[var(--violet)] underline-offset-4 hover:text-[var(--gold-dark)] hover:underline" target="_blank" rel="noreferrer"
                    href={waLink("Assalam o Alaikum Qafla-e-Samar, I am a partner but I do not have my access code. Please help.")}>
                    Ask on WhatsApp
                  </a>
                </p>
              </form>

              {catalog.isFetching ? (
                <div className="mt-5 grid gap-3" aria-busy="true" aria-label="Checking partner approval">
                  <div className="skeleton h-20 w-full rounded-[1.5rem]" />
                  <p className="flex items-center gap-2 text-sm text-[var(--dim)]"><Spinner /> Checking your number and code…</p>
                </div>
              ) : null}
              {catalog.isError ? (
                <p role="alert" className="shake mt-5 rounded-2xl bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
                  {catalog.error instanceof Error ? catalog.error.message : "Partner rates could not be opened. Please try again."}
                </p>
              ) : null}
              {catalog.data && !catalog.data.approved && !catalog.isFetching ? (
                <div className="notice-pop mt-5 rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-900">
                  <p className="font-bold">This number and code do not match an approved partner.</p>
                  <p className="mt-1 leading-relaxed">Check the number is the same one from your request, and the code is typed exactly as our team sent it. If you have not sent a request yet, start with option 1 above.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={goldBtn} onClick={() => setMode("new")}>Send a partner request</button>
                    <a className={outlineBtn} target="_blank" rel="noreferrer"
                      href={waLink("Assalam o Alaikum Qafla-e-Samar, my partner code is not working. Please help.")}>Ask on WhatsApp</a>
                  </div>
                </div>
              ) : null}
              {approved ? (
                <div className="result-pop mt-5">
                  <div className="gradient-pan relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[var(--violet-deep)] via-[var(--violet)] to-[var(--violet-soft)] px-6 py-5 text-white shadow-[var(--shadow-card)]">
                    <span aria-hidden="true" className="pattern-lattice drift-lattice pointer-events-none absolute inset-0 opacity-60" />
                    <span aria-hidden="true" className="float-slow absolute right-6 top-4 h-2.5 w-2.5 rotate-45 bg-[var(--gold)]/70" />
                    <span className="relative text-xs font-bold uppercase tracking-widest text-[var(--gold)]">Welcome, partner</span>
                    <span className="font-display relative block text-2xl font-bold">{catalog.data?.businessName}</span>
                    <span className="relative text-sm text-white/80">
                      Partner rates are below · {catalog.data?.bookings.length} booking request(s) on this number
                    </span>
                    <button type="button"
                      onClick={() => { setCatalogCreds({ phone: "", code: "" }); setPartnerCode(""); setCatalogSearch(""); setCatalogTab("all"); }}
                      className="relative mt-3 inline-flex min-h-9 items-center rounded-full border border-white/50 px-4 text-xs font-bold text-white transition hover:bg-white hover:text-[var(--violet)]">
                      Close partner rates
                    </button>
                  </div>
                  {catalog.data && catalog.data.bookings.length > 0 ? (
                    <div className="mt-4">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-[var(--dim)]">Your booking requests</h4>
                      <div className="mt-2 grid gap-2">
                        {catalog.data.bookings.map((b, i) => (
                          <div key={b.id} className="stagger-item flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-sm transition duration-300 hover:translate-x-1 hover:border-[var(--gold)]/60" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                            <span><strong>{b.reference}</strong> · {b.itemTitle}</span>
                            <StatusPill status={b.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--dim)]">
                      No booking requests on this number yet — choose a package, flight or hotel below to send your first one.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* Partner catalog — only after approval */}
      {approved ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-label="Partner rates">
          <Reveal><SectionHead eyebrow="Partner rates" title="Book at partner rates"
            text="Choose what you need, tap book, and send the request — our team confirms availability and the final rate. Nothing is charged now." /></Reveal>

          <div className="toolbar-enter flex flex-wrap items-center gap-2" role="group" aria-label="Filter partner catalog">
            {catalogTabs.map(([key, label, count]) => (
              <button key={key} type="button" aria-pressed={catalogTab === key} onClick={() => setCatalogTab(key)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition duration-300 hover:-translate-y-0.5 ${catalogTab === key ? "chip-active bg-[var(--violet)] text-white shadow-[var(--shadow-card)]" : "border border-[var(--border)] bg-white text-[var(--violet)] hover:border-[var(--gold)]"}`}>
                {label}
                <span className={`rounded-full px-2 py-0.5 text-xs ${catalogTab === key ? "bg-[var(--gold)] text-[var(--violet)]" : "bg-[var(--surface-muted)] text-[var(--dim)]"}`}>{count}</span>
              </button>
            ))}
            <label className="min-w-52 flex-1 sm:max-w-xs">
              <span className="sr-only">Search partner rates</span>
              <input aria-label="Search partner rates" className={inputCls} value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)} placeholder="Search package, city, airline, hotel…" />
            </label>
            {catalogSearch ? (
              <button type="button" className="text-sm font-bold text-[var(--violet)] underline-offset-4 hover:underline"
                onClick={() => setCatalogSearch("")}>Clear search</button>
            ) : null}
          </div>

          <div key={`${catalogTab}-${search}`} className="panel-enter mt-8">
            {nothingVisible ? (
              <div className="result-pop border-breathe rounded-[1.5rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-6 py-10 text-center">
                <h3 className="font-display text-2xl font-bold">{search ? "Nothing matches your search" : "Rates are shared on request right now"}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
                  {search
                    ? "Try a shorter word, or clear the search to see everything."
                    : "No partner rows are published in this section at the moment. Message the team and we will share today's partner rates."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <a className={goldBtn} target="_blank" rel="noreferrer"
                    href={waLink(`Assalam o Alaikum Qafla-e-Samar, this is ${catalog.data?.businessName ?? "your partner"}. Please share today's partner rates.`)}>
                    Ask rates on WhatsApp
                  </a>
                  {search ? <button type="button" className={outlineBtn} onClick={() => setCatalogSearch("")}>Clear search</button> : null}
                </div>
              </div>
            ) : (
              <div className="grid gap-10">
                {(catalogTab === "all" || catalogTab === "packages") && visiblePackages.length > 0 ? (
                  <div>
                    <h3 className="font-display mb-4 text-2xl font-bold">Packages <span className="text-base font-semibold text-[var(--dim)]">({visiblePackages.length})</span></h3>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {visiblePackages.map((p, i) => (
                        <div key={p.id} className="stagger-item h-full" style={{ animationDelay: `${(i % 9) * 80}ms` }}>
                          <PackageCard pkg={p} audience="PARTNER" onBook={(t) => onBook({ ...t, prefillPhone: catalogCreds.phone })} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                {(catalogTab === "all" || catalogTab === "tickets") && visibleTickets.length > 0 ? (
                  <div>
                    <h3 className="font-display mb-4 text-2xl font-bold">Flights <span className="text-base font-semibold text-[var(--dim)]">({visibleTickets.length})</span></h3>
                    <div className="grid gap-4">
                      {visibleTickets.map((t, i) => (
                        <div key={t.id} className="stagger-item" style={{ animationDelay: `${Math.min(i, 10) * 70}ms` }}>
                          <TicketCard ticket={t} audience="PARTNER" onBook={(t2) => onBook({ ...t2, prefillPhone: catalogCreds.phone })} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                {(catalogTab === "all" || catalogTab === "hotels") && visibleHotels.length > 0 ? (
                  <div>
                    <h3 className="font-display mb-4 text-2xl font-bold">Hotels <span className="text-base font-semibold text-[var(--dim)]">({visibleHotels.length})</span></h3>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleHotels.map((h, i) => (
                        <div key={h.id} className="stagger-item h-full" style={{ animationDelay: `${(i % 9) * 80}ms` }}>
                          <HotelCard hotel={h} audience="PARTNER" onBook={(t) => onBook({ ...t, prefillPhone: catalogCreds.phone })} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <Reveal>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-warm)] p-6 shadow-[var(--shadow-card)]">
              <div>
                <h3 className="font-display text-xl font-bold">Need something not listed?</h3>
                <p className="mt-1 text-sm text-[var(--dim)]">Visa only, transport, a custom package — send one request and the team will quote it.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={goldBtn}
                  onClick={() => onBook({ kind: "GENERAL", itemId: null, itemTitle: "Partner custom request (visa / transport / package)", audience: "PARTNER", prefillPhone: catalogCreds.phone })}>
                  Send a custom request
                </button>
                <a className={outlineBtn} target="_blank" rel="noreferrer"
                  href={waLink(`Assalam o Alaikum Qafla-e-Samar, this is ${catalog.data?.businessName ?? "your partner"}. I need a custom partner quote.`)}>
                  WhatsApp the team
                </a>
              </div>
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* Simple questions */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-label="Partner questions">
        <Reveal><SectionHead eyebrow="Questions" title="Partner questions, answered simply" /></Reveal>
        <FaqSection faqs={[
          ["Who can become a partner?", "Travel agencies, tour operators and companies that send passengers for Umrah, Hajj, flights or hotels. If you are not sure, send the short request above and our team will guide you."],
          ["What happens after I send the request?", "Our team reviews it and contacts you on WhatsApp. After approval we send your secret partner code — with your number and that code you can open partner rates on this same page."],
          ["Do I pay anything to become a partner?", "No payment is taken on this portal to send a partner request. Rates and payment details are always confirmed by the team in writing before any booking payment."],
          ["I lost my code. What should I do?", "Message the team on WhatsApp from the same number you used in your request. We will verify you and help you with a new code."],
          ["Can I book for my customers under my agency name?", "Yes. Partners book complete Umrah packages, visa, hotels, transport and group flights for their own customers at partner rates, with one Qafla e Samar team handling the arrangements."],
          ["My code is not working. Why?", "Usually the WhatsApp number is different from the one in the approved request, or the code has a typing mistake. Check both, and if it still does not open, ask the team on WhatsApp."],
        ]} />
        <div className="mt-10">
          <CtaBand title="Ready to grow with Qafla e Samar?"
            text="Send the 1-minute partner request, or message us on WhatsApp — we believe not only business, but strong relationship."
            primaryLabel="Become a partner"
            onPrimary={() => goToStart("new")}
            waText="Assalam o Alaikum Qafla-e-Samar, I want to become a partner. Please share partner rates and guide me." />
        </div>
      </section>
    </main>
  );
}

/* ---------------- Admin ---------------- */

type FieldDef = {
  key: string; label: string;
  type?: "text" | "number" | "date" | "textarea" | "select";
  options?: string[]; numeric?: boolean; help?: string; placeholder?: string;
};
const PKG_FIELDS: FieldDef[] = [
  { key: "name", label: "Package name *", placeholder: "e.g. Economy Umrah — 15 Days" },
  { key: "packageType", label: "Type", type: "select", options: ["UMRAH", "HAJJ", "HOLIDAY", "TOUR", "VISA"] },
  { key: "destination", label: "Destination", placeholder: "Makkah & Madinah" },
  { key: "durationDays", label: "Duration (days)", type: "number", numeric: true },
  { key: "startDate", label: "Start date", type: "date" },
  { key: "endDate", label: "End date", type: "date" },
  { key: "daysMakkah", label: "Days in Makkah", type: "number", numeric: true },
  { key: "daysMadinah", label: "Days in Madinah", type: "number", numeric: true },
  { key: "makkahHotel", label: "Makkah hotel", placeholder: "Hotel name / distance" },
  { key: "madinahHotel", label: "Madinah hotel", placeholder: "Hotel name / distance" },
  { key: "currency", label: "Currency (blank if not stated)", placeholder: "PKR / SAR / USD", help: "Leave blank only when the rate sheet states no currency." },
  { key: "b2cAdult", label: "B2C adult price", type: "number", numeric: true, help: "Customer price. Empty = Rate on request." },
  { key: "b2cChild", label: "B2C child price", type: "number", numeric: true },
  { key: "b2cInfant", label: "B2C infant price", type: "number", numeric: true },
  { key: "b2bAdult", label: "B2B adult price", type: "number", numeric: true, help: "Partner-only. Never shown to customers." },
  { key: "b2bChild", label: "B2B child price", type: "number", numeric: true },
  { key: "b2bInfant", label: "B2B infant price", type: "number", numeric: true },
  { key: "roomSharing", label: "Room: Sharing", type: "number", numeric: true },
  { key: "roomQuint", label: "Room: Quint", type: "number", numeric: true },
  { key: "roomQuad", label: "Room: Quad", type: "number", numeric: true },
  { key: "roomTriple", label: "Room: Triple", type: "number", numeric: true },
  { key: "roomDouble", label: "Room: Double", type: "number", numeric: true },
  { key: "status", label: "Status", type: "select", options: ["ACTIVE", "DRAFT", "INACTIVE"], help: "ACTIVE is live on the portal. DRAFT stays hidden." },
  { key: "featured", label: "Featured on portal", type: "number", numeric: true, help: "Featured items appear first." },
  { key: "description", label: "Description", type: "textarea", placeholder: "What this package is, who it suits…" },
  { key: "inclusions", label: "Inclusions / details", type: "textarea", placeholder: "Visa, transport, hotels, meals, exclusions…" },
];
const HOTEL_FIELDS: FieldDef[] = [
  { key: "name", label: "Hotel name *", placeholder: "e.g. Anjum Makkah" },
  { key: "city", label: "City *", placeholder: "Makkah / Madinah" },
  { key: "country", label: "Country" },
  { key: "address", label: "Address" },
  { key: "stars", label: "Stars 1-5 (blank if unknown)", type: "number", numeric: true },
  { key: "distanceNote", label: "Distance note (e.g. 300m from Haram)", placeholder: "e.g. 300m from Haram" },
  { key: "currency", label: "Currency (blank if not stated)", placeholder: "SAR / PKR / USD" },
  { key: "nightlyPrice", label: "Customer nightly price", type: "number", numeric: true, help: "Empty = Rate on request." },
  { key: "partnerPrice", label: "Partner nightly price", type: "number", numeric: true, help: "Partner-only rate." },
  { key: "status", label: "Status", type: "select", options: ["ACTIVE", "DRAFT", "INACTIVE"], help: "ACTIVE is live on the portal." },
  { key: "featured", label: "Featured on portal", type: "number", numeric: true },
  { key: "description", label: "Description", type: "textarea", placeholder: "Rooms, shuttle, breakfast, notes…" },
];
const TICKET_FIELDS: FieldDef[] = [
  { key: "category", label: "Category", type: "select", options: ["ONE_WAY_GROUP", "UMRAH_GROUP", "UMRAH_PACKAGE"] },
  { key: "fromCity", label: "From city *", placeholder: "Islamabad" },
  { key: "toCity", label: "To city *", placeholder: "Jeddah" },
  { key: "airline", label: "Airline *", placeholder: "Saudi Airlines" },
  { key: "flightNumber", label: "Flight number", placeholder: "SV 723" },
  { key: "travelDate", label: "Travel date", type: "date" },
  { key: "departureTime", label: "Departure time", placeholder: "09:35" },
  { key: "arrivalTime", label: "Arrival time", placeholder: "13:10" },
  { key: "returnFlightNumber", label: "Return flight number" },
  { key: "returnDate", label: "Return date", type: "date" },
  { key: "baggage", label: "Baggage (e.g. 30kg + 7kg)", placeholder: "30kg + 7kg" },
  { key: "totalSeats", label: "Total seats", type: "number", numeric: true },
  { key: "availableSeats", label: "Available seats", type: "number", numeric: true, help: "Keep this updated as seats sell." },
  { key: "planNumber", label: "Plan number" },
  { key: "currency", label: "Currency (blank if not stated)", placeholder: "PKR / SAR / USD" },
  { key: "b2cPrice", label: "B2C price", type: "number", numeric: true, help: "Customer fare. Empty = Fare on request." },
  { key: "b2bPrice", label: "B2B price", type: "number", numeric: true, help: "Partner-only fare." },
  { key: "status", label: "Status", type: "select", options: ["ACTIVE", "INACTIVE"], help: "ACTIVE is live on the portal." },
  { key: "notes", label: "Notes", type: "textarea", placeholder: "Nights, conditions, group notes…" },
];
const DEFAULTS: Record<string, Record<string, string>> = {
  package: { packageType: "UMRAH", destination: "Makkah & Madinah", durationDays: "15", currency: "PKR", status: "ACTIVE", featured: "0" },
  hotel: { city: "Makkah", country: "Saudi Arabia", stars: "", currency: "SAR", status: "ACTIVE", featured: "0" },
  ticket: { category: "ONE_WAY_GROUP", currency: "PKR", status: "ACTIVE" },
};
const EDITOR_GROUPS: Record<string, Array<[string, string, string[]]>> = {
  package: [
    ["Package basics", "Name, type and length exactly as customers will read them.", ["name", "packageType", "destination", "durationDays"]],
    ["Dates & stay", "Travel window and hotel split. Leave dates empty for open-date packages.", ["startDate", "endDate", "daysMakkah", "daysMadinah", "makkahHotel", "madinahHotel"]],
    ["Pricing", "Customer (B2C) prices are public. Partner (B2B) prices unlock only in the partner desk.", ["currency", "b2cAdult", "b2cChild", "b2cInfant", "b2bAdult", "b2bChild", "b2bInfant"]],
    ["Room rates", "Per-person room-sharing rates, when the rate sheet gives them.", ["roomSharing", "roomQuint", "roomQuad", "roomTriple", "roomDouble"]],
    ["Publishing", "Control visibility on the public portal.", ["status", "featured"]],
    ["Customer copy", "Clear inclusions prevent wrong expectations and refund disputes.", ["description", "inclusions"]],
  ],
  hotel: [
    ["Hotel basics", "Name, city and distance pilgrims ask about first.", ["name", "city", "country", "address", "stars", "distanceNote"]],
    ["Pricing", "Customer rate is public; partner rate stays in the partner desk.", ["currency", "nightlyPrice", "partnerPrice"]],
    ["Publishing", "Control visibility on the public portal.", ["status", "featured"]],
    ["Customer copy", "Rooms, shuttle and meal notes.", ["description"]],
  ],
  ticket: [
    ["Route & schedule", "Flight details exactly as issued by the airline/group desk.", ["category", "fromCity", "toCity", "airline", "flightNumber", "travelDate", "departureTime", "arrivalTime", "returnFlightNumber", "returnDate"]],
    ["Seats & baggage", "Seat counts drive urgency on the portal — keep them current.", ["baggage", "totalSeats", "availableSeats", "planNumber"]],
    ["Pricing", "Customer fare is public; partner fare stays in the partner desk.", ["currency", "b2cPrice", "b2bPrice"]],
    ["Publishing", "Control visibility on the public portal.", ["status"]],
    ["Notes", "Nights, conditions and group instructions.", ["notes"]],
  ],
};

const adminSmallBtn =
  "inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] bg-white px-3 py-2 text-[13px] font-bold text-[var(--violet)] transition duration-300 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-[0_10px_22px_rgba(43,27,56,0.12)] active:scale-[0.98] disabled:opacity-50 sm:px-4";
const adminChip = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide";

function pinStrength(value: string): { score: number; label: string } {
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[a-zA-Z]/.test(value) && /\d/.test(value)) score += 1;
  if (/[^a-zA-Z0-9]/.test(value)) score += 1;
  return { score, label: ["Too short", "Weak", "Fair", "Strong", "Excellent"][score] ?? "Weak" };
}
function ageLabel(iso: string): { text: string; tone: string } {
  const hours = Math.max(0, (Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return { text: "Just now", tone: "bg-emerald-100 text-emerald-800" };
  if (hours < 24) return { text: `${Math.floor(hours)}h old`, tone: "bg-emerald-100 text-emerald-800" };
  const days = Math.floor(hours / 24);
  if (days <= 3) return { text: `${days}d waiting`, tone: "bg-amber-100 text-amber-800" };
  return { text: `${days}d overdue`, tone: "bg-rose-100 text-rose-800" };
}
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
const withinDays = (iso: string, days: number) => Date.now() - new Date(iso).getTime() <= days * 86_400_000;

function AdminAuthShell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main className="relative overflow-hidden bg-[var(--surface-muted)] px-3 py-6 sm:px-6 sm:py-14">
      <span aria-hidden="true" className="pattern-lattice-light pointer-events-none absolute inset-0" />
      <div className="panel-enter relative mx-auto grid max-w-5xl overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[var(--shadow-lift)] sm:rounded-[2rem] md:grid-cols-[1.05fr_1fr]">
        <section className="relative min-h-44 overflow-hidden bg-[var(--violet-deep)] text-white sm:min-h-52 md:min-h-full">
          <img src={makkahNight} alt="" className="img-fade absolute inset-0 h-full w-full object-cover opacity-70" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)] via-[rgba(29,18,38,0.55)] to-transparent" />
          <span aria-hidden="true" className="pattern-lattice drift-lattice absolute inset-0 opacity-60" />
          <div className="hero-copy relative flex h-full flex-col justify-end p-5 sm:p-9">
            <span className="relative mb-4 flex h-14 w-14 items-center justify-center sm:mb-5 sm:h-[4.5rem] sm:w-[4.5rem]">
              <span aria-hidden="true" className="logo-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--gold)]/80" />
              <span className="float-soft flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[var(--shadow-lift)] sm:h-14 sm:w-14">
                <img src={logo} alt="" className="h-9 w-9 rounded-full object-cover sm:h-11 sm:w-11" />
              </span>
            </span>
            <Eyebrow light>Qafla-e-Samar (PVT) Ltd</Eyebrow>
            <h2 className="font-display mt-2 text-2xl font-bold leading-tight sm:mt-3 sm:text-4xl">Operations control room</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85 sm:mt-3">
              Bookings, B2B partners, packages, hotels and group tickets — managed in one secure place.
            </p>
            <ul className="mt-6 hidden gap-2.5 text-sm font-semibold text-white/90 sm:grid">
              {[
                "PIN protected — 5 wrong tries lock sign-in for 15 minutes",
                "Customer data and B2B rates never appear in public",
                "Session auto-locks after 30 minutes without activity",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="check-pop mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[var(--gold)] text-[11px] font-black text-[var(--violet)]">✓</span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="p-5 sm:p-9">
          <SectionHead eyebrow="Admin" title={title} text={text} />
          {children}
          <p className="mt-6 border-t border-[var(--border)] pt-4 text-xs leading-relaxed text-[var(--dim)]">
            Authorised staff only. Never share the admin PIN or partner access codes in public groups.
            Office: {OFFICE} · {EMAIL}
          </p>
        </section>
      </div>
    </main>
  );
}

function PinField({ label, value, onChange, autoComplete, show, onToggle, fieldProps }: {
  label: string; value: string; onChange: (v: string) => void; autoComplete: string;
  show: boolean; onToggle: () => void; fieldProps?: Record<string, unknown>;
}) {
  return (
    <Field label={label}>
      <span className="relative block">
        <input {...fieldProps} aria-label={label} className={`${inputCls} pr-20`} type={show ? "text" : "password"}
          value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
        <button type="button" aria-label={show ? `Hide ${label}` : `Show ${label}`} onClick={onToggle}
          className="absolute right-2 top-1/2 min-h-9 -translate-y-1/2 rounded-full px-3 text-xs font-bold text-[var(--gold-dark)] transition hover:bg-[var(--surface-warm)]">
          {show ? "Hide" : "Show"}
        </button>
      </span>
    </Field>
  );
}

function PinStrength({ value }: { value: string }) {
  const s = pinStrength(value);
  if (!value) return null;
  return (
    <div aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition duration-500 ${i < s.score ? "bg-[var(--gold)]" : "bg-[var(--border)]"}`} />
        ))}
      </div>
      <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]">
        PIN strength: <strong className="text-[var(--text)]">{s.label}</strong> — letters + numbers, 10+ characters is best.
      </p>
    </div>
  );
}

function AdminView({ pinSet }: { pinSet: boolean }) {
  const queryClient = useQueryClient();
  const [pinInput, setPinInput] = useState("");
  const [pin, setPin] = useState(() => sessionStorage.getItem("qafla-admin-pin") ?? "");
  const [tab, setTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<{ kind: "package" | "hotel" | "ticket"; id: number | null; values: Record<string, string>; initial: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [noticeKind, setNoticeKind] = useState<"ok" | "error">("ok");
  const [pinConfirm, setPinConfirm] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [queueSearch, setQueueSearch] = useState("");
  const [queueStatus, setQueueStatus] = useState("ALL");
  const [queueSort, setQueueSort] = useState("newest");
  const [queueAge, setQueueAge] = useState("ALL");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogStatus, setCatalogStatus] = useState("ALL");
  const [catalogSort, setCatalogSort] = useState("featured");
  const [globalSearch, setGlobalSearch] = useState("");
  const [bookingNotes, setBookingNotes] = useState<Record<number, string>>({});
  const [changePin, setChangePin] = useState({ current: "", next: "", confirm: "" });
  const [showChangePin, setShowChangePin] = useState(false);
  const [partnerCodes, setPartnerCodes] = useState<Record<number, string>>({});
  const [showPartnerCodes, setShowPartnerCodes] = useState(false);
  const [editorErrors, setEditorErrors] = useState<string[]>([]);
  const globalSearchRef = useRef<HTMLInputElement>(null);
  const showNotice = (msg: string, kind: "ok" | "error" = "ok") => { setNotice(msg); setNoticeKind(kind); };

  const admin = useQuery({
    queryKey: ["admin", pin],
    queryFn: () => api.getAdminData({ pin }),
    enabled: pin.length >= 4,
    retry: false,
  });
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: ["portal"] });
  };
  const fail = (e: unknown) => showNotice(e instanceof Error ? e.message : "Action failed.", "error");
  const lockAdmin = (message = "Admin locked. Enter the PIN to continue.") => {
    sessionStorage.removeItem("qafla-admin-pin");
    setPin(""); setPinInput(""); setEditing(null); setGlobalSearch("");
    showNotice(message, "error");
  };

  /* Auto-lock after 30 minutes without activity. */
  useEffect(() => {
    if (!pin || !admin.data) return;
    let timer = window.setTimeout(() => lockAdmin("Session auto-locked after 30 minutes without activity."), 30 * 60_000);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => lockAdmin("Session auto-locked after 30 minutes without activity."), 30 * 60_000);
    };
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, Boolean(admin.data)]);

  /* Success notices dismiss themselves; errors stay until the next action. */
  useEffect(() => {
    if (!notice || noticeKind !== "ok") return;
    const t = window.setTimeout(() => setNotice(""), 6000);
    return () => window.clearTimeout(t);
  }, [notice, noticeKind]);

  /* Ctrl/Cmd+K focuses global search anywhere in the admin. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        globalSearchRef.current?.focus();
        globalSearchRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setPinMutation = useMutation({
    mutationFn: (newPin: string) => api.setAdminPin({ newPin }),
    onSuccess: (_r, newPin) => {
      sessionStorage.setItem("qafla-admin-pin", newPin);
      setPin(newPin);
      showNotice("Admin PIN set. Keep it safe — staff use it to open this panel.");
      invalidate();
    },
    onError: fail,
  });
  const changePinMutation = useMutation({
    mutationFn: () => api.setAdminPin({ newPin: changePin.next, currentPin: changePin.current }),
    onSuccess: () => {
      sessionStorage.setItem("qafla-admin-pin", changePin.next);
      setPin(changePin.next);
      setChangePin({ current: "", next: "", confirm: "" });
      showNotice("Admin PIN changed. Share the new PIN with authorised staff only.");
      invalidate();
    },
    onError: fail,
  });

  const validateItem = (kind: "package" | "hotel" | "ticket", v: Record<string, string>): string[] => {
    const errors: string[] = [];
    const req = (key: string, label: string) => { if (!(v[key] ?? "").trim()) errors.push(`${label} is required.`); };
    const numRange = (key: string, label: string, min: number, max: number, required = false) => {
      const raw = (v[key] ?? "").trim();
      if (!raw) { if (required) errors.push(`${label} is required.`); return; }
      const n = Number(raw);
      if (!Number.isFinite(n) || n < min || n > max) errors.push(`${label} must be between ${min} and ${max}.`);
    };
    if (kind === "package") {
      req("name", "Package name"); req("destination", "Destination");
      if (v.packageType !== "VISA") numRange("durationDays", "Duration (days)", 1, 120, true);
      numRange("daysMakkah", "Days in Makkah", 0, 120); numRange("daysMadinah", "Days in Madinah", 0, 120);
      numRange("featured", "Featured", 0, 1);
      if (v.startDate && v.endDate && v.endDate < v.startDate) errors.push("End date cannot be before start date.");
      const split = Number(v.daysMakkah || 0) + Number(v.daysMadinah || 0);
      if (split > 0 && Number(v.durationDays || 0) > 0 && split > Number(v.durationDays))
        errors.push("Days in Makkah + Madinah cannot exceed the total duration.");
    } else if (kind === "hotel") {
      req("name", "Hotel name"); req("city", "City"); req("country", "Country");
      numRange("stars", "Stars", 1, 5); numRange("featured", "Featured", 0, 1);
    } else {
      req("fromCity", "From city"); req("toCity", "To city"); req("airline", "Airline");
      numRange("totalSeats", "Total seats", 0, 100000);
      numRange("availableSeats", "Available seats", 0, 100000);
      if (v.totalSeats && v.availableSeats && Number(v.availableSeats) > Number(v.totalSeats))
        errors.push("Available seats cannot exceed total seats.");
      if (v.travelDate && v.returnDate && v.returnDate < v.travelDate)
        errors.push("Return date cannot be before travel date.");
    }
    return errors;
  };
  const itemPayload = (kind: "package" | "hotel" | "ticket", id: number | null, values: Record<string, string>) => {
    const fields = kind === "package" ? PKG_FIELDS : kind === "hotel" ? HOTEL_FIELDS : TICKET_FIELDS;
    const item: Record<string, unknown> = { id };
    for (const f of fields) {
      const raw = (values[f.key] ?? "").trim();
      item[f.key] = f.numeric
        ? (raw === "" ? (f.key === "featured" || f.key === "durationDays" ? 0 : null) : Number(raw))
        : raw === "" ? (f.key === "currency" ? "" : null) : raw;
    }
    return item;
  };
  const saveItem = useMutation({
    mutationFn: async () => {
      if (!editing) throw new Error("Nothing to save.");
      const errors = validateItem(editing.kind, editing.values);
      if (errors.length) throw new Error(errors[0]);
      const item = itemPayload(editing.kind, editing.id, editing.values);
      if (editing.kind === "package") return api.savePackage({ pin, item: item as never });
      if (editing.kind === "hotel") return api.saveHotel({ pin, item: item as never });
      return api.saveTicket({ pin, item: item as never });
    },
    onSuccess: () => { setEditing(null); setEditorErrors([]); showNotice("Saved. The public portal is updated."); invalidate(); },
    onError: fail,
  });
  /* Duplicate / publish / unpublish an existing row without opening the editor. */
  const saveExisting = useMutation({
    mutationFn: async (args: { kind: "package" | "hotel" | "ticket"; item: Record<string, unknown>; label: string }) => {
      if (args.kind === "package") return api.savePackage({ pin, item: args.item as never });
      if (args.kind === "hotel") return api.saveHotel({ pin, item: args.item as never });
      return api.saveTicket({ pin, item: args.item as never });
    },
    onSuccess: (_r, args) => { showNotice(args.label); invalidate(); },
    onError: fail,
  });
  const deleteItem = useMutation({
    mutationFn: (args: { kind: "package" | "hotel" | "ticket"; id: number }) =>
      api.deleteCatalogItem({ pin, kind: args.kind, id: args.id }),
    onSuccess: () => { showNotice("Deleted."); invalidate(); },
    onError: fail,
  });
  const bookingStatus = useMutation({
    mutationFn: (args: { id: number; status: Booking["status"]; adminNote?: string }) =>
      api.updateBookingStatus({ pin, id: args.id, status: args.status as never, adminNote: args.adminNote ?? null }),
    onSuccess: () => { showNotice("Booking updated."); invalidate(); }, onError: fail,
  });
  const partnerStatus = useMutation({
    mutationFn: (args: { id: number; status: string }) =>
      api.updatePartnerRequestStatus({ pin, id: args.id, status: args.status as never }),
    onSuccess: () => { showNotice("Partner status updated."); invalidate(); }, onError: fail,
  });
  const setPartnerCode = useMutation({
    mutationFn: (args: { id: number; code: string }) => api.setPartnerAccessCode({ pin, id: args.id, code: args.code }),
    onSuccess: (_r, args) => {
      setPartnerCodes((c) => ({ ...c, [args.id]: "" }));
      showNotice("Partner access code saved. Share it with the partner privately.");
      invalidate();
    },
    onError: fail,
  });
  const messageStatus = useMutation({
    mutationFn: (args: { id: number; status: string }) =>
      api.updateMessageStatus({ pin, id: args.id, status: args.status as never }),
    onSuccess: () => { showNotice("Message status updated."); invalidate(); }, onError: fail,
  });

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showNotice(`${label} copied: ${value}`);
    } catch {
      showNotice(`Copy failed — ${label}: ${value}`, "error");
    }
  };

  if (!pinSet && !pin) {
    return (
      <AdminAuthShell title="Set the admin PIN"
        text="First open: the portal owner sets a PIN (at least 6 characters). Once set, nobody can change it without the current PIN.">
        <form className="grid gap-4"
          onSubmit={(e) => { e.preventDefault();
            if (pinInput.length < 6) { showNotice("PIN must be at least 6 characters.", "error"); return; }
            if (pinInput !== pinConfirm) { showNotice("PINs do not match. Enter the same PIN twice.", "error"); return; }
            setPinMutation.mutate(pinInput); }}>
          <PinField label="New admin PIN" value={pinInput} onChange={setPinInput} autoComplete="new-password"
            show={showPin} onToggle={() => setShowPin(!showPin)} fieldProps={{ ...FIELDS.setAdminPin.newPin }} />
          <PinStrength value={pinInput} />
          <PinField label="Confirm admin PIN" value={pinConfirm} onChange={setPinConfirm} autoComplete="new-password"
            show={showPin} onToggle={() => setShowPin(!showPin)} />
          {notice ? <p key={notice} role="alert" className="shake rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">{notice}</p> : null}
          <button type="submit" className={`${goldBtn} group w-full`} disabled={setPinMutation.isPending}>
            {setPinMutation.isPending ? <><Spinner /> Setting PIN…</> : <>Set PIN &amp; open admin <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span></>}
          </button>
          <p className="text-center text-xs text-[var(--dim)]">Only the owner, signed in inside Muse, can set the first PIN.</p>
        </form>
      </AdminAuthShell>
    );
  }

  if (!admin.data) {
    const checking = Boolean(pin) && admin.isFetching && !admin.isError;
    return (
      <AdminAuthShell title="Staff sign-in" text="Enter the admin PIN to manage bookings, partners and the live catalog.">
        {checking ? (
          <div aria-busy="true" aria-label="Checking admin PIN" className="grid gap-4">
            <div className="skeleton h-12 w-full rounded-xl" />
            <div className="skeleton h-12 w-full rounded-full" />
            <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[var(--dim)]"><Spinner /> Verifying PIN securely…</p>
          </div>
        ) : (
          <form className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.length < 6) { showNotice("Enter the admin PIN (at least 6 characters).", "error"); return; }
              showNotice("");
              sessionStorage.setItem("qafla-admin-pin", pinInput);
              setPin(pinInput);
            }}>
            <PinField label="Admin PIN" value={pinInput} onChange={setPinInput} autoComplete="current-password"
              show={showPin} onToggle={() => setShowPin(!showPin)} fieldProps={{ ...FIELDS.getAdminData.pin }} />
            {notice && noticeKind === "error" ? (
              <p key={notice} role="alert" className="shake rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{notice}</p>
            ) : null}
            {admin.isError ? (
              <p role="alert" className="shake rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {admin.error instanceof Error ? admin.error.message : "Wrong PIN."}
              </p>
            ) : null}
            <button type="submit" className={`${goldBtn} group w-full`} disabled={admin.isFetching}>
              {admin.isFetching ? <><Spinner /> Checking…</> : <>Open admin panel <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span></>}
            </button>
            <p className="text-center text-xs leading-relaxed text-[var(--dim)]">
              Forgot the PIN? It can only be changed from inside the panel with the current PIN —
              contact the portal owner. 5 wrong tries lock sign-in for 15 minutes.
            </p>
          </form>
        )}
      </AdminAuthShell>
    );
  }

  const data = admin.data;
  const pendingBookings = data.bookings.filter((b) => b.status === "PENDING");
  const pendingPartners = data.partnerRequests.filter((p) => p.status === "PENDING");
  const newMessages = data.messages.filter((m) => m.status === "NEW");
  const approvedPartners = data.partnerRequests.filter((p) => p.status === "APPROVED");
  const approvedNoCode = approvedPartners.filter((p) => !p.hasAccessCode);
  const needsAction = pendingBookings.length + pendingPartners.length + newMessages.length + approvedNoCode.length;
  const liveCount = (rows: Array<{ status: string }>) => rows.filter((r) => r.status === "ACTIVE").length;
  const draftCount = [...data.packages, ...data.hotels].filter((r) => r.status === "DRAFT").length;
  const inactiveCount = [...data.packages, ...data.hotels, ...data.tickets].filter((r) => r.status === "INACTIVE").length;
  const noPriceCount =
    data.packages.filter((p) => p.b2cAdult === null).length +
    data.hotels.filter((h) => h.nightlyPrice === null).length +
    data.tickets.filter((t) => t.b2cPrice === null).length;
  const lowSeats = data.tickets.filter((t) => t.status === "ACTIVE" && t.availableSeats !== null && t.availableSeats <= 5);
  const seatsLeft = data.tickets.filter((t) => t.status === "ACTIVE")
    .reduce((sum, t) => sum + (t.availableSeats ?? 0), 0);
  const todayCount = [...data.bookings, ...data.partnerRequests, ...data.messages].filter((r) => isToday(r.createdAt)).length;
  const weekCount = [...data.bookings, ...data.partnerRequests, ...data.messages].filter((r) => withinDays(r.createdAt, 7)).length;
  const overdue = pendingBookings.filter((b) => !withinDays(b.createdAt, 3)).length;

  const navSections: Array<[string, Array<[string, string, number]>]> = [
    ["Operations", [
      ["overview", "Overview", needsAction],
      ["bookings", "Bookings", pendingBookings.length],
      ["messages", "Messages", newMessages.length],
    ]],
    ["Live catalog", [
      ["packages", "Packages", liveCount(data.packages)],
      ["hotels", "Hotels", liveCount(data.hotels)],
      ["tickets", "Tickets", liveCount(data.tickets)],
    ]],
    ["Partners & system", [
      ["partners", "Partners (B2B)", pendingPartners.length],
      ["settings", "Settings & security", approvedNoCode.length],
    ]],
  ];
  const goTab = (key: string) => {
    setTab(key); setEditing(null); setConfirmDiscard(false);
    setQueueSearch(""); setQueueStatus("ALL"); setQueueAge("ALL"); setQueueSort("newest");
    setCatalogSearch(""); setCatalogStatus("ALL");
  };

  const startEdit = (kind: "package" | "hotel" | "ticket", item: Record<string, unknown> | null) => {
    const fields = kind === "package" ? PKG_FIELDS : kind === "hotel" ? HOTEL_FIELDS : TICKET_FIELDS;
    const values: Record<string, string> = { ...(DEFAULTS[kind] ?? {}) };
    if (item) for (const f of fields) values[f.key] = item[f.key] === null || item[f.key] === undefined ? "" : String(item[f.key]);
    setEditing({ kind, id: item ? Number(item.id) : null, values, initial: JSON.stringify(values) });
    setEditorErrors([]); setConfirmDiscard(false); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const rowValues = (kind: "package" | "hotel" | "ticket", item: Record<string, unknown>) => {
    const fields = kind === "package" ? PKG_FIELDS : kind === "hotel" ? HOTEL_FIELDS : TICKET_FIELDS;
    const values: Record<string, string> = {};
    for (const f of fields) values[f.key] = item[f.key] === null || item[f.key] === undefined ? "" : String(item[f.key]);
    return values;
  };
  const duplicateItem = (kind: "package" | "hotel" | "ticket", item: Record<string, unknown>, title: string) => {
    const values = rowValues(kind, item);
    if (kind !== "ticket") values.name = `${values.name ?? title} (Copy)`;
    if (values.status) values.status = kind === "ticket" ? "INACTIVE" : "DRAFT";
    saveExisting.mutate({
      kind, item: itemPayload(kind, null, values),
      label: `Duplicated as a hidden ${kind === "ticket" ? "inactive" : "draft"} copy — edit it, then publish.`,
    });
  };
  const togglePublish = (kind: "package" | "hotel" | "ticket", item: Record<string, unknown>, title: string) => {
    const values = rowValues(kind, item);
    const next = values.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    values.status = next;
    saveExisting.mutate({
      kind, item: itemPayload(kind, Number(item.id), values),
      label: next === "ACTIVE" ? `“${title}” is now live on the portal.` : `“${title}” is hidden from the portal.`,
    });
  };

  const downloadCsv = (filename: string, rows: Array<Record<string, string | number | null>>) => {
    if (rows.length === 0) { showNotice("Nothing to export yet.", "error"); return; }
    const headers = Object.keys(rows[0] ?? {});
    const esc = (v: string | number | null) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h] ?? null)).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    showNotice(`Exported ${rows.length} row(s) to ${filename}.`);
  };
  const exportBookings = (rows: typeof data.bookings) => downloadCsv("qafla-bookings.csv", rows.map((b) => ({
    reference: b.reference, kind: b.kind, service: b.itemTitle, audience: b.audience,
    name: b.contactName, phone: b.contactPhone, email: b.contactEmail, city: b.city,
    travelDate: b.travelDate, adults: b.adults, children: b.children, infants: b.infants,
    room: b.roomType, status: b.status, notes: b.notes, adminNote: b.adminNote, createdAt: b.createdAt,
  })));
  const exportPartners = (rows: typeof data.partnerRequests) => downloadCsv("qafla-partners.csv", rows.map((x) => ({
    reference: x.reference, business: x.businessName, type: x.businessType, contact: x.contactName,
    phone: x.phone, email: x.email, city: x.city, status: x.status,
    hasAccessCode: x.hasAccessCode ? "yes" : "no", message: x.message, createdAt: x.createdAt,
  })));
  const exportMessages = (rows: typeof data.messages) => downloadCsv("qafla-messages.csv", rows.map((x) => ({
    reference: x.reference, name: x.name, phone: x.phone, email: x.email,
    subject: x.subject, message: x.message, status: x.status, createdAt: x.createdAt,
  })));

  const queueTools = (statuses: string[], onExport: () => void, label: string, shown: number, total: number) => (
    <div className="toolbar-enter mb-4 rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap">
        <div className="col-span-2 sm:min-w-52 sm:flex-1">
          <Field label={`Search ${label}`}>
            <input aria-label={`Search ${label}`} className={inputCls} value={queueSearch}
              onChange={(e) => setQueueSearch(e.target.value)} placeholder="Reference, name, phone, service…" />
          </Field>
        </div>
        <Field label="Status">
          <select aria-label={`Filter ${label} by status`} className={inputCls} value={queueStatus}
            onChange={(e) => setQueueStatus(e.target.value)}>
            <option value="ALL">All statuses</option>
            {statuses.map((st) => <option key={st}>{st}</option>)}
          </select>
        </Field>
        <Field label="Received">
          <select aria-label={`Filter ${label} by date`} className={inputCls} value={queueAge}
            onChange={(e) => setQueueAge(e.target.value)}>
            <option value="ALL">Any time</option>
            <option value="TODAY">Today</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </Field>
        <Field label="Sort">
          <select aria-label={`Sort ${label}`} className={inputCls} value={queueSort}
            onChange={(e) => setQueueSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first (clear backlog)</option>
          </select>
        </Field>
        <button type="button" className={`${outlineBtn} w-full px-4 sm:w-auto sm:px-6`} onClick={onExport}>Export CSV</button>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--dim)]" aria-live="polite">
        <span>Showing <strong className="text-[var(--text)]">{shown}</strong> of {total}</span>
        {(queueSearch || queueStatus !== "ALL" || queueAge !== "ALL") ? (
          <button type="button" className="font-bold text-[var(--gold-dark)] underline underline-offset-2"
            onClick={() => { setQueueSearch(""); setQueueStatus("ALL"); setQueueAge("ALL"); }}>
            Clear search &amp; filters
          </button>
        ) : null}
      </p>
    </div>
  );
  const matchesQueue = (status: string, haystack: string, createdAt: string) =>
    (queueStatus === "ALL" || status === queueStatus) &&
    (queueAge === "ALL" || (queueAge === "TODAY" ? isToday(createdAt) : withinDays(createdAt, Number(queueAge)))) &&
    haystack.toLowerCase().includes(queueSearch.trim().toLowerCase());
  const sortQueue = <T extends { createdAt: string }>(rows: T[]) =>
    [...rows].sort((a, b) => queueSort === "oldest"
      ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt));

  const contactActions = (name: string, phone: string, email: string | null, reference: string, waText: string) => (
    <>
      <a className={`${goldBtn} col-span-2 sm:col-span-1`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${name}`}
        href={waLink(waText, phone.replace(/\D/g, "").replace(/^0/, "92"))}>
        WhatsApp
      </a>
      <a className={adminSmallBtn} href={`tel:${phone.replace(/\s/g, "")}`} aria-label={`Call ${name}`}>Call</a>
      {email ? <a className={adminSmallBtn} href={`mailto:${email}?subject=${encodeURIComponent(`Qafla-e-Samar — ${reference}`)}`} aria-label={`Email ${name}`}>Email</a> : null}
      <button type="button" className={adminSmallBtn} aria-label={`Copy reference ${reference}`}
        onClick={() => void copyText(reference, "Reference")}>Copy ref</button>
      <button type="button" className={adminSmallBtn} aria-label={`Copy phone of ${name}`}
        onClick={() => void copyText(phone, "Phone")}>Copy phone</button>
    </>
  );

  const catalogPrice = (kind: "package" | "hotel" | "ticket", item: Record<string, unknown>) =>
    kind === "package" ? (item.b2cAdult as number | null)
    : kind === "hotel" ? (item.nightlyPrice as number | null)
    : (item.b2cPrice as number | null);
  const catalogSection = (
    kind: "package" | "hotel" | "ticket",
    items: Array<Record<string, unknown>>,
    title: (item: Record<string, unknown>) => string,
    sub: (item: Record<string, unknown>) => string,
  ) => {
    const filtered = items
      .filter((item) => (catalogStatus === "ALL" || String(item.status) === catalogStatus) &&
        `${title(item)} ${sub(item)} ${String(item.status)}`.toLowerCase().includes(catalogSearch.trim().toLowerCase()))
      .sort((a, b) => {
        if (catalogSort === "name") return title(a).localeCompare(title(b));
        if (catalogSort === "priceLow") return (catalogPrice(kind, a) ?? Number.MAX_SAFE_INTEGER) - (catalogPrice(kind, b) ?? Number.MAX_SAFE_INTEGER);
        if (catalogSort === "priceHigh") return (catalogPrice(kind, b) ?? -1) - (catalogPrice(kind, a) ?? -1);
        if (catalogSort === "status") return String(a.status).localeCompare(String(b.status));
        return Number(b.featured ?? 0) - Number(a.featured ?? 0) || title(a).localeCompare(title(b));
      });
    const live = items.filter((i) => i.status === "ACTIVE").length;
    return (
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold capitalize sm:text-3xl">{kind}s</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              <strong className="text-[var(--text)]">{live} live</strong> of {items.length} · changes publish to the portal instantly.
            </p>
          </div>
          <button type="button" className={`${goldBtn} group w-full sm:w-auto`} onClick={() => startEdit(kind, null)}>
            <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:rotate-90">+</span> Add {kind}
          </button>
        </div>
        <div className="toolbar-enter mb-4 rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap">
            <div className="col-span-2 sm:min-w-52 sm:flex-1">
              <Field label={`Search ${kind}s`}>
                <input aria-label={`Search ${kind}s`} className={inputCls} value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)} placeholder={`Search ${kind} name, city, airline…`} />
              </Field>
            </div>
            <Field label="Visibility">
              <select aria-label={`Filter ${kind}s by visibility`} className={inputCls} value={catalogStatus}
                onChange={(e) => setCatalogStatus(e.target.value)}>
                <option value="ALL">All</option>
                <option value="ACTIVE">Live (ACTIVE)</option>
                {kind !== "ticket" ? <option value="DRAFT">Draft (hidden)</option> : null}
                <option value="INACTIVE">Inactive (hidden)</option>
              </select>
            </Field>
            <Field label="Sort">
              <select aria-label={`Sort ${kind}s`} className={inputCls} value={catalogSort}
                onChange={(e) => setCatalogSort(e.target.value)}>
                <option value="featured">Featured first</option>
                <option value="name">Name A–Z</option>
                <option value="priceLow">Price low → high</option>
                <option value="priceHigh">Price high → low</option>
                <option value="status">Visibility</option>
              </select>
            </Field>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--dim)]" aria-live="polite">
            <span>Showing <strong className="text-[var(--text)]">{filtered.length}</strong> of {items.length}</span>
            {(catalogSearch || catalogStatus !== "ALL") ? (
              <button type="button" className="font-bold text-[var(--gold-dark)] underline underline-offset-2"
                onClick={() => { setCatalogSearch(""); setCatalogStatus("ALL"); }}>Clear search &amp; filters</button>
            ) : null}
          </p>
        </div>
        {items.length === 0 ? (
          <div className="result-pop border-breathe rounded-[1.75rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-6 py-10 text-center">
            <h4 className="font-display text-2xl font-bold">No {kind}s yet</h4>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
              Add the first {kind} with the team&apos;s real rate. Leave a price empty to show
              “Rate on request” — never guess a rate.
            </p>
            <button type="button" className={`${goldBtn} mt-5`} onClick={() => startEdit(kind, null)}>+ Add first {kind}</button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="result-pop rounded-2xl border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-5 py-6 text-sm text-[var(--dim)]">
            No {kind}s match this search/filter. Clear the filters to see all {items.length}.
          </p>
        ) : (
          <div className="grid gap-3">
            {filtered.map((item, i) => {
              const name = title(item);
              const price = catalogPrice(kind, item);
              const seats = kind === "ticket" ? (item.availableSeats as number | null) : null;
              return (
                <article key={String(item.id)} className="stagger-item rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] transition duration-300 hover:border-[var(--gold)]/60 hover:shadow-[var(--shadow-lift)] sm:p-5" style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-display text-lg font-bold leading-snug">{name}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{sub(item)}</p>
                      <p className="mt-2.5 flex flex-wrap gap-1.5">
                        <StatusPill status={String(item.status)} />
                        {Number(item.featured ?? 0) === 1 ? <span className={`${adminChip} bg-[var(--violet)] text-[var(--gold)]`}>★ Featured</span> : null}
                        {price === null ? <span className={`${adminChip} bg-amber-100 text-amber-800`}>Rate on request</span> : null}
                        {seats !== null && seats <= 5 ? <span className={`${adminChip} bg-rose-100 text-rose-800`}>{seats} seats left</span> : null}
                        {item.status !== "ACTIVE" ? <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>Hidden from portal</span> : null}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3.5 [&>button]:flex-1 [&>button]:basis-[calc(50%-0.25rem)] sm:[&>button]:flex-none sm:[&>button]:basis-auto">
                    <button type="button" className={violetBtn} aria-label={`Edit ${name}`} onClick={() => startEdit(kind, item)}>Edit</button>
                    <button type="button" className={adminSmallBtn} aria-label={`Duplicate ${name}`}
                      disabled={saveExisting.isPending} onClick={() => duplicateItem(kind, item, name)}>Duplicate</button>
                    <button type="button" className={adminSmallBtn}
                      aria-label={item.status === "ACTIVE" ? `Hide ${name} from portal` : `Publish ${name} on portal`}
                      disabled={saveExisting.isPending} onClick={() => togglePublish(kind, item, name)}>
                      {item.status === "ACTIVE" ? "Hide from portal" : "Publish live"}
                    </button>
                    <span className="hidden flex-1 sm:block" />
                    {confirmDelete === `${kind}-${String(item.id)}` ? (
                      <>
                        <span className="basis-full text-center text-sm font-semibold text-rose-700 sm:basis-auto sm:text-left">Delete permanently?</span>
                        <button type="button" aria-label={`Confirm delete ${name}`}
                          className="pill-pop inline-flex min-h-10 items-center justify-center rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white shadow-[0_10px_24px_rgba(225,29,72,0.35)] transition hover:bg-rose-700 active:scale-[0.97]"
                          onClick={() => { setConfirmDelete(""); deleteItem.mutate({ kind, id: Number(item.id) }); }}>
                          Confirm delete
                        </button>
                        <button type="button" aria-label="Cancel delete" className={adminSmallBtn} onClick={() => setConfirmDelete("")}>Keep</button>
                      </>
                    ) : (
                      <button type="button" aria-label={`Delete ${name}`}
                        className="inline-flex min-h-10 items-center justify-center rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700 transition duration-300 hover:-translate-y-0.5 hover:bg-rose-50 active:scale-[0.97]"
                        onClick={() => setConfirmDelete(`${kind}-${String(item.id)}`)}>
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  const globalResults = (() => {
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    const out: Array<{ key: string; tab: string; title: string; sub: string; search: string; catalog?: boolean }> = [];
    for (const b of data.bookings) if (`${b.reference} ${b.itemTitle} ${b.contactName} ${b.contactPhone}`.toLowerCase().includes(q))
      out.push({ key: `b${b.id}`, tab: "bookings", title: `${b.reference} — ${b.itemTitle}`, sub: `Booking · ${b.contactName} · ${b.status}`, search: b.reference });
    for (const p of data.partnerRequests) if (`${p.reference} ${p.businessName} ${p.contactName} ${p.phone} ${p.city}`.toLowerCase().includes(q))
      out.push({ key: `p${p.id}`, tab: "partners", title: `${p.reference} — ${p.businessName}`, sub: `Partner · ${p.city} · ${p.status}`, search: p.reference });
    for (const m of data.messages) if (`${m.reference} ${m.name} ${m.phone} ${m.subject}`.toLowerCase().includes(q))
      out.push({ key: `m${m.id}`, tab: "messages", title: `${m.reference} — ${m.subject}`, sub: `Message · ${m.name} · ${m.status}`, search: m.reference });
    for (const p of data.packages) if (p.name.toLowerCase().includes(q))
      out.push({ key: `pkg${p.id}`, tab: "packages", title: p.name, sub: `Package · ${p.status}`, search: p.name, catalog: true });
    for (const h of data.hotels) if (`${h.name} ${h.city}`.toLowerCase().includes(q))
      out.push({ key: `h${h.id}`, tab: "hotels", title: h.name, sub: `Hotel · ${h.city} · ${h.status}`, search: h.name, catalog: true });
    for (const t of data.tickets) if (`${t.fromCity} ${t.toCity} ${t.airline} ${t.flightNumber ?? ""}`.toLowerCase().includes(q))
      out.push({ key: `t${t.id}`, tab: "tickets", title: `${t.fromCity} → ${t.toCity}`, sub: `Ticket · ${t.airline} · ${t.status}`, search: t.airline, catalog: true });
    return out.slice(0, 8);
  })();
  const lastUpdated = admin.dataUpdatedAt
    ? new Date(admin.dataUpdatedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" })
    : "";

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() - (6 - i));
    const next = new Date(day); next.setDate(next.getDate() + 1);
    const count = [...data.bookings, ...data.partnerRequests, ...data.messages]
      .filter((r) => { const t = new Date(r.createdAt).getTime(); return t >= day.getTime() && t < next.getTime(); }).length;
    return { label: day.toLocaleDateString(undefined, { weekday: "short" }), date: day.getDate(), count };
  });
  const last7Max = Math.max(1, ...last7.map((d) => d.count));
  const statusColors: Record<string, string> = {
    PENDING: "#d4af37", CONTACTED: "#38bdf8", CONFIRMED: "#10b981", COMPLETED: "#2b1b38", CANCELLED: "#f43f5e",
  };
  const donut = (() => {
    if (!data.bookings.length) return "conic-gradient(#e6dfeb 0 100%)";
    let acc = 0;
    const parts = ["PENDING", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => {
      const pct = (data.bookings.filter((b) => b.status === st).length / data.bookings.length) * 100;
      const part = `${statusColors[st]} ${acc}% ${acc + pct}%`;
      acc += pct;
      return part;
    });
    return `conic-gradient(${parts.join(", ")})`;
  })();
  const activity = [
    ...data.bookings.map((b) => ({ key: `b${b.id}`, tab: "bookings", title: `${b.reference} · ${b.itemTitle}`, sub: `Booking — ${b.contactName}`, status: b.status, createdAt: b.createdAt })),
    ...data.partnerRequests.map((p) => ({ key: `p${p.id}`, tab: "partners", title: `${p.reference} · ${p.businessName}`, sub: `Partner — ${p.city}`, status: p.status, createdAt: p.createdAt })),
    ...data.messages.map((m) => ({ key: `m${m.id}`, tab: "messages", title: `${m.reference} · ${m.subject}`, sub: `Message — ${m.name}`, status: m.status, createdAt: m.createdAt })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const actionItems = [
    overdue ? { label: `${overdue} booking(s) waiting over 3 days`, detail: "Oldest pending requests — contact or close them first.", tab: "bookings", urgent: true } : null,
    pendingBookings.length ? { label: `${pendingBookings.length} pending booking request(s)`, detail: "Customers and partners awaiting a reply or quotation.", tab: "bookings", urgent: false } : null,
    pendingPartners.length ? { label: `${pendingPartners.length} partner request(s) to review`, detail: "Approve genuine agencies, then set their access code.", tab: "partners", urgent: false } : null,
    approvedNoCode.length ? { label: `${approvedNoCode.length} approved partner(s) without an access code`, detail: "They cannot open B2B rates until a code is set.", tab: "partners", urgent: true } : null,
    newMessages.length ? { label: `${newMessages.length} new contact message(s)`, detail: "Unread enquiries from the Contact page.", tab: "messages", urgent: false } : null,
    lowSeats.length ? { label: `${lowSeats.length} flight(s) with 5 or fewer seats`, detail: "Update seat counts or hide sold-out groups.", tab: "tickets", urgent: false } : null,
    draftCount + inactiveCount ? { label: `${draftCount} draft + ${inactiveCount} inactive catalog item(s)`, detail: "Hidden from the portal — publish when rates are confirmed.", tab: "packages", urgent: false } : null,
    noPriceCount ? { label: `${noPriceCount} item(s) showing “Rate on request”`, detail: "Add confirmed rates to convert more enquiries.", tab: "packages", urgent: false } : null,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <main className="bg-[var(--surface-muted)]">
      <div className="mx-auto grid max-w-[1440px] gap-4 px-3 py-4 sm:gap-5 sm:px-6 sm:py-6 lg:grid-cols-[252px_minmax(0,1fr)] lg:py-8">
        {/* Sidebar / mobile section bar */}
        <aside className="panel-enter overflow-hidden rounded-[1.5rem] bg-[var(--violet)] text-white shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] lg:sticky lg:top-24 lg:self-start">
          <div className="relative flex items-center gap-3 px-4 pb-1 pt-4 lg:hidden">
            <span aria-hidden="true" className="pattern-lattice drift-lattice pointer-events-none absolute inset-0 opacity-50" />
            <img src={logo} alt="" className="relative h-10 w-10 flex-none rounded-full object-cover ring-2 ring-[var(--gold)]/70" />
            <div className="relative min-w-0 flex-1">
              <p className="font-brand truncate text-sm font-bold leading-tight">Qafla e Samar</p>
              <p className="text-xs font-semibold text-[var(--gold-light)]">Admin control room</p>
            </div>
            <p className="relative flex flex-none items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">
              <span aria-hidden="true" className="pulse-dot relative h-2 w-2 rounded-full bg-emerald-400" />
              Signed in
            </p>
          </div>
          <div className="relative hidden p-5 pb-4 lg:block">
            <span aria-hidden="true" className="pattern-lattice drift-lattice absolute inset-0 opacity-50" />
            <div className="relative flex items-center gap-3">
              <img src={logo} alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-[var(--gold)]/70" />
              <div>
                <p className="font-brand text-sm font-bold leading-tight">Qafla e Samar</p>
                <p className="text-xs font-semibold text-[var(--gold-light)]">Admin control room</p>
              </div>
            </div>
            <p className="relative mt-4 flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">
              <span aria-hidden="true" className="pulse-dot relative h-2 w-2 rounded-full bg-emerald-400" />
              Signed in · auto-lock 30 min
            </p>
          </div>
          <nav aria-label="Admin sections" className="relative grid grid-cols-4 gap-1.5 p-2.5 sm:gap-2 sm:p-3 lg:flex lg:flex-col lg:px-3 lg:pb-4">
            {navSections.map(([section, items]) => (
              <div key={section} className="contents lg:flex lg:flex-col lg:gap-1.5">
                <p className="hidden px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/50 lg:block">{section}</p>
                {items.map(([key, label, badge]) => (
                  <button key={key} type="button" aria-current={tab === key && !editing ? "page" : undefined}
                    onClick={() => goTab(key)}
                    className={`relative flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-2xl bg-white/[0.04] px-1.5 py-2 text-center text-[11px] font-bold leading-tight transition duration-300 active:scale-[0.97] sm:min-h-14 sm:px-2 sm:text-xs lg:min-h-11 lg:w-full lg:flex-row lg:justify-between lg:gap-3 lg:bg-transparent lg:px-4 lg:py-2.5 lg:text-left lg:text-sm lg:leading-normal lg:hover:-translate-y-px ${tab === key && !editing ? "tab-active-pop bg-[var(--gold)] text-[var(--violet)] shadow-[0_10px_24px_rgba(212,175,55,0.35)] lg:bg-[var(--gold)]" : "text-white/85 hover:bg-white/10 hover:text-white"}`}>
                    <span>{label}</span>
                    {badge > 0 ? (
                      <span className={`absolute -right-1 -top-1 min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-black leading-none shadow ring-2 ring-[var(--violet)] lg:static lg:min-w-0 lg:px-2 lg:py-0.5 lg:text-[11px] lg:shadow-none lg:ring-0 ${tab === key && !editing ? "bg-[var(--violet)] text-[var(--gold)]" : "bg-[var(--gold)] text-[var(--violet)] lg:bg-white/15 lg:text-[var(--gold-light)]"}`}>{badge}</span>
                    ) : null}
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div className="relative hidden border-t border-white/10 p-4 lg:block">
            <p className="text-xs leading-relaxed text-white/70">
              B2B rates and customer details stay inside this panel. Publish only confirmed rates.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          {/* Command bar */}
          <div className="toolbar-enter relative z-20 mb-4 rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:mb-5 sm:rounded-[1.75rem] sm:p-5">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="order-1 min-w-0 flex-1 sm:order-none sm:flex-none">
                <h2 className="font-display text-[22px] font-bold leading-tight sm:text-3xl">
                  {editing ? (editing.id ? `Edit ${editing.kind}` : `Add ${editing.kind}`)
                    : tab === "overview" ? "Admin overview"
                    : tab === "settings" ? "Settings & security"
                    : `${tab[0]?.toUpperCase()}${tab.slice(1)}`}
                </h2>
                <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-[var(--dim)] sm:text-xs" aria-live="polite">
                  {needsAction ? `${needsAction} item(s) need attention` : "All queues clear"}
                  {lastUpdated ? ` · Updated ${lastUpdated}` : ""}
                  {admin.isFetching ? " · Refreshing…" : ""}
                </p>
              </div>
              <span className="hidden flex-1 sm:block" />
              <div className="relative order-3 w-full sm:order-none sm:w-72">
                <label className="sr-only" htmlFor="admin-global-search">Search admin (bookings, partners, catalog)</label>
                <input id="admin-global-search" ref={globalSearchRef} className={`${inputCls} pr-4 sm:pr-16`} value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search ref, name, phone, package…" />
                <kbd aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)] sm:block">Ctrl K</kbd>
                {globalSearch.trim().length >= 2 ? (
                  <div className="panel-enter absolute inset-x-0 top-full z-30 mt-2 max-h-[65vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white shadow-[var(--shadow-lift)]">
                    {globalResults.length === 0 ? (
                      <p className="px-4 py-3 text-sm text-[var(--dim)]">No matches for “{globalSearch.trim()}”.</p>
                    ) : globalResults.map((r) => (
                      <button key={r.key} type="button" aria-label={`Open ${r.title}`}
                        className="block w-full px-4 py-3 text-left transition hover:bg-[var(--surface-warm)]"
                        onClick={() => {
                          goTab(r.tab);
                          if (r.catalog) setCatalogSearch(r.search); else setQueueSearch(r.search);
                          setGlobalSearch("");
                        }}>
                        <span className="block truncate text-sm font-bold">{r.title}</span>
                        <span className="block text-xs font-semibold text-[var(--dim)]">{r.sub}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button type="button" className={`${adminSmallBtn} order-2 sm:order-none`} aria-label="Refresh admin data"
                disabled={admin.isFetching} onClick={() => void admin.refetch()}>
                {admin.isFetching ? <><Spinner /> Refreshing</> : "↻ Refresh"}
              </button>
              <button type="button" className={`${adminSmallBtn} order-4 min-h-11 flex-1 sm:order-none sm:min-h-10 sm:flex-none`} onClick={() => lockAdmin()}>Lock</button>
              <button type="button" className={`${outlineBtn} order-5 flex-1 px-4 sm:order-none sm:flex-none sm:px-6`} onClick={() => lockAdmin("Signed out. Enter the PIN to sign in again.")}>Sign out</button>
            </div>
          </div>

          {notice ? (
            <p key={`${noticeKind}:${notice}`} role={noticeKind === "error" ? "alert" : "status"}
              className={`${noticeKind === "error" ? "shake" : "notice-pop"} mb-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-[var(--shadow-card)] ${noticeKind === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"}`}>
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss notice" className="min-h-8 flex-none rounded-full px-2 font-black" onClick={() => setNotice("")}>✕</button>
            </p>
          ) : null}

          <div key={editing ? `edit-${editing.kind}-${editing.id ?? "new"}` : tab} className="panel-enter">

          {!editing && tab === "overview" ? (
            <section className="grid gap-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {[
                  { label: "Needs action", value: needsAction, sub: overdue ? `${overdue} overdue over 3 days` : "Pending queues + partner codes", target: "bookings", accent: needsAction > 0 },
                  { label: "New today", value: todayCount, sub: `${weekCount} received in last 7 days`, target: "bookings", accent: false },
                  { label: "Live catalog", value: liveCount(data.packages) + liveCount(data.hotels) + liveCount(data.tickets), sub: `${liveCount(data.packages)} packages · ${liveCount(data.hotels)} hotels · ${liveCount(data.tickets)} tickets`, target: "packages", accent: false },
                  { label: "Approved partners", value: approvedPartners.length, sub: approvedNoCode.length ? `${approvedNoCode.length} still need an access code` : "All approved partners can sign in", target: "partners", accent: approvedNoCode.length > 0 },
                ].map((kpi, i) => (
                  <button key={kpi.label} type="button" onClick={() => goTab(kpi.target)}
                    className={`card-lift group stagger-item rounded-[1.25rem] border p-4 text-left shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-5 ${kpi.accent ? "border-[var(--gold)]/70 bg-[var(--surface-warm)]" : "border-[var(--border)] bg-white"}`}
                    style={{ animationDelay: `${i * 70}ms` }}>
                    <span aria-hidden="true" className="group-bob mb-3 block h-2 w-2 rotate-45 bg-[var(--gold)]" />
                    <p className="font-display text-3xl font-bold sm:text-4xl"><AnimatedNumber value={kpi.value} /></p>
                    <p className="mt-1 text-[13px] font-bold leading-snug sm:text-sm">{kpi.label}</p>
                    <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-[var(--dim)] sm:text-xs">{kpi.sub}</p>
                  </button>
                ))}
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">Action centre</h3>
                    <span className={`${adminChip} ${needsAction ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                      {needsAction ? `${needsAction} to clear` : "All clear"}
                    </span>
                  </div>
                  {actionItems.length === 0 ? (
                    <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-5 text-center">
                      <SuccessCheck />
                      <p className="mt-3 font-bold text-emerald-900">Everything is handled</p>
                      <p className="mt-1 text-sm text-emerald-800">No pending bookings, partners or messages. Add fresh packages to keep enquiries coming.</p>
                    </div>
                  ) : (
                    <ul className="mt-4 grid gap-2.5">
                      {actionItems.map((item, i) => (
                        <li key={item.label} className="stagger-item" style={{ animationDelay: `${i * 60}ms` }}>
                          <button type="button" onClick={() => goTab(item.tab)}
                            className={`group flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] ${item.urgent ? "border-rose-200 bg-rose-50/70" : "border-[var(--border)] bg-[var(--surface-warm)]"}`}>
                            <span aria-hidden="true" className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-sm font-black ${item.urgent ? "bg-rose-600 text-white" : "bg-[var(--violet)] text-[var(--gold)]"}`}>{item.urgent ? "!" : "→"}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-bold leading-snug">{item.label}</span>
                              <span className="block text-xs font-medium text-[var(--dim)]">{item.detail}</span>
                            </span>
                            <span aria-hidden="true" className="font-black text-[var(--gold-dark)] transition-transform duration-300 group-hover:translate-x-1">›</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <h4 className="text-xs font-black uppercase tracking-[0.16em] text-[var(--dim)]">Quick actions</h4>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <button type="button" className={`${goldBtn} col-span-2 sm:col-span-1`} onClick={() => { setTab("packages"); startEdit("package", null); }}>+ Package</button>
                      <button type="button" className={adminSmallBtn} onClick={() => { setTab("hotels"); startEdit("hotel", null); }}>+ Hotel</button>
                      <button type="button" className={adminSmallBtn} onClick={() => { setTab("tickets"); startEdit("ticket", null); }}>+ Ticket</button>
                      <button type="button" className={adminSmallBtn} onClick={() => exportBookings(data.bookings)}>Export bookings</button>
                      <button type="button" className={adminSmallBtn} onClick={() => goTab("settings")}>Security settings</button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                    <h3 className="font-display text-xl font-bold">Last 7 days</h3>
                    <p className="mt-1 text-xs font-semibold text-[var(--dim)]">Bookings + partner requests + messages received</p>
                    <div className="mt-5 flex h-32 items-end gap-1.5 sm:h-36 sm:gap-3" role="img"
                      aria-label={`Requests per day, last 7 days: ${last7.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
                      {last7.map((day, i) => (
                        <div key={`${day.label}-${day.date}`} className="flex flex-1 flex-col items-center gap-2">
                          <span className="text-xs font-black">{day.count}</span>
                          <span aria-hidden="true" className="bar-anim w-full max-w-8 rounded-t-xl bg-gradient-to-t from-[var(--violet)] to-[var(--gold)] sm:max-w-10"
                            style={{ height: `${Math.max(6, (day.count / last7Max) * 96)}px`, animationDelay: `${i * 80}ms` }} />
                          <span className="whitespace-nowrap text-[10px] font-bold text-[var(--dim)] sm:text-[11px]">{day.label}<span className="hidden sm:inline"> {day.date}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                    <h3 className="font-display text-xl font-bold">Catalog health</h3>
                    <ul className="mt-4 grid gap-3 text-sm">
                      {[
                        ["Live on portal", liveCount(data.packages) + liveCount(data.hotels) + liveCount(data.tickets), data.packages.length + data.hotels.length + data.tickets.length],
                        ["With confirmed customer price", (data.packages.length + data.hotels.length + data.tickets.length) - noPriceCount, data.packages.length + data.hotels.length + data.tickets.length],
                        ["Approved partners with code", approvedPartners.length - approvedNoCode.length, approvedPartners.length],
                      ].map(([label, value, total]) => (
                        <li key={label as string}>
                          <span className="flex items-center justify-between gap-3">
                            <span className="font-semibold text-[var(--dim)]">{label as string}</span>
                            <strong>{value as number} / {total as number}</strong>
                          </span>
                          <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                            <span className="bar-anim block h-full rounded-full bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold)]"
                              style={{ width: `${(total as number) ? Math.max(3, ((value as number) / (total as number)) * 100) : 0}%` }} />
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 flex flex-wrap gap-1.5">
                      <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{draftCount} drafts</span>
                      <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{inactiveCount} inactive</span>
                      <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{seatsLeft} group seats left</span>
                      <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{data.bookings.length} total bookings</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                  <h3 className="font-display text-xl font-bold">Bookings by status</h3>
                  <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:flex-wrap sm:gap-6">
                    <div className="relative h-32 w-32 flex-none rounded-full shadow-[var(--shadow-card)] sm:h-36 sm:w-36" style={{ background: donut }}
                      role="img" aria-label={`Booking status breakdown of ${data.bookings.length} bookings`}>
                      <span className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white text-center">
                        <strong className="font-display text-3xl font-bold"><AnimatedNumber value={data.bookings.length} /></strong>
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--dim)]">requests</span>
                      </span>
                    </div>
                    <ul className="grid w-full min-w-0 flex-1 gap-2.5 text-sm sm:min-w-52">
                      {["PENDING", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => (
                        <li key={st} className="flex items-center gap-2.5">
                          <span aria-hidden="true" className="h-3 w-3 flex-none rounded" style={{ background: statusColors[st] }} />
                          <span className="flex-1 font-semibold text-[var(--dim)]">{st}</span>
                          <strong>{data.bookings.filter((b) => b.status === st).length}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <h4 className="mt-6 text-xs font-black uppercase tracking-[0.16em] text-[var(--dim)]">Requests by service</h4>
                  <ul className="mt-2.5 grid gap-1.5 text-sm">
                    {Array.from(new Set(data.bookings.map((b) => b.kind))).map((k) => (
                      <li key={k} className="flex justify-between rounded-lg px-2 py-1 transition duration-300 hover:translate-x-1 hover:bg-[var(--surface-warm)]">
                        <span className="font-semibold text-[var(--dim)]">{k}</span>
                        <strong>{data.bookings.filter((b) => b.kind === k).length}</strong>
                      </li>
                    ))}
                    {data.bookings.length === 0 ? <li className="text-[var(--dim)]">No requests yet.</li> : null}
                  </ul>
                </div>
                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">Latest activity</h3>
                    <button type="button" className={adminSmallBtn} onClick={() => goTab("bookings")}>Open bookings queue</button>
                  </div>
                  {activity.length === 0 ? (
                    <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
                      No activity yet — booking, partner and contact requests appear here the moment they arrive.
                    </p>
                  ) : (
                    <ul className="mt-4 grid gap-1.5">
                      {activity.map((row, i) => (
                        <li key={row.key} className="stagger-item" style={{ animationDelay: `${i * 55}ms` }}>
                          <button type="button" onClick={() => goTab(row.tab)} aria-label={`Open ${row.title}`}
                            className="flex w-full items-center justify-between gap-2 rounded-2xl px-2.5 py-2.5 text-left transition duration-300 hover:translate-x-1 hover:bg-[var(--surface-warm)] sm:px-3">
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold">{row.title}</span>
                              <span className="block text-xs font-medium text-[var(--dim)]">{row.sub} · {prettyDate(row.createdAt)}</span>
                            </span>
                            <StatusPill status={row.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ) : null}

          {editing ? (() => {
            const fields = editing.kind === "package" ? PKG_FIELDS : editing.kind === "hotel" ? HOTEL_FIELDS : TICKET_FIELDS;
            const fieldByKey = new Map(fields.map((f) => [f.key, f]));
            const dirty = JSON.stringify(editing.values) !== editing.initial;
            const v = editing.values;
            const previewTitle = editing.kind === "ticket"
              ? `${v.fromCity || "From"} → ${v.toCity || "To"}`
              : (v.name || `New ${editing.kind}`);
            const previewPrice = editing.kind === "package"
              ? money(v.currency ?? "", v.b2cAdult ? Number(v.b2cAdult) : null)
              : editing.kind === "hotel"
                ? `${money(v.currency ?? "", v.nightlyPrice ? Number(v.nightlyPrice) : null)} / night`
                : money(v.currency ?? "", v.b2cPrice ? Number(v.b2cPrice) : null);
            const checks: Array<[string, boolean]> = [
              ["Required details filled", validateItem(editing.kind, v).length === 0],
              ["Customer price set (or intentionally on request)", Boolean(v.b2cAdult || v.nightlyPrice || v.b2cPrice)],
              ["Description / notes written", Boolean((v.description || v.notes || "").trim())],
              ["Live on portal (ACTIVE)", v.status === "ACTIVE"],
            ];
            const done = checks.filter(([, ok]) => ok).length;
            const setValue = (key: string, value: string) =>
              setEditing({ ...editing, values: { ...editing.values, [key]: value } });
            return (
              <form className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  const errors = validateItem(editing.kind, editing.values);
                  setEditorErrors(errors);
                  if (errors.length) { showNotice(`Please fix ${errors.length} field(s) before saving.`, "error"); return; }
                  saveItem.mutate();
                }}>
                <div className="order-2 grid gap-4 xl:order-none">
                  <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className={`${adminChip} bg-[var(--violet)] text-[var(--gold)]`}>{editing.id ? "Editing live record" : "New record"}</span>
                      {dirty ? <span className={`${adminChip} bg-amber-100 text-amber-800`}>● Unsaved changes</span>
                        : <span className={`${adminChip} bg-emerald-100 text-emerald-800`}>No unsaved changes</span>}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                      Enter only rates confirmed by the team. Leave any price empty to show “Rate on request” —
                      B2B prices are partner-only and never appear in public.
                    </p>
                    {editorErrors.length ? (
                      <div role="alert" className="shake mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        <p className="font-bold">Fix these before saving:</p>
                        <ul className="mt-1.5 list-inside list-disc">
                          {editorErrors.map((err) => <li key={err}>{err}</li>)}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  {(EDITOR_GROUPS[editing.kind] ?? []).map(([groupTitle, groupText, keys], gi) => (
                    <fieldset key={groupTitle} className="stagger-item rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6"
                      style={{ animationDelay: `${gi * 60}ms` }}>
                      <legend className="sr-only">{groupTitle}</legend>
                      <div aria-hidden="true" className="mb-4 flex items-start gap-3">
                        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[var(--violet)] text-xs font-black text-[var(--gold)]">{gi + 1}</span>
                        <span>
                          <span className="font-display block text-lg font-bold leading-tight">{groupTitle}</span>
                          <span className="block text-xs font-medium leading-relaxed text-[var(--dim)]">{groupText}</span>
                        </span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {keys.map((key) => {
                          const f = fieldByKey.get(key);
                          if (!f) return null;
                          const wide = f.type === "textarea" || key === "name" || key === "address";
                          return (
                            <div key={f.key} className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
                              <Field label={f.label}>
                                {f.key === "featured" ? (
                                  <select aria-label={f.label} className={inputCls} value={v[f.key] ?? "0"}
                                    onChange={(e) => setValue(f.key, e.target.value)}>
                                    <option value="0">No — normal order</option>
                                    <option value="1">Yes — show first ★</option>
                                  </select>
                                ) : f.type === "select" ? (
                                  <select aria-label={f.label} className={inputCls} value={v[f.key] ?? ""}
                                    onChange={(e) => setValue(f.key, e.target.value)}>
                                    {(f.options ?? []).map((o) => <option key={o} value={o}>{o.replaceAll("_", " ")}</option>)}
                                  </select>
                                ) : f.type === "textarea" ? (
                                  <textarea aria-label={f.label} className={inputCls} rows={3} value={v[f.key] ?? ""}
                                    placeholder={f.placeholder} onChange={(e) => setValue(f.key, e.target.value)} />
                                ) : (
                                  <input aria-label={f.label} className={inputCls}
                                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                                    min={f.type === "number" ? 0 : undefined} step={f.type === "number" ? "any" : undefined}
                                    list={f.key === "currency" ? "qafla-currencies" : undefined}
                                    placeholder={f.placeholder}
                                    value={v[f.key] ?? ""}
                                    onChange={(e) => setValue(f.key, e.target.value)} />
                                )}
                              </Field>
                              {f.help ? <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--dim)]">{f.help}</p> : null}
                            </div>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                  <datalist id="qafla-currencies">
                    {["PKR", "SAR", "USD", "AED", "GBP", "EUR"].map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>

                <aside className="contents xl:sticky xl:top-24 xl:grid xl:gap-4 xl:self-start">
                  <div className="order-1 overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[var(--shadow-card)] xl:order-none">
                    <div className="relative h-32 overflow-hidden bg-[var(--violet-deep)]">
                      <img src={editing.kind === "hotel" ? hotelRoom : editing.kind === "ticket" ? flightSunset : makkahSunset}
                        alt="" className="h-full w-full object-cover opacity-80" />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--violet-deep)]/85 to-transparent" />
                      <p className="absolute bottom-3 left-4 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--gold-light)]">Customer preview</p>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl font-bold leading-snug">{previewTitle}</h3>
                      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
                        {editing.kind === "package" ? `${(v.packageType ?? "UMRAH").replaceAll("_", " ")} · ${v.durationDays || "—"} days · ${v.destination || "Makkah & Madinah"}`
                          : editing.kind === "hotel" ? `${v.city || "City"}${v.stars ? ` · ${v.stars}★` : ""}${v.distanceNote ? ` · ${v.distanceNote}` : ""}`
                          : `${(v.category ?? "").replaceAll("_", " ")} · ${v.airline || "Airline"}${v.travelDate ? ` · ${v.travelDate}` : ""}`}
                      </p>
                      <p className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl font-bold text-[var(--gold-dark)]">{previewPrice}</span>
                        <StatusPill status={v.status || "ACTIVE"} />
                        {v.featured === "1" ? <span className={`${adminChip} bg-[var(--violet)] text-[var(--gold)]`}>★ Featured</span> : null}
                      </p>
                      {(v.description || v.notes) ? (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--dim)]">{v.description || v.notes}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="order-3 rounded-[1.5rem] border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-card)] xl:order-none">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg font-bold">Publish checklist</h3>
                      <strong className="text-sm">{done}/{checks.length}</strong>
                    </div>
                    <span aria-hidden="true" className="mt-3 block h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <span className="bar-anim block h-full rounded-full bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold)]"
                        style={{ width: `${(done / checks.length) * 100}%` }} />
                    </span>
                    <ul className="mt-4 grid gap-2.5 text-sm">
                      {checks.map(([label, ok]) => (
                        <li key={label} className="flex items-start gap-2.5">
                          <span aria-hidden="true" className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-black ${ok ? "bg-emerald-100 text-emerald-800" : "bg-[var(--surface-muted)] text-[var(--dim)]"}`}>{ok ? "✓" : "·"}</span>
                          <span className={ok ? "font-semibold" : "font-medium text-[var(--dim)]"}>{label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bottom-safe-offset-3 order-4 sticky z-30 rounded-[1.5rem] border border-[var(--border)] bg-white/95 p-4 shadow-[var(--shadow-lift)] backdrop-blur xl:static xl:order-none">
                    {confirmDiscard ? (
                      <div className="grid gap-3">
                        <p className="text-sm font-bold text-rose-700">Discard unsaved changes?</p>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 active:scale-[0.98]"
                            onClick={() => { setEditing(null); setConfirmDiscard(false); }}>Discard changes</button>
                          <button type="button" className={outlineBtn} onClick={() => setConfirmDiscard(false)}>Keep editing</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <button type="submit" className={`${goldBtn} flex-1`} disabled={saveItem.isPending}>
                          {saveItem.isPending ? <><Spinner /> Saving…</> : `Save ${editing.kind}`}
                        </button>
                        <button type="button" className={outlineBtn}
                          onClick={() => (dirty ? setConfirmDiscard(true) : setEditing(null))}>Cancel</button>
                      </div>
                    )}
                    <p className="mt-2.5 text-center text-xs font-medium text-[var(--dim)]">
                      {v.status === "ACTIVE" ? "Saving publishes this live on the portal." : "Saved hidden until status is ACTIVE."}
                    </p>
                  </div>
                </aside>
              </form>
            );
          })() : null}

          {!editing && tab === "bookings" ? (() => {
            const rows = sortQueue(data.bookings.filter((b) =>
              matchesQueue(b.status, `${b.reference} ${b.itemTitle} ${b.contactName} ${b.contactPhone} ${b.kind} ${b.city ?? ""}`, b.createdAt)));
            return (
              <section>
                {queueTools(["PENDING", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"],
                  () => exportBookings(rows), "bookings", rows.length, data.bookings.length)}
                <div className="grid gap-3">
                  {rows.length === 0 ? (
                    <p className="result-pop border-breathe rounded-[1.5rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-5 py-8 text-center text-sm text-[var(--dim)]">
                      {data.bookings.length === 0 ? "No booking requests yet. They appear here the moment a customer or partner sends one." : "No bookings match this search/filter."}
                    </p>
                  ) : rows.map((b, i) => {
                    const age = ageLabel(b.createdAt);
                    const nextStatus = b.status === "PENDING" ? "CONTACTED" : b.status === "CONTACTED" ? "CONFIRMED" : null;
                    return (
                      <article key={b.id} className={`stagger-item rounded-[1.5rem] border bg-white p-4 shadow-[var(--shadow-card)] transition duration-300 hover:shadow-[var(--shadow-lift)] sm:p-6 ${b.status === "PENDING" && !withinDays(b.createdAt, 3) ? "border-rose-300" : "border-[var(--border)] hover:border-[var(--gold)]/60"}`}
                        style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">
                              <span>{b.reference} · {b.kind} · {b.audience}</span>
                              {b.status === "PENDING" ? <span className={`${adminChip} ${age.tone}`}>{age.text}</span> : null}
                            </p>
                            <h4 className="font-display mt-1.5 text-xl font-bold leading-snug">{b.itemTitle}</h4>
                            <p className="mt-1 break-words text-sm text-[var(--dim)]">
                              {b.contactName} · {b.contactPhone}{b.contactEmail ? ` · ${b.contactEmail}` : ""}{b.city ? ` · ${b.city}` : ""} · {prettyDate(b.createdAt)}
                            </p>
                            <p className="mt-1 flex flex-wrap gap-1.5">
                              <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{b.adults} adults</span>
                              <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{b.children} children</span>
                              <span className={`${adminChip} bg-[var(--surface-muted)] text-[var(--dim)]`}>{b.infants} infants</span>
                              {b.travelDate ? <span className={`${adminChip} bg-[var(--surface-warm)] text-[var(--gold-dark)]`}>Travel {b.travelDate}</span> : null}
                              {b.roomType ? <span className={`${adminChip} bg-[var(--surface-warm)] text-[var(--gold-dark)]`}>Room {b.roomType}</span> : null}
                            </p>
                            {b.notes ? <p className="mt-2.5 rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-sm leading-relaxed">“{b.notes}”</p> : null}
                            {b.adminNote ? <p className="mt-2 text-sm font-semibold text-[var(--gold-dark)]">Admin note: {b.adminNote}</p> : null}
                          </div>
                          <StatusPill status={b.status} />
                        </div>
                        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[var(--border)] pt-4 [&>button]:min-h-11 [&>button]:flex-1 sm:[&>button]:flex-none [&>label]:min-w-36 [&>label]:flex-1 sm:[&>label]:flex-none">
                          <Field label={`Status for ${b.reference}`}>
                            <select aria-label={`Status for ${b.reference}`} className={inputCls} value={b.status}
                              onChange={(e) => bookingStatus.mutate({ id: b.id, status: e.target.value, adminNote: b.adminNote ?? undefined })}>
                              {["PENDING", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"].map((s) => <option key={s}>{s}</option>)}
                            </select>
                          </Field>
                          {nextStatus ? (
                            <button type="button" className={violetBtn} aria-label={`Mark ${b.reference} as ${nextStatus.toLowerCase()}`}
                              onClick={() => bookingStatus.mutate({ id: b.id, status: nextStatus, adminNote: b.adminNote ?? undefined })}>
                              Mark {nextStatus.toLowerCase()} →
                            </button>
                          ) : null}
                          <div className="w-full flex-1 sm:w-auto sm:min-w-56">
                            <Field label={`Admin note for ${b.reference}`}>
                              <span className="flex gap-2">
                                <input {...FIELDS.updateBookingStatus.adminNote} aria-label={`Admin note for ${b.reference}`} className={`${inputCls} min-w-0 flex-1`}
                                  placeholder="Internal note (not shown to customer)"
                                  value={bookingNotes[b.id] ?? b.adminNote ?? ""}
                                  onChange={(e) => setBookingNotes({ ...bookingNotes, [b.id]: e.target.value })} />
                                <button type="button" className={adminSmallBtn} aria-label={`Save admin note for ${b.reference}`}
                                  onClick={() => bookingStatus.mutate({ id: b.id, status: b.status, adminNote: bookingNotes[b.id] ?? b.adminNote ?? "" })}>
                                  Save note
                                </button>
                              </span>
                            </Field>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                          {contactActions(b.contactName, b.contactPhone, b.contactEmail, b.reference,
                            `Assalam o Alaikum ${b.contactName}, this is Qafla-e-Samar regarding your request ${b.reference} (${b.itemTitle}).`)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })() : null}

          {!editing && tab === "packages" ? catalogSection("package", data.packages as unknown as Array<Record<string, unknown>>,
            (p) => String(p.name),
            (p) => `${String(p.packageType).replaceAll("_", " ")} · ${p.durationDays} days · ${p.destination}${p.startDate ? ` · ${p.startDate}${p.endDate ? ` → ${p.endDate}` : ""}` : ""}${p.makkahHotel ? ` · Makkah: ${p.makkahHotel}` : ""}${p.madinahHotel ? ` · Madinah: ${p.madinahHotel}` : ""} · B2C ${money(String(p.currency), p.b2cAdult as number | null)} · B2B ${money(String(p.currency), p.b2bAdult as number | null)}`) : null}
          {!editing && tab === "hotels" ? catalogSection("hotel", data.hotels as unknown as Array<Record<string, unknown>>,
            (h) => String(h.name),
            (h) => `${h.city}, ${h.country}${h.stars ? ` · ${h.stars}★` : ""}${h.distanceNote ? ` · ${h.distanceNote}` : ""}${h.address ? ` · ${h.address}` : ""} · ${money(String(h.currency), h.nightlyPrice as number | null)}/night · Partner ${money(String(h.currency), h.partnerPrice as number | null)}`) : null}
          {!editing && tab === "tickets" ? catalogSection("ticket", data.tickets as unknown as Array<Record<string, unknown>>,
            (t) => `${t.fromCity} → ${t.toCity}`,
            (t) => `${String(t.category).replaceAll("_", " ")} · ${t.airline}${t.flightNumber ? ` ${t.flightNumber}` : ""}${t.travelDate ? ` · ${t.travelDate}` : ""}${t.departureTime ? ` ${t.departureTime}` : ""}${t.returnDate ? ` · Return ${t.returnDate}` : ""}${t.baggage ? ` · ${t.baggage}` : ""}${t.availableSeats !== null ? ` · ${t.availableSeats}/${t.totalSeats ?? "—"} seats` : ""} · B2C ${money(String(t.currency), t.b2cPrice as number | null)} · B2B ${money(String(t.currency), t.b2bPrice as number | null)}`) : null}

          {!editing && tab === "partners" ? (() => {
            const rows = sortQueue(data.partnerRequests.filter((x) =>
              matchesQueue(x.status, `${x.reference} ${x.businessName} ${x.contactName} ${x.phone} ${x.city}`, x.createdAt)));
            const generateCode = (id: number) => {
              const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
              let code = "";
              for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
              setPartnerCodes({ ...partnerCodes, [id]: code });
              setShowPartnerCodes(true);
              showNotice(`Generated code ${code} — press “Save code”, then share it privately with the partner.`);
            };
            return (
              <section>
                {queueTools(["PENDING", "APPROVED", "REJECTED"], () => exportPartners(rows), "partners", rows.length, data.partnerRequests.length)}
                <div className="grid gap-3">
                  {rows.length === 0 ? (
                    <p className="result-pop border-breathe rounded-[1.5rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-5 py-8 text-center text-sm text-[var(--dim)]">
                      {data.partnerRequests.length === 0 ? "No partner requests yet. Agencies apply from the Become a Partner page." : "No partner requests match this search/filter."}
                    </p>
                  ) : rows.map((p, i) => {
                    const age = ageLabel(p.createdAt);
                    return (
                      <article key={p.id} className="stagger-item rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] transition duration-300 hover:border-[var(--gold)]/60 hover:shadow-[var(--shadow-lift)] sm:p-6"
                        style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">
                              <span>{p.reference} · {prettyDate(p.createdAt)}</span>
                              {p.status === "PENDING" ? <span className={`${adminChip} ${age.tone}`}>{age.text}</span> : null}
                              {p.status === "APPROVED" ? (
                                <span className={`${adminChip} ${p.hasAccessCode ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                                  {p.hasAccessCode ? "Access code set" : "No access code"}
                                </span>
                              ) : null}
                            </p>
                            <h4 className="font-display mt-1.5 text-xl font-bold leading-snug">{p.businessName}</h4>
                            <p className="mt-1 break-words text-sm text-[var(--dim)]">
                              {p.businessType.replaceAll("_", " ")} · {p.city} · {p.contactName} · {p.phone}{p.email ? ` · ${p.email}` : ""}
                            </p>
                            {p.message ? <p className="mt-2.5 rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-sm leading-relaxed">“{p.message}”</p> : null}
                            {p.status === "APPROVED" && !p.hasAccessCode ? (
                              <p className="notice-pop mt-2.5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-800">
                                Approved, but no access code yet — generate or set one below so this partner can open the B2B desk.
                              </p>
                            ) : null}
                          </div>
                          <StatusPill status={p.status} />
                        </div>
                        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[var(--border)] pt-4 [&>button]:min-h-11 [&>button]:flex-1 sm:[&>button]:flex-none [&>label]:min-w-36 [&>label]:flex-1 sm:[&>label]:flex-none">
                          <Field label={`Partner status for ${p.businessName}`}>
                            <select aria-label={`Partner status for ${p.businessName}`} className={inputCls} value={p.status}
                              onChange={(e) => partnerStatus.mutate({ id: p.id, status: e.target.value })}>
                              {["PENDING", "APPROVED", "REJECTED"].map((s) => <option key={s}>{s}</option>)}
                            </select>
                          </Field>
                          {p.status === "PENDING" ? (
                            <>
                              <button type="button" className={goldBtn} aria-label={`Approve ${p.businessName}`}
                                onClick={() => partnerStatus.mutate({ id: p.id, status: "APPROVED" })}>Approve partner</button>
                              <button type="button" className={adminSmallBtn} aria-label={`Reject ${p.businessName}`}
                                onClick={() => partnerStatus.mutate({ id: p.id, status: "REJECTED" })}>Reject</button>
                            </>
                          ) : null}
                          <div className="w-full flex-1 sm:w-auto sm:min-w-64">
                            <Field label={p.hasAccessCode ? `Reset access code for ${p.businessName}` : `Set access code for ${p.businessName}`}>
                              <span className="flex flex-wrap gap-2">
                                <span className="relative min-w-0 flex-1 basis-full sm:min-w-44 sm:basis-auto">
                                  <input {...FIELDS.setPartnerAccessCode.code} aria-label={`Access code for ${p.businessName}`}
                                    className={`${inputCls} pr-16`} type={showPartnerCodes ? "text" : "password"}
                                    placeholder={p.hasAccessCode ? "New code (6+ chars)" : "Code (6+ chars)"}
                                    value={partnerCodes[p.id] ?? ""}
                                    onChange={(e) => setPartnerCodes({ ...partnerCodes, [p.id]: e.target.value })} />
                                  <button type="button" aria-label={showPartnerCodes ? "Hide access codes" : "Show access codes"}
                                    className="absolute right-2 top-1/2 min-h-9 -translate-y-1/2 rounded-full px-2.5 text-xs font-bold text-[var(--gold-dark)] hover:bg-[var(--surface-warm)]"
                                    onClick={() => setShowPartnerCodes(!showPartnerCodes)}>{showPartnerCodes ? "Hide" : "Show"}</button>
                                </span>
                                <button type="button" className={`${adminSmallBtn} min-h-11 flex-1 sm:min-h-10 sm:flex-none`} aria-label={`Generate access code for ${p.businessName}`}
                                  onClick={() => generateCode(p.id)}>Generate</button>
                                <button type="button" className={`${violetBtn} flex-1 px-4 sm:flex-none sm:px-6`} aria-label={`Save access code for ${p.businessName}`}
                                  onClick={() => {
                                    const code = partnerCodes[p.id] ?? "";
                                    if (code.length < 6) { showNotice("Access code must be at least 6 characters.", "error"); return; }
                                    setPartnerCode.mutate({ id: p.id, code });
                                  }}>Save code</button>
                              </span>
                            </Field>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                          {contactActions(p.businessName, p.phone, p.email, p.reference,
                            `Assalam o Alaikum ${p.contactName}, this is Qafla-e-Samar regarding partner request ${p.reference}.`)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })() : null}

          {!editing && tab === "messages" ? (() => {
            const rows = sortQueue(data.messages.filter((x) =>
              matchesQueue(x.status, `${x.reference} ${x.name} ${x.phone} ${x.subject} ${x.message}`, x.createdAt)));
            return (
              <section>
                {queueTools(["NEW", "READ", "REPLIED"], () => exportMessages(rows), "messages", rows.length, data.messages.length)}
                <div className="grid gap-3">
                  {rows.length === 0 ? (
                    <p className="result-pop border-breathe rounded-[1.5rem] border border-dashed border-[var(--gold)]/60 bg-[var(--surface-warm)] px-5 py-8 text-center text-sm text-[var(--dim)]">
                      {data.messages.length === 0 ? "No contact messages yet." : "No messages match this search/filter."}
                    </p>
                  ) : rows.map((m, i) => {
                    const age = ageLabel(m.createdAt);
                    return (
                      <article key={m.id} className="stagger-item rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] transition duration-300 hover:border-[var(--gold)]/60 hover:shadow-[var(--shadow-lift)] sm:p-6"
                        style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--gold-dark)]">
                              <span>{m.reference} · {m.subject} · {prettyDate(m.createdAt)}</span>
                              {m.status === "NEW" ? <span className={`${adminChip} ${age.tone}`}>{age.text}</span> : null}
                            </p>
                            <h4 className="font-display mt-1.5 break-words text-lg font-bold">{m.name} · {m.phone}{m.email ? ` · ${m.email}` : ""}</h4>
                            <p className="mt-2 rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-sm leading-relaxed">“{m.message}”</p>
                          </div>
                          <StatusPill status={m.status} />
                        </div>
                        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[var(--border)] pt-4 [&>button]:min-h-11 [&>button]:flex-1 sm:[&>button]:flex-none [&>label]:min-w-36 [&>label]:flex-1 sm:[&>label]:flex-none">
                          <Field label={`Message status for ${m.reference}`}>
                            <select aria-label={`Message status for ${m.reference}`} className={inputCls} value={m.status}
                              onChange={(e) => messageStatus.mutate({ id: m.id, status: e.target.value })}>
                              {["NEW", "READ", "REPLIED"].map((s) => <option key={s}>{s}</option>)}
                            </select>
                          </Field>
                          {m.status === "NEW" ? (
                            <button type="button" className={adminSmallBtn} aria-label={`Mark message ${m.reference} as read`}
                              onClick={() => messageStatus.mutate({ id: m.id, status: "READ" })}>Mark read</button>
                          ) : null}
                          {m.status !== "REPLIED" ? (
                            <button type="button" className={violetBtn} aria-label={`Mark message ${m.reference} as replied`}
                              onClick={() => messageStatus.mutate({ id: m.id, status: "REPLIED" })}>Mark replied</button>
                          ) : null}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                          {contactActions(m.name, m.phone, m.email, m.reference,
                            `Assalam o Alaikum ${m.name}, this is Qafla-e-Samar replying to your message ${m.reference}.`)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })() : null}

          {!editing && tab === "settings" ? (
            <section className="grid items-start gap-4 xl:grid-cols-2">
              <form className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6"
                onSubmit={(e) => { e.preventDefault();
                  if (changePin.next.length < 6) { showNotice("New PIN must be at least 6 characters.", "error"); return; }
                  if (changePin.next !== changePin.confirm) { showNotice("New PINs do not match.", "error"); return; }
                  if (changePin.next === changePin.current) { showNotice("New PIN must be different from the current PIN.", "error"); return; }
                  changePinMutation.mutate(); }}>
                <h3 className="font-display text-xl font-bold">Change admin PIN</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                  The current PIN is required — nobody can reset it from a shared link.
                  After changing, tell authorised staff privately.
                </p>
                <div className="mt-5 grid gap-4">
                  <PinField label="Current admin PIN" value={changePin.current}
                    onChange={(v) => setChangePin({ ...changePin, current: v })} autoComplete="current-password"
                    show={showChangePin} onToggle={() => setShowChangePin(!showChangePin)}
                    fieldProps={{ ...FIELDS.setAdminPin.currentPin }} />
                  <PinField label="New admin PIN" value={changePin.next}
                    onChange={(v) => setChangePin({ ...changePin, next: v })} autoComplete="new-password"
                    show={showChangePin} onToggle={() => setShowChangePin(!showChangePin)}
                    fieldProps={{ ...FIELDS.setAdminPin.newPin }} />
                  <PinStrength value={changePin.next} />
                  <PinField label="Confirm new PIN" value={changePin.confirm}
                    onChange={(v) => setChangePin({ ...changePin, confirm: v })} autoComplete="new-password"
                    show={showChangePin} onToggle={() => setShowChangePin(!showChangePin)} />
                </div>
                <button type="submit" className={`${violetBtn} mt-5 w-full sm:w-auto`} disabled={changePinMutation.isPending}>
                  {changePinMutation.isPending ? <><Spinner /> Changing…</> : "Change PIN"}
                </button>
              </form>

              <div className="grid gap-4">
                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                  <h3 className="font-display text-xl font-bold">Security status</h3>
                  <ul className="mt-4 grid gap-3 text-sm">
                    {[
                      ["Admin PIN set", true, "Required for every admin action on the server."],
                      ["Brute-force lockout", true, "5 wrong PIN/code tries lock that gate for 15 minutes."],
                      ["Session auto-lock", true, "Panel locks after 30 minutes without activity."],
                      ["Partner access codes", approvedNoCode.length === 0,
                        approvedPartners.length === 0 ? "No approved partners yet."
                        : approvedNoCode.length ? `${approvedNoCode.length} approved partner(s) still need a code.`
                        : `All ${approvedPartners.length} approved partner(s) have a code.`],
                      ["B2B prices protected", true, "Partner rates are stripped from every public response."],
                    ].map(([label, ok, detail]) => (
                      <li key={label as string} className="flex items-start gap-3 rounded-2xl bg-[var(--surface-warm)] px-4 py-3">
                        <span aria-hidden="true" className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-black ${ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{ok ? "✓" : "!"}</span>
                        <span>
                          <span className="block font-bold">{label as string}</span>
                          <span className="block text-xs font-medium leading-relaxed text-[var(--dim)]">{detail as string}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    <button type="button" className={`${adminSmallBtn} min-h-11 sm:min-h-10`} onClick={() => lockAdmin()}>Lock panel now</button>
                    <button type="button" className={`${outlineBtn} px-4 sm:px-6`} onClick={() => lockAdmin("Signed out. Enter the PIN to sign in again.")}>Sign out</button>
                  </div>
                </div>

                <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
                  <h3 className="font-display text-xl font-bold">Export data (CSV)</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                    Full exports for accounts, follow-up sheets and month-end review.
                    Files open directly in Excel / Google Sheets.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    <button type="button" className={adminSmallBtn} onClick={() => exportBookings(data.bookings)}>Bookings ({data.bookings.length})</button>
                    <button type="button" className={adminSmallBtn} onClick={() => exportPartners(data.partnerRequests)}>Partners ({data.partnerRequests.length})</button>
                    <button type="button" className={adminSmallBtn} onClick={() => exportMessages(data.messages)}>Messages ({data.messages.length})</button>
                    <button type="button" className={adminSmallBtn}
                      onClick={() => downloadCsv("qafla-packages.csv", data.packages.map((p) => ({ ...p })))}>
                      Packages ({data.packages.length})
                    </button>
                    <button type="button" className={adminSmallBtn}
                      onClick={() => downloadCsv("qafla-hotels.csv", data.hotels.map((h) => ({ ...h })))}>
                      Hotels ({data.hotels.length})
                    </button>
                    <button type="button" className={adminSmallBtn}
                      onClick={() => downloadCsv("qafla-tickets.csv", data.tickets.map((t) => ({ ...t })))}>
                      Tickets ({data.tickets.length})
                    </button>
                  </div>
                  <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-800">
                    Exports contain customer phone numbers and B2B rates — store them privately, never in public groups.
                  </p>
                </div>

                <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--violet)] p-5 text-white shadow-[var(--shadow-card)] sm:p-6">
                  <h3 className="font-display text-xl font-bold">Portal reference</h3>
                  <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-white/85">
                    <li><strong className="text-[var(--gold-light)]">Office:</strong> {OFFICE}</li>
                    <li><strong className="text-[var(--gold-light)]">Team:</strong> {TEAM.map((t) => t.phone).join(" · ")}</li>
                    <li><strong className="text-[var(--gold-light)]">Email:</strong> {EMAIL} · {EMAIL2}</li>
                    <li><strong className="text-[var(--gold-light)]">Office phones:</strong> {OFFICE_PHONES.join(" · ")}</li>
                  </ul>
                </div>
              </div>
            </section>
          ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}


/* ---------------- Shell ---------------- */

const NAV: Array<[View, string]> = [
  ["home", "Home"],
  ["umrah", "Umrah"],
  ["hajj", "Hajj"],
  ["hotels", "Hotels"],
  ["tickets", "Tickets"],
  ["about", "About Us"],
  ["contact", "Contact Us"],
];

export function App() {
  const [view, setView] = useState<View>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [booking, setBooking] = useState<BookingTarget | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, y / max) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [view]);
  const portal = useQuery({ queryKey: ["portal"], queryFn: () => api.getPortal({}) });
  const go = (v: View) => {
    setView(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };
  useEffect(() => {
    const titles: Record<View, string> = {
      home: "Qafla-e-Samar (PVT) Ltd — Hajj, Umrah, Hotels & Flights",
      umrah: "Umrah Packages — Qafla-e-Samar (PVT) Ltd",
      hajj: "Hajj — Qafla-e-Samar (PVT) Ltd",
      hotels: "Makkah & Madinah Hotels — Qafla-e-Samar (PVT) Ltd",
      tickets: "Group Flight Tickets — Qafla-e-Samar (PVT) Ltd",
      about: "About Us — Qafla-e-Samar (PVT) Ltd",
      contact: "Contact Us — Qafla-e-Samar (PVT) Ltd",
      partner: "Partner (B2B) Desk — Qafla-e-Samar (PVT) Ltd",
      lookup: "Track your request — Qafla-e-Samar (PVT) Ltd",
      admin: "Admin — Qafla-e-Samar (PVT) Ltd",
    };
    document.title = titles[view];
  }, [view]);

  return (
    <div className={`min-h-screen bg-white text-[var(--text)] lg:pb-0 ${view === "admin" ? "pb-0" : "pb-[4.75rem]"}`}>
      <a href="#portal-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--gold)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[var(--violet)]">
        Skip to content
      </a>
      <SafeAreaTopScrim backgroundColor="var(--violet)" />
      <header className={`header-shell sticky top-0 z-40 border-b border-[var(--border)]/70 backdrop-blur-xl ${scrolled ? "shadow-[0_14px_40px_rgba(43,27,56,0.16)]" : "shadow-[0_10px_36px_rgba(43,27,56,0.09)]"}`} style={{ backgroundColor: "rgba(255,255,255,0.92)" }}>
        <div aria-hidden="true" className="scroll-progress absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r from-[var(--gold-dark)] via-[var(--gold)] to-[var(--gold-light)]" style={{ transform: `scaleX(${scrollProgress})` }} />
        <div className={`topbar-collapse bg-[var(--violet)] text-white ${scrolled ? "collapsed" : ""}`}>
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <span className="hidden items-center gap-2 sm:inline-flex"><span aria-hidden="true" className="inline-block h-[6px] w-[6px] rotate-45 bg-[var(--gold)]" />Thoughtful travel planning, wherever you are going.</span>
            <span className="flex flex-wrap items-center gap-x-3">
              <a href="tel:+923390971125" className="font-semibold hover:text-[var(--gold)]">+92 339 0971125</a>
              <span aria-hidden="true" className="hidden text-white/40 sm:inline">|</span>
              <a href={`mailto:${EMAIL}`} className="hover:text-[var(--gold)]">{EMAIL}</a>
            </span>
          </div>
        </div>
        <div className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 lg:px-8 ${scrolled ? "py-2" : "py-3.5"}`}>
          <button type="button" onClick={() => go("home")} aria-label="Qafla-e-Samar (PVT) Ltd home"
            className="group flex min-w-0 items-center gap-2.5 text-left">
            <span className={`flex shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-[var(--gold)]/60 transition-all duration-300 group-hover:rotate-6 group-hover:ring-[var(--gold)] ${scrolled ? "h-10 w-10" : "h-12 w-12"}`}><img src={logo} alt="" className={`rounded-full object-cover transition-all duration-300 ${scrolled ? "h-8 w-8" : "h-10 w-10"}`} /></span>
            <span className="min-w-0">
              <span className="font-brand block whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.05em] min-[400px]:text-[15px] sm:text-base sm:tracking-[0.08em]">
                Qafla-e-Samar&nbsp;(PVT)&nbsp;Ltd
              </span>
              <span className="block whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--gold-dark)]">
                Hajj &amp; Umrah
              </span>
            </span>
          </button>
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
            {NAV.map(([v, label]) => (
              <button key={v} type="button" onClick={() => go(v)} aria-current={view === v ? "page" : undefined}
                className={`group relative px-0.5 py-2 text-sm font-semibold transition duration-300 hover:-translate-y-px ${view === v ? "text-[var(--text)]" : "text-[var(--dim)] hover:text-[var(--text)]"}`}>
                {label}
                <span aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2.5px] origin-left rounded-full bg-[var(--gold)] transition-transform duration-300 ${view === v ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go("lookup")}
              className="hidden min-h-11 items-center rounded-full border border-[var(--border)] px-5 py-2 text-sm font-bold text-[var(--dim)] transition duration-300 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:text-[var(--text)] hover:shadow-[0_10px_24px_rgba(43,27,56,0.12)] active:scale-[0.98] md:inline-flex">
              Track request
            </button>
            <button type="button" onClick={() => go("partner")}
              className="btn-shine hidden min-h-11 items-center rounded-full bg-[var(--gold)] px-5 py-2 text-sm font-bold text-[var(--violet)] shadow-[0_8px_20px_rgba(212,175,55,0.35)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#e2c45f] hover:shadow-[0_14px_30px_rgba(212,175,55,0.45)] active:scale-[0.98] sm:inline-flex">
              Become a partner
            </button>
            <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-muted)] text-lg transition duration-300 hover:bg-[var(--violet)] hover:text-white active:scale-95 lg:hidden">
              <span aria-hidden="true" className={`inline-block transition-transform duration-300 ${menuOpen ? "rotate-90" : ""}`}>{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav className="menu-panel border-t border-[var(--border)] bg-white/95 px-4 py-4 lg:hidden" aria-label="Mobile navigation">
            <div className="grid gap-1">
              {[...NAV, ["partner", "Become a partner"] as [View, string], ["lookup", "Track request"] as [View, string], ["admin", "Admin"] as [View, string]].map(([v, label], i) => (
                <button key={v} type="button" onClick={() => go(v)}
                  aria-current={view === v ? "page" : undefined}
                  style={{ animationDelay: `${i * 45}ms` }}
                  className={`menu-item flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-left text-[15px] font-semibold transition active:scale-[0.98] ${view === v ? "bg-[var(--violet)] text-[var(--gold)]" : "bg-[var(--surface-muted)] hover:bg-[var(--surface-warm)]"}`}>
                  {label}
                  <span aria-hidden="true" className={`transition-transform duration-300 ${view === v ? "translate-x-1 text-[var(--gold)]" : "text-[var(--gold-dark)]"}`}>›</span>
                </button>
              ))}
            </div>
            <a className={`${goldBtn} mt-3 w-full`} href="tel:+923390971125">Call +92 339 0971125</a>
          </nav>
        ) : null}
      </header>

      <div id="portal-main" key={view} className="view-enter">
      {portal.isPending ? (
        <PortalSkeleton />
      ) : portal.isError ? (
        <main className="result-pop mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <h1 className="font-display text-3xl font-bold">Portal could not load</h1>
          <p className="mt-2 text-sm text-[var(--dim)]">Please check your connection and try again, or WhatsApp the team at {TEAM[0]?.phone}.</p>
          <button type="button" className={`${goldBtn} mt-6`} onClick={() => portal.refetch()}>Retry</button>
        </main>
      ) : view === "home" ? (
        <Home data={portal.data} go={go} onBook={setBooking} />
      ) : view === "umrah" ? (
        <UmrahView data={portal.data} go={go} onBook={setBooking} />
      ) : view === "hajj" ? (
        <HajjView data={portal.data} go={go} onBook={setBooking} />
      ) : view === "hotels" ? (
        <HotelsView data={portal.data} go={go} onBook={setBooking} />
      ) : view === "tickets" ? (
        <TicketsView data={portal.data} go={go} onBook={setBooking} />
      ) : view === "about" ? (
        <AboutView go={go} />
      ) : view === "contact" ? (
        <ContactView go={go} />
      ) : view === "partner" ? (
        <PartnerView onBook={setBooking} />
      ) : view === "lookup" ? (
        <LookupView />
      ) : (
        <AdminView pinSet={portal.data.adminPinSet} />
      )}
      </div>

      <footer className="relative mt-0 overflow-hidden border-t-2 border-[var(--gold)] bg-[var(--violet-deep)] text-white">
        <div className="pattern-lattice drift-lattice pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <span aria-hidden="true" className="float-slow absolute right-[8%] top-10 hidden h-3 w-3 rotate-45 bg-[var(--gold)]/40 lg:block" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8 md:grid-cols-2">
          <Reveal>
            <div className="flex items-center gap-3">
              <img src={logo} alt="Qafla-e-Samar (PVT) Ltd" className="float-soft h-11 w-11 rounded-full object-cover ring-1 ring-[var(--gold)]/50" />
              <span className="font-brand whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.08em] sm:text-sm sm:tracking-[0.12em]">Qafla-e-Samar (PVT) Ltd</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/70">Travel with clarity, care, and confidence.<br /><span className="text-white/85">We believe not only business but strong Relationship.</span></p>
            <img src={iataLogo} alt="IATA accredited agency" className="float-soft mt-4 h-12 w-auto rounded bg-white p-1" />
          </Reveal>
          <Reveal delay={90}>
          <nav aria-label="Footer services">
            <h3 className="border-b border-[var(--gold)]/30 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--gold)]">Services</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {([["tickets", "Flights"], ["hotels", "Hotels"], ["hajj", "Hajj"], ["umrah", "Umrah Packages"], ["partner", "Become a partner"]] as Array<[View, string]>).map(([v, label]) => (
                <li key={v}><button type="button" className="link-slide hover:text-[var(--gold)]" onClick={() => go(v)}>{label}</button></li>
              ))}
            </ul>
          </nav>
          </Reveal>
          <Reveal delay={180}>
          <div>
            <h3 className="border-b border-[var(--gold)]/30 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--gold)]">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {TEAM.map((p) => (
                <li key={p.phone}>
                  <a className="link-slide hover:text-[var(--gold)]" href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a>
                </li>
              ))}
              <li><a className="link-slide hover:text-[var(--gold)]" href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              <li><a className="link-slide hover:text-[var(--gold)]" href={`mailto:${EMAIL2}`}>{EMAIL2}</a></li>
              <li>Office: {OFFICE_PHONES.join(" · ")}</li>
              <li>{OFFICE}</li>
            </ul>
          </div>
          </Reveal>
          <Reveal delay={270}>
          <nav aria-label="Footer company">
            <h3 className="border-b border-[var(--gold)]/30 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--gold)]">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/75">
              {([["about", "About Us"], ["contact", "Contact Us"], ["lookup", "Track request"], ["admin", "Admin sign-in"]] as Array<[View, string]>).map(([v, label]) => (
                <li key={v}><button type="button" className="link-slide hover:text-[var(--gold)]" onClick={() => go(v)}>{label}</button></li>
              ))}
              <li className="flex items-center gap-3 pt-2">
                <a aria-label="Qafla-e-Samar on Facebook" title="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/20 hover:ring-[var(--gold)]"
                  href="https://www.facebook.com/share/1EdLFh5XSX/" target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#1877F2" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
                </a>
                <a aria-label="Qafla-e-Samar on Instagram" title="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/20 hover:ring-[var(--gold)]"
                  href="https://www.instagram.com/qaflaesamar?stkn=OWhlNXdzZmxoMmF0" target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                    <defs><linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75" /><stop offset="0.35" stopColor="#fa7e1e" /><stop offset="0.6" stopColor="#d62976" /><stop offset="0.85" stopColor="#962fbf" /><stop offset="1" stopColor="#4f5bd5" /></linearGradient></defs>
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
                    <circle cx="12" cy="12" r="4.4" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
                    <circle cx="17.4" cy="6.6" r="1.4" fill="url(#ig-grad)" />
                  </svg>
                </a>
                <a aria-label="Qafla-e-Samar on TikTok" title="TikTok"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/20 hover:ring-[var(--gold)]"
                  href="https://www.tiktok.com/@qafla.e.samar" target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                    <path fill="#25F4EE" transform="translate(-0.7 0.5)" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    <path fill="#FE2C55" transform="translate(0.7 -0.5)" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    <path fill="#ffffff" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
              </li>
            </ul>
          </nav>
          </Reveal>
        </div>
        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/60 sm:px-6 lg:px-8">
            <span>© 2026 Qafla-e-Samar (PVT) Ltd. All rights reserved.</span>
            <span className="flex items-center gap-4">
              <span>Developed by <a className="font-semibold text-white/80 hover:text-[var(--gold)]" href="https://www.bitneka.com" target="_blank" rel="noreferrer">Bitneka</a></span>
              <button type="button" className="group font-semibold text-white/80 transition hover:text-[var(--gold)]"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Back to top <span aria-hidden="true" className="scroll-cue inline-block">↑</span>
              </button>
            </span>
          </div>
        </div>
      </footer>

      <a href={waLink("Hello Qafla-e-Samar, I need travel support.")} target="_blank" rel="noreferrer"
        aria-label="Open WhatsApp chat with Qafla-e-Samar" title="WhatsApp"
        className={`wa-float wa-ring group bottom-safe-offset-24 fixed right-4 z-50 h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_14px_32px_rgba(0,0,0,0.3)] ring-4 ring-white/70 transition duration-300 hover:scale-110 active:scale-95 lg:bottom-6 ${view === "admin" ? "hidden" : "flex"}`}>
        <span aria-hidden="true" className="wa-label absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[var(--violet)] px-4 py-2 text-xs font-bold text-white shadow-[var(--shadow-lift)] lg:block">Chat on WhatsApp</span>
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
        </svg>
      </a>

      <nav aria-label="Quick navigation"
        className={`pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-white/95 shadow-[0_-10px_30px_rgba(43,27,56,0.12)] backdrop-blur-xl lg:hidden ${view === "admin" ? "hidden" : ""}`}>
        <div className="grid grid-cols-5">
          {([
            ["home", "Home", "⌂"],
            ["umrah", "Umrah", "✦"],
            ["tickets", "Tickets", "✈"],
            ["hotels", "Hotels", "▦"],
            ["contact", "Contact", "☎"],
          ] as Array<[View, string, string]>).map(([v, label, icon]) => (
            <button key={v} type="button" onClick={() => go(v)} aria-current={view === v ? "page" : undefined}
              aria-label={label}
              className={`relative flex min-h-[3.75rem] flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition duration-300 active:scale-95 ${view === v ? "text-[var(--violet)]" : "text-[var(--dim)]"}`}>
              {view === v ? <span aria-hidden="true" className="nav-pop absolute inset-x-3 bottom-0 top-1.5 rounded-2xl bg-[var(--surface-warm)] ring-1 ring-[var(--gold)]/50" /> : null}
              {view === v ? <span aria-hidden="true" className="nav-pop absolute top-0 h-[3px] w-10 rounded-full bg-[var(--gold)]" /> : null}
              <span key={view === v ? `on-${v}` : `off-${v}`} aria-hidden="true" className={`relative text-lg leading-none ${view === v ? "nav-pop text-[var(--gold-dark)]" : ""}`}>{icon}</span>
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {booking ? <BookingModal target={booking} onClose={() => setBooking(null)} /> : null}
    </div>
  );
}
