"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { StatusMessage } from "@/components/ui/status-message";
import { accountService } from "@/services/account-service";
import { useAuth } from "@/features/auth/auth-context";
import type { AccountSnapshot } from "@/types/account";

const tabs = ["Overview", "My Bookings", "Saved Searches", "Profile Settings"] as const;
type TabKey = (typeof tabs)[number];

const statusStyles: Record<string, string> = {
  PENDING: "border border-amber-200 bg-amber-50 text-amber-700",
  CONFIRMED: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  CANCELLED: "border border-rose-200 bg-rose-50 text-rose-700",
  COMPLETED: "border border-[#D4AF37]/20 bg-[#F5E7B6]/35 text-[#2B1B38]",
};

export function AccountDashboard() {
  const [snapshot, setSnapshot] = useState<AccountSnapshot>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("Overview");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [profileError, setProfileError] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const { user, loading: authLoading, setUser, signOut } = useAuth();

  useEffect(() => {
    if (user?.role === "PARTNER") window.location.replace("/partner/dashboard");
  }, [user]);

  useEffect(() => {
    if (authLoading || !user) return;

    accountService
      .getSnapshot()
      .then((value) => {
        setSnapshot({
          ...value,
          name: user.name,
          email: user.email,
          phone: user.phone ?? "Not provided",
        });
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [authLoading, user]);

  const firstName = snapshot?.name?.split(" ")[0] ?? user?.name?.split(" ")[0] ?? "Traveler";
  const upcomingTrips = useMemo(
    () => (snapshot?.bookings ?? []).filter((booking) => booking.status === "PENDING" || booking.status === "CONFIRMED").slice(0, 3),
    [snapshot],
  );

  if (authLoading) return <StatusMessage variant="loading" title="Loading your account" description="Preparing your bookings and saved travel plans." />;
  if (user?.role === "PARTNER") return <StatusMessage variant="loading" title="Opening partner workspace" description="Redirecting you to the partner workspace." />;
  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-[28px] border border-[#E7D9F9] bg-white p-8 shadow-[0_24px_60px_rgba(43,27,56,0.08)]">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">Profile locked</p>
          <h2 className="mt-3 text-3xl font-semibold text-[#2B1B38]">Sign in to see your dashboard.</h2>
          <p className="mt-3 max-w-xl text-base text-[#4F4460]">
            Your customer details, bookings, and saved travel plans will appear here after you sign in.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/login?returnTo=%2Faccount" className="rounded-full bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#2B1B38] transition hover:-translate-y-0.5 hover:bg-[#e0bb4f]">
              Sign in
            </a>
            <a href="/register" className="rounded-full border border-[#2B1B38]/15 bg-white px-5 py-3 text-sm font-semibold text-[#2B1B38] transition hover:border-[#2B1B38]/40">
              Create account
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <StatusMessage variant="loading" title="Loading your account" description="Preparing your bookings and saved travel plans." />;
  if (error || !snapshot) return <StatusMessage variant="error" title="Account unavailable" description="We could not load this account preview." action={<button type="button" onClick={() => window.location.reload()} className="rounded-full bg-[#2B1B38] px-4 py-2 text-sm font-semibold text-white">Retry</button>} />;

  const toggleProfileEditor = () => {
    if (!editingProfile) {
      const [firstName = "", ...lastNameParts] = snapshot.name.trim().split(/\s+/);
      setProfileForm({ firstName, lastName: lastNameParts.join(" ") || firstName, phone: snapshot.phone === "Not provided" ? "" : snapshot.phone });
      setProfileError("");
      setProfileNotice("");
    }
    setEditingProfile((isEditing) => !isEditing);
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError("");
    try {
      const updated = await accountService.updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone.trim() || undefined,
      });
      const name = `${updated.firstName} ${updated.lastName}`.trim();
      setSnapshot({ ...snapshot, name, phone: updated.phone ?? "Not provided" });
      setUser({ ...user, ...updated, name });
      setEditingProfile(false);
      setProfileNotice("Profile updated successfully.");
    } catch (saveError) {
      setProfileError(saveError instanceof Error ? saveError.message : "We could not update your profile. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4F9] text-[#2B1B38]">
      <header className="w-full overflow-hidden border-b border-[#D4AF37]/20 bg-gradient-to-br from-[#2B1B38] via-[#35213f] to-[#201326] shadow-[0_24px_60px_rgba(43,27,56,0.16)]">
          <div className="relative w-full px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-7 2xl:px-16">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(212,175,55,0.18),transparent_28%)]" />
            <div className="relative flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[3px] border-[#D4AF37]/80 bg-gradient-to-br from-[#f7e7b4] via-[#f0d57d] to-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.34)] sm:h-16 sm:w-16 sm:border-4">
                  <span className="text-xl font-bold text-[#2B1B38] sm:text-2xl">{snapshot.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[0.62rem] font-medium uppercase tracking-[0.24em] text-[#D4AF37] sm:text-[0.7rem]">Your account</p>
                  <h1 className="account-dashboard-title mt-1 font-semibold tracking-tight text-white">
                    Welcome back, {firstName}.
                  </h1>
                </div>
              </div>

              <div className="flex w-full items-center justify-end gap-2 lg:w-auto lg:self-auto">
                <button
                  type="button"
                  onClick={toggleProfileEditor}
                  aria-expanded={editingProfile}
                  className="whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 sm:px-4 sm:text-sm"
                >
                  {editingProfile ? "Cancel" : "Edit profile"}
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 sm:px-4 sm:text-sm"
                >
                  Sign out
                </button>
              </div>
            </div>

            <div className="relative mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
              <div className="rounded-[16px] border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm sm:rounded-[20px] sm:p-3.5">
                <p className="text-[0.55rem] uppercase tracking-[0.12em] text-[#E2D394] sm:text-[0.7rem] sm:tracking-[0.2em]">Upcoming</p>
                <p className="mt-1 text-xl font-semibold text-white sm:mt-2 sm:text-3xl">{upcomingTrips.length}</p>
                <p className="mt-1 hidden text-xs text-white/70 sm:block sm:text-sm">Confirmed or pending trips</p>
              </div>
              <div className="rounded-[16px] border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm sm:rounded-[20px] sm:p-3.5">
                <p className="text-[0.55rem] uppercase tracking-[0.12em] text-[#E2D394] sm:text-[0.7rem] sm:tracking-[0.2em]">Saved</p>
                <p className="mt-1 text-xl font-semibold text-white sm:mt-2 sm:text-3xl">{snapshot.savedSearches.length}</p>
                <p className="mt-1 hidden text-xs text-white/70 sm:block sm:text-sm">Travel searches saved</p>
              </div>
              <div className="rounded-[16px] border border-white/10 bg-white/5 p-2.5 backdrop-blur-sm sm:rounded-[20px] sm:p-3.5">
                <p className="text-[0.55rem] uppercase tracking-[0.12em] text-[#E2D394] sm:text-[0.7rem] sm:tracking-[0.2em]">Account</p>
                <p className="mt-1 text-xl font-semibold text-white sm:mt-2 sm:text-3xl">{snapshot.bookings.length}</p>
                <p className="mt-1 hidden text-xs text-white/70 sm:block sm:text-sm">Total bookings in history</p>
              </div>
            </div>
          </div>
        </header>

      <div className="w-full px-3 py-4 sm:px-6 sm:py-5 lg:px-10 2xl:px-16">
        {profileNotice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{profileNotice}</p>}
        {editingProfile && (
          <form onSubmit={saveProfile} className="mb-5 rounded-[22px] border border-[#E7DCEB] bg-white p-4 shadow-[0_18px_40px_rgba(43,27,56,0.06)] sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Your account</p>
                <h2 className="mt-1 text-xl font-semibold text-[#2B1B38]">Edit profile</h2>
              </div>
              <p className="max-w-md text-sm text-[#5B4D68]">Email changes require verification and can?셳 be edited here.</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-sm font-medium text-[#4F4460]">
                First name
                <input required maxLength={80} value={profileForm.firstName} onChange={(event) => setProfileForm({ ...profileForm, firstName: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[#E7DCEB] bg-[#FBF8FC] px-3 py-2.5 text-[#2B1B38] outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20" />
              </label>
              <label className="text-sm font-medium text-[#4F4460]">
                Last name
                <input required maxLength={80} value={profileForm.lastName} onChange={(event) => setProfileForm({ ...profileForm, lastName: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[#E7DCEB] bg-[#FBF8FC] px-3 py-2.5 text-[#2B1B38] outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20" />
              </label>
              <label className="text-sm font-medium text-[#4F4460]">
                WhatsApp
                <input type="tel" maxLength={32} value={profileForm.phone} onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[#E7DCEB] bg-[#FBF8FC] px-3 py-2.5 text-[#2B1B38] outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20" />
              </label>
              <label className="text-sm font-medium text-[#4F4460]">
                Email
                <input type="email" value={snapshot.email} readOnly className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-[#E7DCEB] bg-[#F4F0F6] px-3 py-2.5 text-[#766B7E] outline-none" />
              </label>
            </div>
            {profileError && <p role="alert" className="mt-3 text-sm font-medium text-rose-700">{profileError}</p>}
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={savingProfile} className="rounded-full bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:bg-[#e0bb4f] disabled:cursor-wait disabled:opacity-60">
                {savingProfile ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
        <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-5 xl:gap-6">
          <main className="space-y-5 lg:col-span-8">
            <div className="rounded-[20px] border border-[#E7DCEB] bg-white p-2.5 shadow-[0_18px_40px_rgba(43,27,56,0.06)] sm:rounded-[26px] sm:p-4 lg:p-5">
              <div className="flex flex-nowrap gap-2 overflow-x-auto border-b border-[#F0E9F3] pb-3 sm:flex-wrap sm:overflow-visible sm:pb-4">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={[
                        "shrink-0 rounded-full px-3 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm",
                        isActive
                          ? "bg-[#2B1B38] text-white shadow-[0_12px_24px_rgba(43,27,56,0.14)]"
                          : "bg-[#F7F3F9] text-[#4F4460] hover:bg-[#F1EAF6]",
                      ].join(" ")}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4">
                {activeTab === "Overview" && (
                  <div className="space-y-4">
                    <div className="grid gap-3.5 md:grid-cols-2">
                      <div className="rounded-[20px] border border-[#F0E9F3] bg-[#F9F5FB] p-4">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Next destination</p>
                        <h3 className="mt-3 text-2xl font-semibold text-[#2B1B38]">{upcomingTrips[0]?.route ?? "Explore your next journey"}</h3>
                        <p className="mt-2 text-sm text-[#4F4460]">
                          {upcomingTrips[0] ? `Travel date: ${upcomingTrips[0].travelDate}` : "Choose a package and start planning your Umrah or holiday soon."}
                        </p>
                        <a href="/umrah" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:-translate-y-0.5 hover:bg-[#e0bb4f]">
                          Browse packages
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>

                      <div className="rounded-[20px] border border-[#F0E9F3] bg-[#2B1B38] p-4 text-white">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">A better way to travel</p>
                        <h3 className="mt-3 text-2xl font-semibold">Plan smarter</h3>
                        <p className="mt-2 text-sm text-white/75">
                          Compare packages, hotel options, and trip details in one seamless experience.
                        </p>
                        <div className="mt-5 flex gap-3">
                          <a href="/hotels" className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/10">
                            Hotels
                          </a>
                          <a href="/flights" className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/10">
                            Flights
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[20px] border border-[#F0E9F3] bg-[#FDFBF9] p-4">
                      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <div>
                          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Recent activity</p>
                          <h3 className="mt-2 text-xl font-semibold text-[#2B1B38]">Travel timeline</h3>
                        </div>
                        <a href="/account" className="text-sm font-semibold text-[#2B1B38] underline decoration-[#D4AF37] underline-offset-4">
                          View full history
                        </a>
                      </div>

                      <div className="mt-5 space-y-4">
                        {snapshot.bookings.length ? (
                          snapshot.bookings.slice(0, 3).map((booking) => (
                            <div key={booking.id} className="flex flex-col gap-3 rounded-[20px] border border-[#F1E6F7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="text-base font-semibold text-[#2B1B38]">{booking.route}</p>
                                <p className="mt-1 text-sm text-[#5B4D68]">{booking.airline} ??{booking.travelDate}</p>
                              </div>
                              <div className="flex items-center gap-3 self-start sm:self-auto">
                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[booking.status] ?? "bg-[#F3EEF9] text-[#2B1B38]"}`}>
                                  {booking.status.replace("_", " ")}
                                </span>
                                <span className="text-base font-semibold text-[#2B1B38]">{booking.fare}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[20px] border border-dashed border-[#D9CDE0] bg-[#FAF7FB] p-6 text-center">
                            <p className="text-lg font-semibold text-[#2B1B38]">No trips yet</p>
                            <p className="mt-2 text-sm text-[#5B4D68]">Your travel history will appear here once you start planning.</p>
                            <a href="/umrah" className="mt-4 inline-flex rounded-full bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:bg-[#e0bb4f]">
                              Browse packages
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "My Bookings" && (
                  <div className="space-y-4">
                    {snapshot.bookings.length ? (
                      snapshot.bookings.map((booking) => (
                        <div key={booking.id} className="rounded-[24px] border border-[#F0E9F3] bg-[#FBF8FC] p-4">
                          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">{booking.type}</span>
                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${statusStyles[booking.status] ?? "bg-[#F3EEF9] text-[#2B1B38]"}`}>
                                  {booking.status.replace("_", " ")}
                                </span>
                              </div>
                              <h4 className="mt-3 text-xl font-semibold text-[#2B1B38]">{booking.route}</h4>
                              <p className="mt-1 text-sm text-[#5B4D68]">{booking.airline} ??{booking.travelDate}</p>
                            </div>

                            <div className="flex flex-col items-start gap-2 text-left md:items-end">
                              <span className="text-lg font-semibold text-[#2B1B38]">{booking.fare}</span>
                              <a href={`/account/bookings/${booking.id}`} className="rounded-full border border-[#2B1B38]/10 bg-white px-3 py-2 text-sm font-medium text-[#2B1B38] transition hover:border-[#D4AF37]/50 hover:text-[#2B1B38]">
                                View details
                              </a>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-[24px] border border-dashed border-[#D9CDE0] bg-[#FAF7FB] p-8 text-center">
                        <p className="text-xl font-semibold text-[#2B1B38]">No bookings yet</p>
                        <p className="mt-2 text-sm text-[#5B4D68]">You haven?셳 requested any trips yet. Start with a package search.</p>
                        <a href="/umrah" className="mt-5 inline-flex rounded-full bg-[#D4AF37] px-4 py-3 text-sm font-semibold text-[#2B1B38] hover:bg-[#e0bb4f]">
                          Browse packages
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "Saved Searches" && (
                  <div className="space-y-4">
                    {snapshot.savedSearches.length ? (
                      snapshot.savedSearches.map((item) => (
                        <div key={item.id} className="rounded-[24px] border border-[#F0E9F3] bg-[#FBF8FC] p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-lg font-semibold text-[#2B1B38]">{item.route}</p>
                              <p className="mt-1 text-sm text-[#5B4D68]">{item.dates} ??{item.cabin}</p>
                            </div>
                            <button type="button" className="rounded-full bg-[#2B1B38] px-3 py-2 text-sm font-medium text-white">
                              Search again
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-[24px] border border-dashed border-[#D9CDE0] bg-[#FAF7FB] p-8 text-center">
                        <p className="text-xl font-semibold text-[#2B1B38]">No saved searches</p>
                        <p className="mt-2 text-sm text-[#5B4D68]">Save package searches to revisit your best options later.</p>
                        <a href="/umrah" className="mt-5 inline-flex rounded-full bg-[#D4AF37] px-4 py-3 text-sm font-semibold text-[#2B1B38] hover:bg-[#e0bb4f]">
                          Explore packages
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "Profile Settings" && (
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-[22px] border border-[#F0E9F3] bg-[#F9F5FB] p-4">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Full name</p>
                        <p className="mt-3 text-lg font-semibold text-[#2B1B38]">{snapshot.name}</p>
                      </div>
                      <div className="rounded-[22px] border border-[#F0E9F3] bg-[#F9F5FB] p-4">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Email</p>
                        <p className="mt-3 text-lg font-semibold text-[#2B1B38]">{snapshot.email}</p>
                      </div>
                      <div className="rounded-[22px] border border-[#F0E9F3] bg-[#F9F5FB] p-4">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">WhatsApp</p>
                        <p className="mt-3 text-lg font-semibold text-[#2B1B38]">{snapshot.phone}</p>
                      </div>
                      <div className="rounded-[22px] border border-[#F0E9F3] bg-[#F9F5FB] p-4">
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Member status</p>
                        <p className="mt-3 text-lg font-semibold text-[#2B1B38]">Active traveler</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button type="button" className="rounded-full bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:bg-[#e0bb4f]">
                        Update profile
                      </button>
                      <a href="/contact" className="rounded-full border border-[#2B1B38]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:border-[#2B1B38]/35">
                        Contact support
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-[22px] border border-[#E7DCEB] bg-white p-4 shadow-[0_18px_40px_rgba(43,27,56,0.06)] sm:rounded-[26px] sm:p-5">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Quick actions</p>
              <h3 className="mt-2 text-xl font-semibold text-[#2B1B38] sm:text-2xl">Plan your next journey</h3>

              <div className="mt-4 space-y-2.5">
                <div className="rounded-[20px] border border-[#F0E9F3] bg-[#FAF7FB] p-3">
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Destination</label>
                  <input
                    type="text"
                    value="Umrah"
                    readOnly
                    className="mt-2 w-full bg-transparent text-base font-medium text-[#2B1B38] outline-none"
                  />
                </div>
                <div className="rounded-[20px] border border-[#F0E9F3] bg-[#FAF7FB] p-3">
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Travel style</label>
                  <input
                    type="text"
                    value="Premium package"
                    readOnly
                    className="mt-2 w-full bg-transparent text-base font-medium text-[#2B1B38] outline-none"
                  />
                </div>
                <div className="rounded-[20px] border border-[#F0E9F3] bg-[#FAF7FB] p-3">
                  <label className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#2B1B38]/60">Travel month</label>
                  <input
                    type="text"
                    value="Any time"
                    readOnly
                    className="mt-2 w-full bg-transparent text-base font-medium text-[#2B1B38] outline-none"
                  />
                </div>
              </div>

              <a href="/umrah" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF37] px-4 py-3 text-sm font-semibold text-[#2B1B38] transition hover:bg-[#e0bb4f]">
                Browse packages
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="rounded-[24px] border border-[#F0D778]/40 bg-gradient-to-br from-[#2B1B38] via-[#3a2548] to-[#201326] p-4 text-white shadow-[0_20px_50px_rgba(43,27,56,0.16)] sm:p-5">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">Partner network</p>
              <h3 className="mt-2 text-2xl font-semibold">Become a partner</h3>
              <p className="mt-2 text-sm text-white/75">
                Grow with Qafla-e-Samar (PVT) Ltd and access new travel opportunities from a trusted agency network.
              </p>
              <a href="/partner" className="mt-5 inline-flex rounded-full bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#2B1B38] transition hover:-translate-y-0.5 hover:bg-[#e0bb4f]">
                Join today
              </a>
            </div>

          </aside>
        </div>
      </div>
    </div>
  );
}