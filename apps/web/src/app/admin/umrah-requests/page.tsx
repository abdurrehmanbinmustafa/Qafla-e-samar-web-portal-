import { AdminShell } from "@/components/layout/admin-shell";
import { UmrahRequestQueue } from "@/features/admin/umrah-request-queue";

export default function AdminUmrahRequestsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Umrah request queue" description="Review customer requests, keep follow-up status visible, and prepare safe internal notification previews."><UmrahRequestQueue /></AdminShell>;
}