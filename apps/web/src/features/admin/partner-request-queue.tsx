"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { formatPartnerWhatsAppMessage, partnerService } from "@/services/partner-service";
import type { PartnerRequest, PartnerRequestStatus } from "@/types/partner";

const statuses: PartnerRequestStatus[] = ["PENDING_REVIEW", "APPROVED", "REJECTED"];

export function PartnerRequestQueue() {
  const [requests, setRequests] = useState<PartnerRequest[]>([]);
  const [selectedReference, setSelectedReference] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notification, setNotification] = useState<string>();
  const hasLoaded = useRef(false);

  const loadRequests = useCallback(async () => {
    try {
      const items = await partnerService.listRequests();
      setRequests(items);
      setSelectedReference((current) => current ?? items[0]?.reference);
      setError(false);
    } catch {
      if (!hasLoaded.current) setError(true);
    } finally {
      hasLoaded.current = true;
      setLoading(false);
    }
  }, []);
  const refreshFromEffect = useEffectEvent(() => { void loadRequests(); });

  useEffect(() => {
    const initialRefresh = window.setTimeout(refreshFromEffect, 0);
    const refreshInterval = window.setInterval(refreshFromEffect, 30_000);
    window.addEventListener("focus", refreshFromEffect);
    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", refreshFromEffect);
    };
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading partner requests" description="Preparing the latest partner applications." />;
  if (error) return <StatusMessage variant="error" title="Could not load partner requests" description="The partner request API was unavailable." action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} />;

  const selected = requests.find((request) => request.reference === selectedReference);
  const updateStatus = async (status: PartnerRequestStatus) => {
    if (!selected) return;
    setUpdating(true);
    const updated = await partnerService.updateRequestStatus(selected.reference, status);
    if (updated) setRequests((current) => current.map((request) => request.reference === updated.reference ? updated : request));
    setUpdating(false);
  };

  return <div className="admin-workspace">
    <aside className="admin-queue-panel" aria-label="Partner request list"><div className="admin-panel-heading"><div><p className="eyebrow">Requests</p><h2>{requests.length} partner request{requests.length === 1 ? "" : "s"}</h2></div><div className="flex items-center gap-3"><span className="admin-live-dot">Backend connected</span><Button type="button" variant="ghost" onClick={() => void loadRequests()}>Refresh</Button></div></div>{requests.length === 0 ? <StatusMessage variant="empty" title="No partner requests yet" description="New partner applications will appear here after submission." /> : <div className="admin-request-list">{requests.map((request) => <button type="button" key={request.reference} className={`admin-request-item ${request.reference === selectedReference ? "admin-request-item-active" : ""}`} onClick={() => { setSelectedReference(request.reference); setNotification(undefined); }}><span><strong>{request.name}</strong><small>{request.reference} · {request.businessType}</small></span><span className={`admin-status admin-status-${request.status.toLowerCase()}`}>{request.status.replace("_", " ")}</span></button>)}</div>}</aside>
    <section className="admin-detail-panel" aria-live="polite">{!selected ? <StatusMessage variant="empty" title="Select a partner request" description="Choose a request from the queue to view its details." /> : <><div className="admin-detail-heading"><div><p className="eyebrow">{selected.reference}</p><h2>{selected.name}</h2><p>{selected.businessType} · Submitted {new Date(selected.submittedAt).toLocaleDateString()}</p></div><label className="admin-status-control"><span>Status</span><select value={selected.status} disabled={updating} onChange={(event) => updateStatus(event.target.value as PartnerRequestStatus)}>{statuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select></label></div><div className="admin-summary-grid"><Card><p className="eyebrow">Customer</p><h3>{selected.name}</h3><p>{selected.email}<br />{selected.phone}<br />{selected.city}</p></Card><Card><p className="eyebrow">Documents</p><h3>{selected.idCardProvided ? "ID card attached" : "No ID card"}</h3><p>Document content is not shown in this preview.</p></Card></div><Card className="admin-request-notes"><p className="eyebrow">Partnership details</p><p>{selected.message}</p></Card><div className="admin-actions"><Button type="button" onClick={() => setNotification(formatPartnerWhatsAppMessage(selected))}>Preview WhatsApp notification</Button></div>{notification ? <Card className="whatsapp-preview"><p className="eyebrow">Notification preview</p><pre>{notification}</pre><small>Admin notification is queued by the backend; ID card data is excluded.</small></Card> : null}</>}</section>
  </div>;
}
