import { AdminShell } from "@/components/layout/admin-shell";
import { HotelManagement } from "@/features/admin/hotel-management";

export default function AdminHotelsPage() {
  return <AdminShell eyebrow="Admin workspace" title="Hotels" description="Add and manage hotels available to signed-in users."><HotelManagement /></AdminShell>;
}
