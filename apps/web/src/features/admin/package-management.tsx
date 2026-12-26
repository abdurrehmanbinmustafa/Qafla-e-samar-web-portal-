"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { adminPackageService, type AdminPackageRecord } from "@/services/admin-package-service";

export function PackageManagement() {
  const [packages, setPackages] = useState<AdminPackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string>();
  const [error, setError] = useState<string>();

  const loadPackages = () => {
    setLoading(true);
    adminPackageService.list().then((result) => { setPackages(result.data); setLoading(false); }).catch((reason) => { setError(reason instanceof Error ? reason.message : "Packages could not be loaded."); setLoading(false); });
  };
  useEffect(() => {
    loadPackages();
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading packages" description="Preparing the package catalog." />;
  if (error) return <StatusMessage variant="error" title="Could not load packages" description={error} action={<Button type="button" onClick={() => { setError(undefined); loadPackages(); }}>Retry</Button>} />;
  const createPackageButton = <Button as="a" href="/admin/packages/create">Add Umrah package</Button>;
  if (packages.length === 0) return <StatusMessage variant="empty" title="No packages yet" description="Package management records will appear here." action={createPackageButton} />;

  const removePackage = async (item: AdminPackageRecord) => {
    if (!window.confirm(`Delete package "${item.name}"? This cannot be undone.`)) return;
    setDeleting(item.id);
    setError(undefined);
    try { await adminPackageService.delete(item.id); setPackages((current) => current.filter((entry) => entry.id !== item.id)); } catch (reason) { setError(reason instanceof Error ? reason.message : "The package could not be deleted."); } finally { setDeleting(undefined); }
  };

  return <div className="admin-package-management"><div className="admin-panel-heading"><div><p className="eyebrow">Package catalog</p><h2>Saved packages</h2></div>{createPackageButton}</div>{error ? <p className="auth-error" role="alert">{error}</p> : null}<div className="admin-card-grid">{packages.map((item) => { const cover = item.media.find((media) => media.isCover) ?? item.media[0]; const price = item.pricing.b2c ?? item.pricing.b2b; return <Card key={item.slug}>{cover?.type === "IMAGE" ? <img src={cover.url} alt={cover.altText ?? item.name} className="admin-package-card-image" /> : null}<p className="eyebrow">{item.packageType}</p><h3>{item.name}</h3><p>{item.destination} · {item.durationDays} days</p><strong>{price?.currency ?? "PKR"} {Number(price?.adult ?? 0).toLocaleString()}</strong><span className={`admin-status admin-status-${item.status.toLowerCase()}`}>{item.status === "ACTIVE" ? "Published" : item.status}</span><small>{item.startDate && item.endDate ? `${item.startDate.slice(0, 10)} to ${item.endDate.slice(0, 10)}` : "Dates on request"}</small><div className="admin-package-card-actions"><Button as="a" href={`/admin/packages/create?edit=${encodeURIComponent(item.id)}`} variant="outline">Edit</Button><Button type="button" variant="destructive" onClick={() => void removePackage(item)} disabled={deleting === item.id}>{deleting === item.id ? "Deleting..." : "Delete"}</Button></div></Card>; })}</div></div>;
}
