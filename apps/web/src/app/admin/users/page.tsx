import { AdminShell } from "@/components/layout/admin-shell";
import { UserDirectory } from "@/features/admin/user-directory";

export default function AdminUsersPage() {
  return <AdminShell eyebrow="Admin workspace" title="Users" description="Review account identity, access status, and recent activity."><UserDirectory /></AdminShell>;
}
