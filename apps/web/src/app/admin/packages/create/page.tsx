import { AdminShell } from "@/components/layout/admin-shell";
import { PackageCreateForm } from "@/features/admin/package-create-form";

export default function AdminPackageCreatePage() {
  return <AdminShell eyebrow="Admin workspace" title="Create New Package" description="Create one package with common details and separate B2C and B2B rates."><PackageCreateForm /></AdminShell>;
}
