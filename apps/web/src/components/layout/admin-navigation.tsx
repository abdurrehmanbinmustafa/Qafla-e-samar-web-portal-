"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import { authService } from "@/services/auth-service";

const groups = [
  { label: "Workspace", links: [["Overview", "/admin"]] },
  { label: "Requests", links: [["Bookings", "/admin/bookings"], ["Umrah", "/admin/umrah-requests"], ["Partners", "/admin/partner-requests"], ["Notifications", "/admin/notifications"]] },
  { label: "Catalog & people", links: [["Customers", "/admin/customers"], ["Users", "/admin/users"], ["Packages", "/admin/packages"], ["Hotels", "/admin/hotels"], ["Tickets", "/admin/tickets"]] },
] as const;

export function AdminNavigation() {
  const pathname = usePathname();
  const signOut = async () => {
    await authService.logout();
    window.sessionStorage.removeItem("qafla-admin-session");
    window.location.href = "/admin";
  };

  return <nav className="admin-navigation" aria-label="Admin navigation"><div className="admin-navigation-title"><Image src="/QS_Logo.jpeg" alt="Qafla-e-Samar (PVT) Ltd" width={28} height={28} className="admin-navigation-mark object-cover" /><span><b>Operations</b><small>Admin workspace</small></span></div><div className="admin-navigation-groups">{groups.map((group) => <div className="admin-navigation-group" key={group.label}><span className="admin-navigation-group-label">{group.label}</span><div className="admin-navigation-links">{group.links.map(([label, href]) => { const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`); return <a className={active ? "admin-navigation-link admin-navigation-link-active" : "admin-navigation-link"} href={href} aria-current={active ? "page" : undefined} key={href}>{label}</a>; })}</div></div>)}</div><div className="admin-navigation-actions"><button className="admin-navigation-signout" type="button" onClick={signOut}>Sign out</button><a className="admin-navigation-exit" href="/">Back to website</a></div></nav>;
}