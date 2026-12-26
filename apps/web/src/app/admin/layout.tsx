import { AdminGate } from "@/features/admin/admin-gate";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AdminGate>{children}</AdminGate>;
}