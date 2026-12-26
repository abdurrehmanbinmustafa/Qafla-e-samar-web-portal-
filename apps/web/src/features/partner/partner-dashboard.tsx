"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { accountService } from "@/services/account-service";
import { umrahPackageService } from "@/services/umrah-service";
import { ApiRequestError } from "@/services/auth-service";
import type { AccountBooking } from "@/types/account";
import type { UmrahPackage } from "@/types/umrah";
import { useAuth } from "@/features/auth/auth-context";

type WorkspaceTab = "bookings" | "packages" | "clients";
type ClientSummary = {
  key: string;
  bookingId: string;
  name: string;
  email: string;
  travelerType: string;
  latestRoute: string;
  latestDate: string;
};

const statusClasses: Record<AccountBooking["status"], string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
  COMPLETED: "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#2B1B38]",
};

const formatTravelers = (booking: AccountBooking) =>
  `${booking.passengerCount} traveler${booking.passengerCount === 1 ? "" : "s"}`;

export function PartnerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<AccountBooking[]>([]);
  const [packages, setPackages] = useState<UmrahPackage[]>([]);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("bookings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | boolean>(false);

  useEffect(() => {
    if (authLoading || !user || user.role !== "PARTNER") return;

    Promise.all([
      accountService.getSnapshot(),
      umrahPackageService.list({ role: "PARTNER" }),
    ])
      .then(([snapshot, availablePackages]) => {
        setBookings(snapshot.bookings);
        setPackages(availablePackages);
        setLoading(false);
      })
      .catch((reason) => {
        setError(reason instanceof ApiRequestError && reason.status === 429
          ? "Too many requests were sent in a short time. Please wait a moment and try again."
          : true);
        setLoading(false);
      });
  }, [authLoading, user]);

  if (authLoading) return <StatusMessage variant="loading" title="Loading partner workspace" description="Preparing your bookings and available packages." />;
  if (!user) return <main className="min-h-[60vh] bg-white px-4 py-12"><div className="mx-auto max-w-7xl"><StatusMessage variant="empty" title="Sign in to manage your partner workspace" description="Your bookings, clients, and B2B package options are available after partner sign-in." action={<Button as="a" href="/partner/login">Partner sign in</Button>} /></div></main>;
  if (user.role !== "PARTNER") return <main className="min-h-[60vh] bg-white px-4 py-12"><div className="mx-auto max-w-7xl"><StatusMessage variant="empty" title="Partner access is pending" description="Your partner workspace becomes available after your application is approved." action={<Button as="a" href="/account">Open account</Button>} /></div></main>;
  if (loading) return <StatusMessage variant="loading" title="Loading partner workspace" description="Preparing your bookings and available packages." />;
  if (error) return <main className="min-h-[60vh] bg-white px-4 py-12"><div className="mx-auto max-w-7xl"><StatusMessage variant="error" title="Partner workspace unavailable" description={typeof error === "string" ? error : "We could not load the partner booking preview."} action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} /></div></main>;

  const totalTravelers = bookings.reduce((total, booking) => total + booking.passengerCount, 0);
  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING").length;
  const clientRows: ClientSummary[] = bookings.flatMap((booking) => {
    const travelers = booking.travelers?.length
      ? booking.travelers.map((traveler) => ({ name: traveler.name, travelerType: traveler.type }))
      : [{ name: booking.contactName || "Booking contact", travelerType: "Booking contact" }];
    return travelers.map((traveler, index) => ({
      key: `${booking.id}:${booking.travelers?.[index]?.id ?? index}`,
      bookingId: booking.id,
      name: traveler.name,
      email: booking.travelers?.length ? "" : booking.contactEmail,
      travelerType: traveler.travelerType,
      latestRoute: booking.route,
      latestDate: booking.travelDate,
    }));
  });
  const tabs: { id: WorkspaceTab; label: string; count?: number }[] = [
    { id: "bookings", label: "Bookings", count: bookings.length },
    { id: "packages", label: "Book a package", count: packages.length },
    { id: "clients", label: "Client Management", count: clientRows.length },
  ];

  return (
    <main className="min-h-screen bg-white text-[#2B1B38]">
      <section className="relative overflow-hidden bg-[#2B1B38] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(212,175,55,0.2),transparent_34%)]" />
        <div className="relative w-full px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-10 2xl:px-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-[#D4AF37] bg-[#F3D46D] text-2xl font-bold text-[#2B1B38] shadow-[0_0_28px_rgba(212,175,55,0.22)]">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E6C85C]">Partner workspace</p>
                <h1 className="mt-1 max-w-none break-words font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">Welcome back, {user.name}.</h1>
                <p className="mt-2 text-sm text-white/70 sm:text-base">Manage client journeys and partner bookings from one place.</p>
              </div>
            </div>
            <Button as="a" href="/umrah" className="shrink-0">Browse B2B packages</Button>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C85C]">Total bookings</p>
              <p className="mt-2 text-3xl font-semibold text-white">{bookings.length}</p>
              <p className="mt-1 text-sm text-white/65">All-time requests</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C85C]">Booked travelers</p>
              <p className="mt-2 text-3xl font-semibold text-white">{totalTravelers}</p>
              <p className="mt-1 text-sm text-white/65">Across all booking requests</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C85C]">Awaiting review</p>
              <p className="mt-2 text-3xl font-semibold text-white">{pendingBookings}</p>
              <p className="mt-1 text-sm text-white/65">Pending booking requests</p>
            </div>
            <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C85C]">Commission</p>
              <p className="mt-2 text-2xl font-semibold text-white">Not configured</p>
              <p className="mt-1 text-sm text-white/65">Ask your partner manager</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid w-full gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1.75fr)_minmax(320px,0.8fr)] lg:gap-6 lg:px-10 2xl:px-16">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E8E1EA] bg-white shadow-[0_16px_42px_rgba(43,27,56,0.06)]" aria-label="Partner workspace activity">
          <div className="border-b border-[#EEE8F0] px-4 pt-4 sm:px-6 sm:pt-5">
            <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Partner workspace sections">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`partner-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${activeTab === tab.id ? "border-[#D4AF37] text-[#2B1B38]" : "border-transparent text-[#766B7E] hover:text-[#2B1B38]"}`}
                >
                  {tab.label}
                  {tab.count !== undefined ? <span className={`rounded-full px-2 py-0.5 text-xs ${activeTab === tab.id ? "bg-[#D4AF37]/15 text-[#2B1B38]" : "bg-[#F4F0F5] text-[#766B7E]"}`}>{tab.count}</span> : null}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-6" id={`partner-panel-${activeTab}`} role="tabpanel">
            {activeTab === "bookings" ? (
              <div>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6B15]">Booking activity</p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-[#2B1B38]">Recent bookings</h2>
                  </div>
                  <p className="text-sm text-[#766B7E]">{totalTravelers} travelers in total</p>
                </div>
                {bookings.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                      <thead><tr className="border-b border-[#EEE8F0] text-xs uppercase tracking-[0.12em] text-[#766B7E]"><th className="px-3 py-3 font-semibold">Booking</th><th className="px-3 py-3 font-semibold">Travel date</th><th className="px-3 py-3 font-semibold">Travelers</th><th className="px-3 py-3 font-semibold">Fare</th><th className="px-3 py-3 font-semibold">Status</th></tr></thead>
                      <tbody>{bookings.map((booking) => (
                        <tr key={booking.id} className="border-b border-[#F1EDF2] last:border-0 hover:bg-[#FBF9FC]">
                          <td className="px-3 py-4"><Link href={`/account/bookings/${booking.id}`} className="font-semibold text-[#2B1B38] underline decoration-[#D4AF37]/60 underline-offset-4">{booking.route}</Link><p className="mt-1 text-xs text-[#8A8090]">{booking.id.slice(0, 8).toUpperCase()} · {booking.type}</p></td>
                          <td className="px-3 py-4 text-[#5B4D68]">{booking.travelDate}</td>
                          <td className="px-3 py-4 text-[#5B4D68]">{formatTravelers(booking)}</td>
                          <td className="px-3 py-4 font-semibold text-[#2B1B38]">{booking.fare}</td>
                          <td className="px-3 py-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses[booking.status]}`}>{booking.status.replace("_", " ")}</span></td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#D9D0DE] bg-[#FBF9FC] px-5 py-10 text-center">
                    <p className="font-serif text-xl font-semibold text-[#2B1B38]">Your booking list is ready</p>
                    <p className="mt-2 text-sm text-[#766B7E]">When you submit a package or ticket booking, it will appear here.</p>
                    <Button as="a" href="/umrah" className="mt-5">Explore packages</Button>
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === "packages" ? (
              <div>
                <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6B15]">Partner catalog</p><h2 className="mt-1 font-serif text-2xl font-semibold text-[#2B1B38]">Book for your clients</h2></div>
                {packages.length ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {packages.map((pkg) => (
                      <article key={pkg.slug} className="overflow-hidden rounded-xl border border-[#E8E1EA] bg-white">
                        <div className="h-32 bg-[#2B1B38] bg-cover bg-center" style={pkg.image ? { backgroundImage: `linear-gradient(0deg, rgba(43,27,56,.3), rgba(43,27,56,.04)), url("${pkg.image}")` } : undefined} role="img" aria-label={`${pkg.name} travel package`} />
                        <div className="grid gap-3 p-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6B15]">{pkg.category} · {pkg.destination}</p><h3 className="mt-1 font-serif text-xl font-semibold text-[#2B1B38]">{pkg.name}</h3><p className="mt-1 text-sm text-[#766B7E]">{pkg.duration} days · From {pkg.currency} {pkg.price.toLocaleString()} per adult</p></div><Button as="a" href={`/umrah/${pkg.slug}#request`} className="w-full">Book for travelers</Button></div>
                      </article>
                    ))}
                  </div>
                ) : <StatusMessage variant="empty" title="No packages available right now" description="Active B2B packages will appear here when they are published." />}
              </div>
            ) : null}

            {activeTab === "clients" ? (
              <div>
                <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6B15]">Booking-linked records</p><h2 className="mt-1 font-serif text-2xl font-semibold text-[#2B1B38]">Client management</h2></div>
                {clientRows.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <thead><tr className="border-b border-[#EEE8F0] text-xs uppercase tracking-[0.12em] text-[#766B7E]"><th className="px-3 py-3 font-semibold">Client / traveler</th><th className="px-3 py-3 font-semibold">Type</th><th className="px-3 py-3 font-semibold">Journey</th><th className="px-3 py-3 font-semibold">Booking</th></tr></thead>
                      <tbody>{clientRows.map((client) => <tr key={client.key} className="border-b border-[#F1EDF2] last:border-0"><td className="px-3 py-4"><p className="font-semibold text-[#2B1B38]">{client.name}</p>{client.email ? <p className="mt-1 text-xs text-[#766B7E]">{client.email}</p> : null}</td><td className="px-3 py-4 text-[#5B4D68]">{client.travelerType}</td><td className="px-3 py-4"><p className="font-medium text-[#2B1B38]">{client.latestRoute}</p><p className="mt-1 text-xs text-[#766B7E]">{client.latestDate}</p></td><td className="px-3 py-4"><Link href={`/account/bookings/${client.bookingId}`} className="font-semibold text-[#2B1B38] underline decoration-[#D4AF37]/60 underline-offset-4">View details</Link></td></tr>)}</tbody>
                    </table>
                  </div>
                ) : <StatusMessage variant="empty" title="No client travelers yet" description="Travelers from your package and ticket bookings will be organized here." />}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="grid content-start gap-4">
          <section className="rounded-2xl bg-[#2B1B38] p-5 text-white shadow-[0_18px_40px_rgba(43,27,56,0.12)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6C85C]">Partner desk</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-white">Your next journey starts here.</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">Explore partner-priced packages and organize trips for the people who travel with you.</p>
            <Button as="a" href="/umrah" className="mt-5 w-full">Browse packages</Button>
          </section>
          <section className="rounded-2xl border border-[#E8E1EA] bg-[#FBF9FC] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6B15]">Quick links</p>
            <div className="mt-3 grid gap-2">
              <Link href="/umrah" className="flex items-center justify-between rounded-lg border border-[#EEE8F0] bg-white px-4 py-3 text-sm font-semibold text-[#2B1B38] transition hover:border-[#D4AF37]/60">Umrah packages <span aria-hidden="true">↗</span></Link>
              <Link href="/partner/tickets" className="flex items-center justify-between rounded-lg border border-[#EEE8F0] bg-white px-4 py-3 text-sm font-semibold text-[#2B1B38] transition hover:border-[#D4AF37]/60">Partner flight fares <span aria-hidden="true">↗</span></Link>
              <Link href="/contact" className="flex items-center justify-between rounded-lg border border-[#EEE8F0] bg-white px-4 py-3 text-sm font-semibold text-[#2B1B38] transition hover:border-[#D4AF37]/60">Contact partner support <span aria-hidden="true">↗</span></Link>
            </div>
          </section>
          <p className="px-1 text-xs leading-5 text-[#766B7E]">Commission terms are managed by the Qafla-e-Samar (PVT) Ltd partner team and aren?셳 available in this workspace yet.</p>
        </aside>
      </div>
    </main>
  );
}
