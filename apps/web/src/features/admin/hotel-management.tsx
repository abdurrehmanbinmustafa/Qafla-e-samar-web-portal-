"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { adminHotelService } from "@/services/admin-hotel-service";
import type { HotelRecord } from "@/services/hotel-service";
import { ApiRequestError } from "@/services/auth-service";

const formatHotelError = (reason: unknown, fallback: string) => {
  if (reason instanceof ApiRequestError) return `${reason.code ?? "API_ERROR"} (HTTP ${reason.status}): ${reason.message}`;
  return reason instanceof Error ? reason.message : fallback;
};

const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("The selected image could not be read."));
  reader.onerror = () => reject(new Error("The selected image could not be read."));
  reader.readAsDataURL(file);
});

const resolveHotelMedia = (text: string) => {
  const urls = text.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean).slice(0, 12);
  return urls.map((url, index) => ({ type: "IMAGE" as const, url, altText: url.split("/").pop() || `Hotel photo ${index + 1}`, sortOrder: index, isCover: index === 0 }));
};

function HotelPhotoUpload({ onFilesSelected }: { onFilesSelected: (files: FileList | null) => void }) {
  const [summary, setSummary] = useState("");
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFiles = event.target.files;
    onFilesSelected(nextFiles);
    setSummary(nextFiles && nextFiles.length > 0 ? `${nextFiles.length} image${nextFiles.length > 1 ? "s" : ""} selected` : "");
  };

  return (
    <label className="admin-media-placeholder" htmlFor="hotel-photo-upload" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); document.getElementById("hotel-photo-upload")?.click(); } }} role="button" aria-label="Upload hotel photos">
      <input id="hotel-photo-upload" type="file" accept="image/*" multiple onChange={handleChange} hidden />
      <span className="admin-media-icon" aria-hidden="true">+</span>
      <strong>Hotel photos</strong>
      <small>{summary || "Upload one or more hotel photos"}</small>
    </label>
  );
}

export function HotelManagement() {
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [hotelFiles, setHotelFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  useEffect(() => () => {
    photoPreviews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [photoPreviews]);

  const load = () => { setLoading(true); setError(undefined); adminHotelService.list().then((result) => setHotels(result.data)).catch((reason) => setError(formatHotelError(reason, "Hotels could not be loaded."))).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const handleHotelFiles = (files: FileList | null) => {
    if (!files || files.length === 0) {
      setHotelFiles([]);
      setPhotoPreviews([]);
      return;
    }

    const nextFiles = Array.from(files).slice(0, 10);
    setHotelFiles(nextFiles);
    photoPreviews.forEach((preview) => URL.revokeObjectURL(preview));
    setPhotoPreviews(nextFiles.map((file) => URL.createObjectURL(file)));
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const city = String(values.get("city") ?? "").trim();
    const nightlyPrice = Number(values.get("nightlyPrice") ?? 0);
    const partnerPrice = Number(values.get("partnerPrice") ?? 0);
    if (name.length < 2 || city.length < 2) {
      setError("Hotel name and city must each contain at least 2 characters.");
      return;
    }
    if (!Number.isFinite(nightlyPrice) || nightlyPrice < 0 || !Number.isFinite(partnerPrice) || partnerPrice < 0) {
      setError("Both nightly prices must be valid non-negative numbers.");
      return;
    }
    if (hotelFiles.some((file) => file.size > 1_500_000)) {
      setError("Each hotel photo must be smaller than 1.5 MB.");
      return;
    }

    setSaving(true);
    setError(undefined);
    try {
      const photoUrlsText = String(values.get("photoUrls") ?? "").trim();
      const media = hotelFiles.length > 0
        ? await Promise.all(hotelFiles.map(async (file, index) => ({ type: "IMAGE" as const, url: await readFileAsDataUrl(file), altText: file.name || `Hotel photo ${index + 1}`, sortOrder: index, isCover: index === 0 })))
        : resolveHotelMedia(photoUrlsText);

      if (media.length === 0) {
        setError("Add at least one hotel photo URL or upload a photo before saving.");
        return;
      }

      const result = await adminHotelService.create({
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        name,
        city,
        country: String(values.get("country") ?? "Pakistan"),
        address: String(values.get("address") ?? "") || null,
        stars: Number(values.get("stars") ?? 3),
        description: String(values.get("description") ?? "") || null,
        nightlyPrice,
        partnerPrice,
        currency: String(values.get("currency") ?? "PKR").toUpperCase(),
        status: "ACTIVE",
        featured: false,
        media,
      });
      setHotels((current) => [result.data, ...current]);
      event.currentTarget.reset();
      setHotelFiles([]);
      setPhotoPreviews([]);
    } catch (reason) {
      setError(formatHotelError(reason, "Hotel could not be created."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (hotel: HotelRecord) => {
    if (!window.confirm(`Delete hotel "${hotel.name}"?`)) return;
    setError(undefined);
    try {
      await adminHotelService.delete(hotel.id);
      setHotels((current) => current.filter((item) => item.id !== hotel.id));
    } catch (reason) {
      setError(formatHotelError(reason, "The hotel could not be deleted."));
    }
  };

  if (loading) return <StatusMessage variant="loading" title="Loading hotels" description="Preparing hotel management." />;

  return (
    <div className="admin-hotels-page">
      <Card>
        <div className="admin-panel-heading">
          <div><p className="eyebrow">Hotel catalog</p><h2>Add hotel</h2></div>
        </div>
        <form className="admin-package-fields" onSubmit={create}>
          <label className="ui-field"><span>Hotel name</span><input name="name" required placeholder="Makkah Grand Hotel" /></label>
          <label className="ui-field"><span>City</span><input name="city" required placeholder="Makkah" /></label>
          <label className="ui-field"><span>Country</span><input name="country" defaultValue="Saudi Arabia" required /></label>
          <label className="ui-field"><span>Address</span><input name="address" /></label>
          <label className="ui-field"><span>Stars</span><input name="stars" type="number" min="1" max="5" defaultValue="4" required /></label>
          <label className="ui-field"><span>Customer nightly price</span><input name="nightlyPrice" type="number" min="0" required /></label>
          <label className="ui-field"><span>Partner nightly price</span><input name="partnerPrice" type="number" min="0" required /></label>
          <label className="ui-field"><span>Currency</span><input name="currency" defaultValue="SAR" maxLength={3} required /></label>
          <label className="ui-field admin-package-description"><span>Description</span><textarea name="description" rows={3} /></label>
          <div className="admin-package-description" style={{ display: "grid", gap: "0.75rem" }}>
            <HotelPhotoUpload onFilesSelected={handleHotelFiles} />
            {photoPreviews.length > 0 ? <div className="admin-gallery-preview-grid">{photoPreviews.map((preview, index) => <img key={`${preview}-${index}`} src={preview} alt={`Hotel preview ${index + 1}`} className="admin-media-preview admin-gallery-preview" />)}</div> : null}
            <label className="ui-field admin-package-description" style={{ margin: 0 }}>
              <span>Photo URLs (optional)</span>
              <textarea name="photoUrls" rows={3} placeholder="https://example.com/hotel-one.jpg\nhttps://example.com/hotel-two.jpg" />
            </label>
          </div>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Add hotel"}</Button>
        </form>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
      </Card>

      <div className="admin-card-grid">
        {hotels.map((hotel) => (
          <Card key={hotel.id}>
            <div className="hotel-gallery-strip" aria-label={`${hotel.name} gallery`}>
              {(hotel.media ?? []).slice(0, 4).map((item, index) => (
                <div key={`${hotel.id}-${index}`} className="hotel-gallery-thumb" style={{ backgroundImage: `url(${item.url})` }} role="img" aria-label={`${hotel.name} photo ${index + 1}`} />
              ))}
            </div>
            <p className="eyebrow">{hotel.city}, {hotel.country}</p>
            <h3>{hotel.name}</h3>
            <p>{"★".repeat(hotel.stars)} · Customer {hotel.currency} {Number(hotel.nightlyPrice).toLocaleString()} / night</p>
            <p>Partner rate: {hotel.currency} {Number(hotel.partnerPrice ?? hotel.nightlyPrice).toLocaleString()} / night</p>
            <Button type="button" variant="destructive" onClick={() => void remove(hotel)}>Delete</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
