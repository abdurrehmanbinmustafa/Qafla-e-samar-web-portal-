"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { StatusMessage } from "@/components/ui/status-message";
import { adminAuthService } from "@/services/admin-auth-service";
import { authService } from "@/services/auth-service";
import type { AdminUser } from "@/types/admin";

type AdminGateProps = { children: React.ReactNode };

export function AdminGate({ children }: AdminGateProps) {
  const [user, setUser] = useState<AdminUser>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const storedSession = window.sessionStorage.getItem("qafla-admin-session");
    authService.restoreSession().then((restoredUser) => {
      if (restoredUser && (restoredUser.role === "ADMIN" || restoredUser.role === "STAFF")) {
        const adminUser = { id: restoredUser.id, name: restoredUser.name, email: restoredUser.email, role: restoredUser.role } satisfies AdminUser;
        setUser(adminUser);
        window.sessionStorage.setItem("qafla-admin-session", JSON.stringify(adminUser));
      } else if (storedSession) {
        window.sessionStorage.removeItem("qafla-admin-session");
      }
    }).finally(() => setCheckingSession(false));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await adminAuthService.login(email.trim(), password);
      setUser(result.user);
      window.sessionStorage.setItem("qafla-admin-session", JSON.stringify(result.user));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) return <StatusMessage variant="loading" title="Checking staff access" description="Restoring your admin workspace session." />;
  if (user) return <>{children}</>;

  return (
    <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-[#2B1B38] px-4 py-8 text-white sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,_rgba(212,175,55,0.18),_transparent_38%),radial-gradient(ellipse_at_88%_92%,_rgba(121,85,139,0.2),_transparent_42%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />

      <section className="relative w-full max-w-md rounded-[24px] border border-[#D4AF37]/45 bg-white/[0.075] p-6 shadow-[0_28px_90px_rgba(12,5,18,0.45),0_0_36px_rgba(212,175,55,0.08)] backdrop-blur-xl sm:rounded-[28px] sm:p-9" aria-labelledby="admin-login-title">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#D4AF37]/70 bg-[#D4AF37] font-serif text-xl font-bold text-[#2B1B38] shadow-[0_0_22px_rgba(212,175,55,0.22)]" aria-hidden="true">Q</div>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#F1D979]">Qafla-e-Samar (PVT) Ltd</p>
            <p className="mt-0.5 text-xs text-white/55">Operations access</p>
          </div>
        </div>

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.08] px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#F1D979]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.8)]" aria-hidden="true" />
          QAFLA OPERATIONS <span className="text-white/35">↗</span> Internal Workspace
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">Authorized personnel only</p>
        <h1 id="admin-login-title" className="mt-2 font-[var(--font-display)] text-3xl font-semibold leading-tight text-white sm:text-4xl">Staff sign in</h1>
        <p className="mt-3 text-sm leading-6 text-white/65">Sign in with your admin or staff account to continue to the operations workspace.</p>

        <form className="mt-7 grid gap-5" onSubmit={submit} noValidate>
          <label className="grid gap-2 text-sm font-medium text-white/85" htmlFor="admin-staff-email">
            Staff email
            <input
              id="admin-staff-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-white/15 bg-[#180F20]/55 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 hover:border-white/25 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-white/85" htmlFor="admin-staff-password">
            Password
            <input
              id="admin-staff-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-white/15 bg-[#180F20]/55 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 hover:border-white/25 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </label>

          {error ? <p className="rounded-lg border border-rose-300/30 bg-rose-950/35 px-3 py-2.5 text-sm leading-5 text-rose-100" role="alert">{error}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#2B1B38] shadow-[0_8px_26px_rgba(212,175,55,0.2)] transition hover:-translate-y-0.5 hover:bg-[#E7C957] hover:shadow-[0_12px_34px_rgba(212,175,55,0.28)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F1D979] disabled:cursor-wait disabled:opacity-65"
          >
            {submitting ? "Checking access..." : "Enter workspace"}
            {!submitting ? <span aria-hidden="true">↗</span> : null}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-4 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
          <p className="text-center text-xs text-white/45 sm:text-left">Secure access for Qafla operations</p>
          <Link href="/" className="text-sm font-semibold text-white/75 underline decoration-[#D4AF37]/55 underline-offset-4 transition hover:text-[#F1D979]">Back to website</Link>
        </div>
      </section>
    </main>
  );
}