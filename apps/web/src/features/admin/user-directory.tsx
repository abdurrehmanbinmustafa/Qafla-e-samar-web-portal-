"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiRequestError } from "@/services/auth-service";
import { adminUsersService, type AdminDirectoryUser } from "@/services/admin-users-service";
import { StatusMessage } from "@/components/ui/status-message";

const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" }) : "Never";
const label = (value: string) => value.replaceAll("_", " ");

export function UserDirectory() {
  const [users, setUsers] = useState<AdminDirectoryUser[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  const loadUsers = () => {
    setLoading(true);
    setError(undefined);
    adminUsersService.list().then(({ users: nextUsers }) => {
      setUsers(nextUsers);
      setSelectedId((current) => current && nextUsers.some((user) => user.id === current) ? current : nextUsers[0]?.id);
    }).catch((reason) => {
      setError(reason instanceof ApiRequestError && reason.status === 401 ? "Sign in through the main application with an admin or staff account before opening this directory." : "The user directory could not be loaded.");
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    adminUsersService.list().then(({ users: nextUsers }) => {
      if (!active) return;
      setUsers(nextUsers);
      setSelectedId((current) => current && nextUsers.some((user) => user.id === current) ? current : nextUsers[0]?.id);
    }).catch((reason) => {
      if (!active) return;
      setError(reason instanceof ApiRequestError && reason.status === 401 ? "Sign in through the main application with an admin or staff account before opening this directory." : "The user directory could not be loaded.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const search = query.trim().toLowerCase();
    const matchesSearch = !search || `${user.firstName} ${user.lastName} ${user.email} ${user.phone ?? ""}`.toLowerCase().includes(search);
    return matchesSearch && (role === "ALL" || user.role === role) && (status === "ALL" || user.status === status);
  }), [query, role, status, users]);
  const selected = users.find((user) => user.id === selectedId);
  if (loading) return <StatusMessage variant="loading" title="Loading users" description="Fetching the latest account directory." />;
  if (error) return <StatusMessage variant="error" title="Users unavailable" description={error} action={<button type="button" onClick={loadUsers}>Retry</button>} />;

  return <div className="admin-users-page">
    <section className="admin-users-toolbar" aria-label="User directory filters">
      <label className="admin-users-search"><span>Search users</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email, or phone" /></label>
      <label><span>Role</span><select value={role} onChange={(event) => setRole(event.target.value)}><option value="ALL">All roles</option><option value="CUSTOMER">Customer</option><option value="PARTNER">Partner</option><option value="STAFF">Staff</option><option value="ADMIN">Admin</option></select></label>
      <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="PENDING_VERIFICATION">Pending verification</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option></select></label>
      <span className="admin-users-count">{filteredUsers.length} of {users.length} users</span>
    </section>
    <div className="admin-users-workspace">
      <section className="admin-users-table-panel" aria-label="Users">
        {filteredUsers.length === 0 ? <StatusMessage variant="empty" title="No matching users" description="Try a different search or filter." /> : <div className="admin-users-table-wrap"><table className="admin-users-table"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Created</th></tr></thead><tbody>{filteredUsers.map((user) => <tr key={user.id} className={selectedId === user.id ? "admin-users-row-active" : ""} onClick={() => setSelectedId(user.id)}><td><strong>{user.firstName} {user.lastName}</strong><small>{user.email}</small></td><td><span className="admin-user-role">{label(user.role)}</span></td><td><span className={`admin-status admin-status-${user.status.toLowerCase()}`}>{label(user.status)}</span></td><td>{formatDate(user.createdAt)}</td></tr>)}</tbody></table></div>}
      </section>
      <aside className="admin-user-detail" aria-live="polite">{selected ? <><div className="admin-detail-heading"><div><p className="eyebrow">User profile</p><h2>{selected.firstName} {selected.lastName}</h2><p>{label(selected.role)}</p></div><span className={`admin-status admin-status-${selected.status.toLowerCase()}`}>{label(selected.status)}</span></div><dl><div><dt>Email</dt><dd>{selected.email}</dd></div><div><dt>Phone</dt><dd>{selected.phone ?? "Not provided"}</dd></div><div><dt>Email verified</dt><dd>{formatDate(selected.emailVerifiedAt)}</dd></div><div><dt>Last login</dt><dd>{formatDate(selected.lastLoginAt)}</dd></div><div><dt>Account created</dt><dd>{formatDate(selected.createdAt)}</dd></div></dl></> : <StatusMessage variant="empty" title="Select a user" description="Choose an account to inspect its details." />}</aside>
    </div>
  </div>;
}
