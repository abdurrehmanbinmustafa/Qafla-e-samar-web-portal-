import { AdminShell } from "@/components/layout/admin-shell";
import { CustomerDirectory } from "@/features/admin/customer-directory";

export default function AdminCustomersPage() {
  return <AdminShell eyebrow="Admin workspace" title="Customers" description="Review customer contact details and safe request summaries."><CustomerDirectory /></AdminShell>;
}
