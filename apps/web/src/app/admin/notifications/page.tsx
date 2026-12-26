import { AdminShell } from "@/components/layout/admin-shell";
import { NotificationCenter } from "@/features/admin/notification-center";

export default function AdminNotificationsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Notification center" description="See recent customer events and jump to the queue that needs attention."><NotificationCenter /></AdminShell>;
}
