"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { umrahPackageService } from "@/services/umrah-service";
import { whatsappNotificationService } from "@/services/whatsapp-notification-service";
import type { UmrahRequestRecord, UmrahRequestStatus } from "@/types/umrah";

const statuses: UmrahRequestStatus[] = ["NEW", "CONTACTED", "IN_REVIEW", "CLOSED"];

export function UmrahRequestQueue() {
  const [requests, setRequests] = useState<UmrahRequestRecord[]>([]);
  const [selectedReference, setSelectedReference] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notification, setNotification] = useState<string>();

  useEffect(() => {
    umrahPackageService.listRequests().then((items) => {
      setRequests(items);
      setSelectedReference(items[0]?.reference);
      setLoading(false);
    }).catch(() => { setError(true); setLoading(false); });
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading request queue" description="Preparing the latest Umrah requests." />;
  if (error) return <StatusMessage variant="error" title="Could not load requests" description="The mock request service was unavailable." action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} />;

  const selected = requests.find((request) => request.reference === selectedReference);
  const updateStatus = async (status: UmrahRequestStatus) => {
    if (!selected) return;
    setUpdating(true);
    const updated = await umrahPackageService.updateRequestStatus(selected.reference, status);
    if (updated) setRequests((current) => current.map((request) => request.reference === updated.reference ? { ...updated } : request));
    setUpdating(false);
  };
  const previewNotification = async () => {
    if (!selected) return;
    const result = await whatsappNotificationService.queueBookingConfirmation({ bookingId: selected.reference, service: "UMRAH", customerName: selected.name, phone: selected.phone, summary: `${selected.packageName}, travel date ${selected.travelDate}`, status: selected.status === "CLOSED" ? "CONFIRMED" : "REQUEST_RECEIVED" });
    setNotification(result.message);
  };

  return <div className="admin-workspace">
    <aside className="admin-queue-panel" aria-label="Umrah request list">
      <div className="admin-panel-heading"><div><p className="eyebrow">Requests</p><h2>{requests.length} Umrah request{requests.length === 1 ? "" : "s"}</h2></div><span className="admin-live-dot">Mock</span></div>
      {requests.length === 0 ? <StatusMessage variant="empty" title="No requests yet" description="New customer requests will appear here." /> : <div className="admin-request-list">{requests.map((request) => <button type="button" key={request.reference} className={`admin-request-item ${request.reference === selectedReference ? "admin-request-item-active" : ""}`} onClick={() => { setSelectedReference(request.reference); setNotification(undefined); }}><span><strong>{request.name}</strong><small>{request.reference} · {request.packageName}</small></span><span className={`admin-status admin-status-${request.status.toLowerCase()}`}>{request.status.replace("_", " ")}</span></button>)}</div>}
    </aside>
    <section className="admin-detail-panel" aria-live="polite">
      {!selected ? <StatusMessage variant="empty" title="Select a request" description="Choose a request from the queue to view its details." /> : <>
        <div className="admin-detail-heading"><div><p className="eyebrow">{selected.reference}</p><h2>{selected.name}</h2><p>{selected.packageName} · Submitted {new Date(selected.submittedAt).toLocaleDateString()}</p></div><label className="admin-status-control"><span>Status</span><select value={selected.status} disabled={updating} onChange={(event) => updateStatus(event.target.value as UmrahRequestStatus)}>{statuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select></label></div>
        <div className="admin-summary-grid"><Card><p className="eyebrow">Customer</p><h3>{selected.name}</h3><p>{selected.email}<br />{selected.phone}</p></Card><Card><p className="eyebrow">Travel plan</p><h3>{new Date(selected.travelDate).toLocaleDateString()}</h3><p>{selected.adults} adult{selected.adults === 1 ? "" : "s"} · {selected.children} children · {selected.infants} infants</p></Card></div>
        <Card className="admin-request-notes"><p className="eyebrow">Customer notes</p><p>{selected.notes || "No special requests provided."}</p></Card>
        <div className="admin-actions"><Button type="button" onClick={previewNotification}>Preview WhatsApp notification</Button><Button as="a" href="/umrah" variant="outline">View package</Button></div>
        {notification ? <Card className="whatsapp-preview"><p className="eyebrow">Safe notification preview</p><pre>{notification}</pre><small>Mock queue only. No message was sent.</small></Card> : null}
      </>}
    </section>
  </div>;
}