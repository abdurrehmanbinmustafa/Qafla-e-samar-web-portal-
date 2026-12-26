import { AdminShell } from "@/components/layout/admin-shell";
import { PackageBookingQueue } from "@/features/admin/package-booking-queue";

export default function AdminBookingsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Booking requests" description="Review Umrah package and ticket requests from customer and partner accounts, update status, and follow up with complete booking details."><PackageBookingQueue /></AdminShell>;
}
