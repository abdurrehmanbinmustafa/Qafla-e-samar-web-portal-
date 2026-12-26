import { AdminShell } from "@/components/layout/admin-shell";
import { TicketManagement } from "@/features/admin/ticket-management";

export default function AdminTicketsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Ticketing" description="Add and manage manual ticket records with separate customer and partner pricing."><TicketManagement /></AdminShell>;
}
