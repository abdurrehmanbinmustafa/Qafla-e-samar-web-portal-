import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDashboard } from "@/features/admin/admin-dashboard";

export default function AdminPage() {
  return <AdminShell eyebrow="Admin workspace" title="Operations dashboard" description="A clear view of customer requests, booking follow-up, and the current preview environment."><AdminDashboard /></AdminShell>;
}