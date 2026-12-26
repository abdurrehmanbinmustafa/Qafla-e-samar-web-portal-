import { AdminShell } from "@/components/layout/admin-shell";
import { PartnerRequestQueue } from "@/features/admin/partner-request-queue";

export default function AdminPartnerRequestsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Partner requests" description="Review new partner applications, check safe customer details, and update request status."><PartnerRequestQueue /></AdminShell>;
}
