"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { partnerService } from "@/services/partner-service";
import { adminDashboardService, type AdminBooking } from "@/services/admin-dashboard-service";
import { adminUsersService, type AdminDirectoryUser } from "@/services/admin-users-service";
import { adminHotelService } from "@/services/admin-hotel-service";
import type { HotelRecord } from "@/services/hotel-service";

export function AdminDashboard() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [partners, setPartners] = useState<Awaited<ReturnType<typeof partnerService.listRequests>>>([]);
  const [users, setUsers] = useState<AdminDirectoryUser[]>([]);
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const loadBookings = () => adminDashboardService.bookings()
      .then(({ data }) => { if (active) setBookings(data); })
      .catch(() => { if (active) setError(true); });

    Promise.all([adminDashboardService.bookings(), partnerService.listRequests(), adminUsersService.list(), adminHotelService.list()]).then(([bookingResult, partnerResult, userResult, hotelResult]) => {
      if (!active) return;
      setBookings(bookingResult.data);
      setPartners(partnerResult);
      setUsers(userResult.users);
      setHotels(hotelResult.data);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    const refreshTimer = window.setInterval(() => void loadBookings(), 15000);
    return () => { active = false; window.clearInterval(refreshTimer); };
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading dashboard" description="Preparing your live operational overview." />;
  if (error) return <StatusMessage variant="error" title="Dashboard unavailable" description="The live admin data could not be loaded." action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} />;

  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING").length;
  const pendingPartners = partners.filter((request) => request.status === "PENDING_REVIEW").length;
  const activeHotels = hotels.filter((hotel) => hotel.status === "ACTIVE").length;
  const approvedPartners = users.filter((user) => user.role === "PARTNER").length;
  const dataSources = ["Bookings", "Partner requests", "Users & access", "Hotel catalog"];

  return (
    <section className="min-w-0 space-y-6" aria-labelledby="operations-overview-title">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#92751E]">Operations overview</p>
          <h2 id="operations-overview-title" className="mt-1 font-serif text-3xl font-semibold text-[#2B1B38]">Good morning, Qafla team.</h2>
          <p className="mt-2 text-sm text-[#716A78]">A live snapshot of the work that needs your attention.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
          <span className="relative flex h-2 w-2" aria-hidden="true"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span>
          Backend connected
        </span>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/bookings" className="group relative overflow-hidden rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] transition hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:shadow-[0_14px_34px_rgba(43,27,56,0.1)]">
          <span className="absolute inset-x-0 top-0 h-0.5 bg-[#D4AF37]" />
          <div className="flex items-start justify-between gap-3"><span className="text-sm font-semibold text-[#5B4D68]">Pending bookings</span><span className={`rounded-full px-2 py-1 text-[0.65rem] font-bold ${pendingBookings ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{pendingBookings ? "Review" : "Clear"}</span></div>
          <p className="mt-5 font-serif text-4xl font-semibold leading-none text-[#2B1B38]">{pendingBookings}</p>
          <div className="mt-4 flex items-center justify-between border-t border-[#F0ECF1] pt-3 text-xs text-[#716A78]"><span>{bookings.length} total bookings</span><span className="text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></div>
        </Link>

        <Link href="/admin/partner-requests" className="group relative overflow-hidden rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] transition hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:shadow-[0_14px_34px_rgba(43,27,56,0.1)]">
          <span className="absolute inset-x-0 top-0 h-0.5 bg-[#D4AF37]" />
          <div className="flex items-start justify-between gap-3"><span className="text-sm font-semibold text-[#5B4D68]">Pending partners</span><span className={`rounded-full px-2 py-1 text-[0.65rem] font-bold ${pendingPartners ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{pendingPartners ? "Review" : "Clear"}</span></div>
          <p className="mt-5 font-serif text-4xl font-semibold leading-none text-[#2B1B38]">{pendingPartners}</p>
          <div className="mt-4 flex items-center justify-between border-t border-[#F0ECF1] pt-3 text-xs text-[#716A78]"><span>{partners.length} total requests</span><span className="text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></div>
        </Link>

        <Link href="/admin/customers" className="group relative overflow-hidden rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] transition hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:shadow-[0_14px_34px_rgba(43,27,56,0.1)]">
          <span className="absolute inset-x-0 top-0 h-0.5 bg-[#D4AF37]" />
          <div className="flex items-start justify-between gap-3"><span className="text-sm font-semibold text-[#5B4D68]">Registered users</span><span className="rounded-full bg-[#F5F1F6] px-2 py-1 text-[0.65rem] font-bold text-[#5B4D68]">Directory</span></div>
          <p className="mt-5 font-serif text-4xl font-semibold leading-none text-[#2B1B38]">{users.length}</p>
          <div className="mt-4 flex items-center justify-between border-t border-[#F0ECF1] pt-3 text-xs text-[#716A78]"><span>{approvedPartners} partner accounts</span><span className="text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></div>
        </Link>

        <Link href="/admin/hotels" className="group relative overflow-hidden rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] transition hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:shadow-[0_14px_34px_rgba(43,27,56,0.1)]">
          <span className="absolute inset-x-0 top-0 h-0.5 bg-[#D4AF37]" />
          <div className="flex items-start justify-between gap-3"><span className="text-sm font-semibold text-[#5B4D68]">Active hotels</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-[0.65rem] font-bold text-emerald-800">Live inventory</span></div>
          <p className="mt-5 font-serif text-4xl font-semibold leading-none text-[#2B1B38]">{activeHotels}</p>
          <div className="mt-4 flex items-center justify-between border-t border-[#F0ECF1] pt-3 text-xs text-[#716A78]"><span>{hotels.length} total hotel listings</span><span className="text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></div>
        </Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.8fr)]">
        <section className="rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] sm:p-6" aria-labelledby="action-centre-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#F0ECF1] pb-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#92751E]">Action centre</p><h3 id="action-centre-title" className="mt-1 font-serif text-2xl font-semibold text-[#2B1B38]">Live queues</h3></div>
            <span className="text-xs text-[#716A78]">Select a queue to review</span>
          </div>
          <div className="grid gap-2">
            <Link href="/admin/bookings" className="group flex min-h-[76px] items-center justify-between gap-4 rounded-lg border border-[#EEE9F0] bg-[#FDFCFD] px-4 py-3 transition hover:border-[#D4AF37]/60 hover:bg-[#FBF8F0] sm:px-5">
              <span className="min-w-0"><span className="block font-semibold text-[#2B1B38]">Booking requests</span><span className="mt-1 block text-sm text-[#716A78]">Review Umrah package and flight ticket requests</span></span>
              <span className="flex shrink-0 items-center gap-3"><span className="rounded-full bg-[#2B1B38] px-3 py-1 text-xs font-bold text-white">{pendingBookings} pending</span><span className="text-xl text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></span>
            </Link>
            <Link href="/admin/partner-requests" className="group flex min-h-[76px] items-center justify-between gap-4 rounded-lg border border-[#EEE9F0] bg-[#FDFCFD] px-4 py-3 transition hover:border-[#D4AF37]/60 hover:bg-[#FBF8F0] sm:px-5">
              <span className="min-w-0"><span className="block font-semibold text-[#2B1B38]">Partner requests</span><span className="mt-1 block text-sm text-[#716A78]">Check new applications and business details</span></span>
              <span className="flex shrink-0 items-center gap-3"><span className="rounded-full bg-[#2B1B38] px-3 py-1 text-xs font-bold text-white">{pendingPartners} pending</span><span className="text-xl text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></span>
            </Link>
            <Link href="/admin/hotels" className="group flex min-h-[76px] items-center justify-between gap-4 rounded-lg border border-[#EEE9F0] bg-[#FDFCFD] px-4 py-3 transition hover:border-[#D4AF37]/60 hover:bg-[#FBF8F0] sm:px-5">
              <span className="min-w-0"><span className="block font-semibold text-[#2B1B38]">Hotel catalog</span><span className="mt-1 block text-sm text-[#716A78]">Manage active listings and availability</span></span>
              <span className="flex shrink-0 items-center gap-3"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{activeHotels} active</span><span className="text-xl text-[#92751E] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></span>
            </Link>
          </div>
        </section>

        <aside className="rounded-xl border border-[#E7E2EA] bg-white p-5 shadow-[0_4px_20px_rgba(43,27,56,0.04)] sm:p-6" aria-labelledby="system-state-title">
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#92751E]">System state</p><h3 id="system-state-title" className="mt-1 font-serif text-2xl font-semibold text-[#2B1B38]">Backend environment</h3></div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800"><span className="relative flex h-2 w-2" aria-hidden="true"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span>Online</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#716A78]">Dashboard data sources responded successfully.</p>
          <div className="mt-5 divide-y divide-[#F0ECF1] rounded-lg border border-[#EEE9F0] bg-[#FDFCFD] px-4">
            {dataSources.map((source) => <div key={source} className="flex items-center justify-between gap-3 py-3"><span className="text-sm font-medium text-[#4F4358]">{source}</span><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />Connected</span></div>)}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-[#2B1B38] px-4 py-3 text-sm text-white"><span>Platform status</span><span className="font-semibold text-[#E6C85C]">Operational</span></div>
        </aside>
      </div>
    </section>
  );
}
