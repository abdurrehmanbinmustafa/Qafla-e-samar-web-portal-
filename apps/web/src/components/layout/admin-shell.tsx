import { AdminNavigation } from "@/components/layout/admin-navigation";
import { AdminFooter } from "@/components/layout/admin-footer";

type AdminShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

export function AdminShell({ eyebrow, title, description, children }: AdminShellProps) {
  return <div className="admin-shell"><AdminNavigation /><main className="admin-main"><header className="admin-page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div></header>{children}</main><AdminFooter /></div>;
}