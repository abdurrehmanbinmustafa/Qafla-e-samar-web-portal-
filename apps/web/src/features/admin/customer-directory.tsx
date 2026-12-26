"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { adminUsersService, type AdminDirectoryUser } from "@/services/admin-users-service";
import { Button } from "@/components/ui/button";

export function CustomerDirectory() {
  const [customers, setCustomers] = useState<AdminDirectoryUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReference, setSelectedReference] = useState<string>();
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string>();

  useEffect(() => { adminUsersService.list().then(({ users }) => { const records = users.filter((user) => user.role === "CUSTOMER" || user.role === "PARTNER"); setCustomers(records); setSelectedReference(records[0]?.id); setLoading(false); }).catch(() => { setError(true); setLoading(false); }); }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading customers" description="Preparing the customer directory." />;
  if (error) return <StatusMessage variant="error" title="Could not load customers" description="The customer directory could not be loaded from the backend." action={<button type="button" onClick={() => window.location.reload()}>Retry</button>} />;
  if (customers.length === 0) return <StatusMessage variant="empty" title="No customers yet" description="Registered customers and approved partners will appear here." />;

  const selected = customers.find((customer) => customer.id === selectedReference);
  const updateStatus = async (status: AdminDirectoryUser["status"]) => {
    if (!selected) return;
    const { user } = await adminUsersService.updateStatus(selected.id, status);
    setCustomers((current) => current.map((customer) => customer.id === user.id ? user : customer));
  };
  const updatePartner = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected?.partner) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setActionError(undefined);
    try {
      const result = await adminUsersService.updatePartner(selected.id, { businessName: String(form.get("businessName") ?? ""), businessType: String(form.get("businessType") ?? "OTHER") as NonNullable<AdminDirectoryUser["partner"]>["businessType"], businessCity: String(form.get("businessCity") ?? ""), businessPhone: String(form.get("businessPhone") ?? "") || null, partnershipMessage: String(form.get("partnershipMessage") ?? "") || null });
      setCustomers((current) => current.map((customer) => customer.id === selected.id ? { ...customer, partner: result.partner } : customer));
      setEditing(false);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "The partner profile could not be updated.");
    } finally { setSaving(false); }
  };
  const removePartner = async () => {
    if (!selected?.partner || !window.confirm("Remove this partner and return the account to customer status?")) return;
    setSaving(true);
    setActionError(undefined);
    try {
      await adminUsersService.removePartner(selected.id);
      setCustomers((current) => current.map((customer) => customer.id === selected.id ? { ...customer, role: "CUSTOMER", partner: null } : customer));
      setEditing(false);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "The partner could not be removed.");
    } finally { setSaving(false); }
  };

  return <div className="admin-workspace">
    <aside className="admin-queue-panel" aria-label="Customer list">
      <div className="admin-panel-heading"><div><p className="eyebrow">Customers and partners</p><h2>{customers.length} account{customers.length === 1 ? "" : "s"}</h2><div className="admin-role-counts"><span className="admin-role-badge admin-role-customer">Customers: {customers.filter((customer) => customer.role === "CUSTOMER").length}</span><span className="admin-role-badge admin-role-partner">Partners: {customers.filter((customer) => customer.role === "PARTNER").length}</span></div></div></div>
      <div className="admin-request-list">{customers.map((customer) => <button type="button" key={customer.id} className={`admin-request-item ${customer.id === selectedReference ? "admin-request-item-active" : ""}`} onClick={() => setSelectedReference(customer.id)}><span><strong>{customer.firstName} {customer.lastName}</strong><small><span className={`admin-role-badge admin-role-${customer.role.toLowerCase()}`}>{customer.role === "PARTNER" ? "Partner" : "Customer"}</span> · {customer.email}</small></span><span className={`admin-status admin-status-${customer.status.toLowerCase()}`}>{customer.status.replace("_", " ")}</span></button>)}</div>
    </aside>
    <section className="admin-detail-panel" aria-live="polite">
      {!selected ? <StatusMessage variant="empty" title="Select a customer" description="Choose a customer from the directory to view their safe profile summary." /> : <>
        <div className="admin-detail-heading"><div><p className="eyebrow">{selected.id}</p><h2>{selected.firstName} {selected.lastName}</h2><p><span className={`admin-role-badge admin-role-${selected.role.toLowerCase()}`}>{selected.role === "PARTNER" ? "Approved Partner" : "Customer"}</span> · Added {new Date(selected.createdAt).toLocaleDateString()}</p></div><label className="admin-status-control"><span>Status</span><select value={selected.status} onChange={(event) => void updateStatus(event.target.value as AdminDirectoryUser["status"])}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option><option value="PENDING_VERIFICATION">Pending verification</option></select></label></div>
        <div className="admin-summary-grid"><Card><p className="eyebrow">Contact</p><h3>{selected.email}</h3><p>{selected.phone ?? "No phone provided"}</p></Card><Card><p className="eyebrow">Account</p><h3>{selected.role}</h3><p>{selected.emailVerifiedAt ? "Email verified" : "Email not verified"}<br />{selected.lastLoginAt ? `Last login ${new Date(selected.lastLoginAt).toLocaleDateString()}` : "No login recorded"}</p></Card></div>
        {selected.partner ? <Card className="admin-partner-profile"><div className="admin-panel-heading"><div><p className="eyebrow">Partner profile</p><h3>{selected.partner.businessName}</h3></div><span className="admin-status admin-status-approved">Approved</span></div>{editing ? <form className="admin-package-fields" onSubmit={updatePartner}><label className="ui-field"><span>Business name</span><input name="businessName" defaultValue={selected.partner.businessName} required /></label><label className="ui-field"><span>Business type</span><select name="businessType" defaultValue={selected.partner.businessType}><option value="TRAVEL_AGENCY">Travel agency</option><option value="TOUR_OPERATOR">Tour operator</option><option value="CORPORATE">Corporate</option><option value="OTHER">Other</option></select></label><label className="ui-field"><span>City</span><input name="businessCity" defaultValue={selected.partner.businessCity} required /></label><label className="ui-field"><span>Business phone</span><input name="businessPhone" defaultValue={selected.partner.businessPhone ?? ""} /></label><label className="ui-field"><span>Partnership details</span><textarea name="partnershipMessage" defaultValue={selected.partner.partnershipMessage ?? ""} rows={4} /></label><div className="admin-actions"><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button><Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button></div></form> : <><p>{selected.partner.businessType} · {selected.partner.businessCity}</p><p>{selected.partner.businessPhone ?? "No business phone provided"}</p><p>{selected.partner.partnershipMessage ?? "No partnership details provided."}</p><div className="admin-actions"><Button type="button" onClick={() => setEditing(true)}>Edit partner</Button><Button type="button" variant="destructive" onClick={() => void removePartner()} disabled={saving}>Remove partner</Button></div></>}{actionError ? <p className="auth-error" role="alert">{actionError}</p> : null}</Card> : null}
      </>}
    </section>
  </div>;
}
