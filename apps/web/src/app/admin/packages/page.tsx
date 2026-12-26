import { AdminShell } from "@/components/layout/admin-shell";
import { PackageManagement } from "@/features/admin/package-management";

export default function AdminPackagesPage() {
  return <AdminShell eyebrow="Admin workspace" title="Package management" description="Review the current Umrah package catalog and availability presentation."><PackageManagement /></AdminShell>;
}
