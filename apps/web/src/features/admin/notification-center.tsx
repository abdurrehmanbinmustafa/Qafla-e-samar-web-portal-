"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { partnerService } from "@/services/partner-service";
import type { PartnerRequest } from "@/types/partner";

export function NotificationCenter() {
  const [requests, setRequests] = useState<PartnerRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    partnerService.listRequests().then((items) => { setRequests(items); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading notifications" description="Preparing recent operational alerts." />;
  return <div className="admin-notification-list">{requests.length === 0 ? <StatusMessage variant="empty" title="No notifications yet" description="New partner and customer events will appear here." /> : requests.map((request) => <Card key={request.reference}><div className="admin-panel-heading"><div><p className="eyebrow">Partner request</p><h3>{request.name} submitted an application</h3></div><span className="admin-status admin-status-new">New</span></div><p>{request.reference} · {request.businessType} · {request.city}</p><a className="admin-text-link" href="/admin/partner-requests">Review request</a></Card>)}</div>;
}
