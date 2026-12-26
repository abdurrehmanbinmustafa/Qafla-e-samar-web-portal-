"use client";

import { ChangeEvent, KeyboardEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";
import { ApiRequestError } from "@/services/auth-service";
import { adminPackageService, type AdminPackagePayload, type AdminPackageRecord, type PackageTravelDetails } from "@/services/admin-package-service";
import type { PackageHotelAudienceRates, PackageHotelRoomRates, PackageHotelRoomType } from "@/types/package";

const packageTypes = ["Umrah", "Holiday", "Tour"];
const packageStatuses = ["Draft", "Published", "Archived"];
const hotelRoomTypes: PackageHotelRoomType[] = ["sharing", "quint", "quad", "triple", "double"];
const maxImageDataUrlLength = 2_400_000;
const maxPackageRequestBytes = 15_000_000;
const emptyHotelRoomRates = (): PackageHotelRoomRates => ({ sharing: null, quint: null, quad: null, triple: null, double: null });
const emptyHotelAudienceRates = (): PackageHotelAudienceRates => ({ b2c: emptyHotelRoomRates(), b2b: emptyHotelRoomRates() });
const emptyTravelDetails = (): PackageTravelDetails => ({
  airline: null,
  airlineLogoUrl: null,
  packageCode: null,
  includedServices: [],
  totalSeats: null,
  availableSeats: null,
  flightSegments: [],
  hotelOptions: [],
});

const normalizeHotelRoomRates = (option: PackageTravelDetails["hotelOptions"][number]): PackageHotelAudienceRates => ({
  b2c: {
    sharing: option.roomRates?.b2c?.sharing ?? option.sharing,
    quint: option.roomRates?.b2c?.quint ?? option.quint,
    quad: option.roomRates?.b2c?.quad ?? option.quad,
    triple: option.roomRates?.b2c?.triple ?? option.triple,
    double: option.roomRates?.b2c?.double ?? option.double,
  },
  b2b: {
    sharing: option.roomRates?.b2b?.sharing ?? null,
    quint: option.roomRates?.b2b?.quint ?? null,
    quad: option.roomRates?.b2b?.quad ?? null,
    triple: option.roomRates?.b2b?.triple ?? null,
    double: option.roomRates?.b2b?.double ?? null,
  },
});

function SelectField({ label, name, options, defaultValue = "" }: { label: string; name: string; options: string[]; defaultValue?: string }) {
  return <label className="ui-field" htmlFor={name}><span>{label}</span><select id={name} name={name} defaultValue={defaultValue}><option value="" disabled>Select {label.toLowerCase()}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function PriceField({ label, name, defaultValue }: { label: string; name: string; defaultValue?: string }) {
  return <Input label={label} name={name} type="number" min="0" placeholder="0" defaultValue={defaultValue} />;
}

function UploadTile({
  id,
  label,
  description,
  accept,
  selectedSummary = "",
  multiple = false,
  onFilesSelected,
}: {
  id: string;
  label: string;
  description: string;
  accept: string;
  selectedSummary?: string;
  multiple?: boolean;
  onFilesSelected: (files: FileList | null) => void;
}) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFilesSelected(event.target.files);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLLabelElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      document.getElementById(id)?.click();
    }
  };

  return (
    <label className="admin-media-placeholder" htmlFor={id} tabIndex={0} onKeyDown={handleKeyDown} role="button" aria-label={`Upload ${label}`}>
      <input id={id} type="file" accept={accept} multiple={multiple} onChange={handleChange} hidden />
      <span className="admin-media-icon" aria-hidden="true">+</span>
      <strong>{label}</strong>
      <small>{selectedSummary || description}</small>
    </label>
  );
}

export function PackageCreateForm() {
  const [editingPackage, setEditingPackage] = useState<AdminPackageRecord>();
  const [editLoading, setEditLoading] = useState(false);
  const [initialMedia, setInitialMedia] = useState<AdminPackagePayload["media"]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [travelDetails, setTravelDetails] = useState<PackageTravelDetails>(emptyTravelDetails);
  const [saving, setSaving] = useState<"DRAFT" | "ACTIVE" | null>(null);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const formatSubmitError = (reason: unknown) => {
    if (reason instanceof ApiRequestError) return `${reason.code ?? "API_ERROR"} (HTTP ${reason.status}): ${reason.message}`;
    return reason instanceof Error ? reason.message : "The package could not be saved.";
  };

  useEffect(() => {
    return () => {
      if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
      galleryPreviews.forEach((preview) => {
        if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
      });
    };
  }, [coverPreview, galleryPreviews]);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;
    setEditLoading(true);
    adminPackageService.get(id).then((result) => {
      const item = result.data;
      setEditingPackage(item);
      const details = item.travelDetails ?? emptyTravelDetails();
      setTravelDetails({
        ...details,
        hotelOptions: details.hotelOptions.map((option) => {
          const cleanOption = { ...option };
          delete cleanOption.makkahHotelMapUrl;
          delete cleanOption.madinahHotelMapUrl;
          return { ...cleanOption, roomRates: normalizeHotelRoomRates(option) };
        }),
      });
      const images = item.media.filter((media) => media.type === "IMAGE").map((media) => ({ type: "IMAGE" as const, url: media.url, altText: media.altText ?? undefined, sortOrder: media.sortOrder, isCover: media.isCover }));
      const coverIndex = Math.max(0, images.findIndex((media) => media.isCover));
      const normalizedImages = images.map((media, index) => ({ ...media, isCover: index === coverIndex }));
      setInitialMedia(normalizedImages);
      const cover = normalizedImages[coverIndex];
      setCoverPreview(cover?.url ?? null);
      setGalleryPreviews(normalizedImages.filter((_, index) => index !== coverIndex).map((media) => media.url));
    }).catch((reason) => setError(formatSubmitError(reason))).finally(() => setEditLoading(false));
  }, []);

  const handleCoverSelection = (files: FileList | null) => {
    if (!files || files.length === 0) {
      setCoverFile(null);
      setCoverPreview(null);
      return;
    }

    const file = files[0];
    setCoverFile(file);
    setInitialMedia((current) => current.filter((media) => !media.isCover && media.url !== coverPreview));
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleGallerySelection = (files: FileList | null) => {
    if (!files || files.length === 0) {
      setGalleryFiles([]);
      setGalleryPreviews([]);
      return;
    }

    setGalleryFiles(Array.from(files));
    setInitialMedia((current) => current.filter((media) => media.isCover));
    const previews = Array.from(files).map((file) => URL.createObjectURL(file));
    setGalleryPreviews(previews);
  };

  const removeCover = () => {
    setCoverFile(null);
    setInitialMedia((current) => current.filter((media) => media.url !== coverPreview));
    setCoverPreview(null);
    const input = document.getElementById("cover-image-upload");
    if (input instanceof HTMLInputElement) input.value = "";
  };

  const removeGalleryImage = (index: number) => {
    const removedPreview = galleryPreviews[index];
    setGalleryPreviews((current) => current.filter((_, imageIndex) => imageIndex !== index));
    setInitialMedia((current) => current.filter((media) => media.url !== removedPreview));
    if (galleryFiles.length > 0) setGalleryFiles((current) => current.filter((_, imageIndex) => imageIndex !== index));
    const input = document.getElementById("gallery-upload");
    if (input instanceof HTMLInputElement) input.value = "";
  };

  const updateHotelRoomRate = (hotelIndex: number, audience: "b2c" | "b2b", room: PackageHotelRoomType, value: string) => {
    const amount = value || null;
    setTravelDetails((current) => ({
      ...current,
      hotelOptions: current.hotelOptions.map((option, itemIndex) => {
        if (itemIndex !== hotelIndex) return option;
        const roomRates = option.roomRates ?? emptyHotelAudienceRates();
        return {
          ...option,
          ...(audience === "b2c" ? { [room]: amount } : {}),
          roomRates: {
            ...roomRates,
            [audience]: { ...roomRates[audience], [room]: amount },
          },
        };
      }),
    }));
  };

  const blobToDataUrl = (file: Blob) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("The selected image could not be read."));
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });

  const fileToDataUrl = async (file: File) => {
    if (file.size <= 1_700_000) return blobToDataUrl(file);
    if (file.type === "image/gif") throw new Error("GIF images larger than 1.7 MB cannot be optimized. Use a smaller GIF or convert it to JPG, PNG, or WebP.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG, or WebP image so it can be optimized for upload.");

    const bitmap = await createImageBitmap(file);
    try {
      let scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height), Math.sqrt(1_700_000 / file.size));
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("The selected image could not be optimized by this browser.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        for (const quality of [0.86, 0.76, 0.66, 0.56]) {
          const compressed = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((result) => result ? resolve(result) : reject(new Error("The selected image could not be optimized by this browser.")), "image/webp", quality);
          });
          const dataUrl = await blobToDataUrl(compressed);
          if (dataUrl.length <= maxImageDataUrlLength) return dataUrl;
        }
        scale *= 0.8;
      }
    } finally {
      bitmap.close();
    }

    throw new Error("This image could not be reduced enough to upload. Try a smaller image.");
  };

  const submit = async (status: "DRAFT" | "ACTIVE", form: HTMLFormElement | null) => {
    if (!form) return;
    setSaving(status);
    setMessage(undefined);
    setError(undefined);
    const selectedFiles = [coverFile, ...galleryFiles].filter((file): file is File => file !== null);
    const values = new FormData(form);
    const number = (name: string) => Number(values.get(name) || 0);
    const name = String(values.get("packageName") || "").trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const packageType = String(values.get("packageType") || "UMRAH").toUpperCase() as AdminPackagePayload["packageType"];
    const payload: AdminPackagePayload = {
      slug,
      name,
      packageType,
      destination: String(values.get("destination") || "").trim(),
      durationDays: number("duration"),
      startDate: String(values.get("startDate") || "") || null,
      endDate: String(values.get("endDate") || "") || null,
      daysInMakkah: number("daysInMakkah"),
      daysInMadinah: number("daysInMadinah"),
      makkahHotel: String(values.get("makkahHotel") || "").trim() || null,
      madinahHotel: String(values.get("madinahHotel") || "").trim() || null,
      description: String(values.get("description") || "").trim() || null,
      travelDetails,
      status,
      featured: false,
      currency: String(values.get("currency") || "PKR").toUpperCase(),
      pricing: { b2c: { adult: number("b2cAdultPrice"), child: number("b2cChildPrice"), infant: number("b2cInfantPrice") }, b2b: { adult: number("b2bAdultPrice"), child: number("b2bChildPrice"), infant: number("b2bInfantPrice") } },
      media: initialMedia,
    };
    try {
      if (selectedFiles.length > 0) {
        const uploadedMedia = await Promise.all(selectedFiles.map(async (file) => ({ type: "IMAGE" as const, url: await fileToDataUrl(file), altText: file.name, sortOrder: 0, isCover: file === coverFile })));
        payload.media = [...initialMedia, ...uploadedMedia].map((media, index) => ({ ...media, sortOrder: index }));
      }
      if (new Blob([JSON.stringify(payload)]).size > maxPackageRequestBytes) {
        setError("The package's combined image data is too large to publish. Remove a few gallery images and try again.");
        return;
      }
      if (editingPackage) await adminPackageService.update(editingPackage.id, payload);
      else await adminPackageService.create(payload);
      setMessage(editingPackage ? "Package updated successfully." : status === "ACTIVE" ? "Package published successfully." : "Package saved as draft successfully.");
      setInitialMedia(payload.media);
      form.reset();
      setCoverFile(null);
      setGalleryFiles([]);
      setCoverPreview(payload.media.find((media) => media.isCover)?.url ?? null);
      setGalleryPreviews(payload.media.filter((media) => !media.isCover).map((media) => media.url));
    } catch (reason) {
      setError(formatSubmitError(reason));
    } finally {
      setSaving(null);
    }
  };

  if (editLoading) return <StatusMessage variant="loading" title="Loading package" description="Preparing package details for editing." />;
  const hasHotelRoomRate = travelDetails.hotelOptions.some((option) => hotelRoomTypes.some((room) => (
    [option[room], option.roomRates?.b2c?.[room], option.roomRates?.b2b?.[room]].some((price) => price !== null && price !== undefined && price !== "")
  )));
  return <form key={editingPackage?.id ?? "new"} className="admin-package-create" aria-label={editingPackage ? "Edit package" : "Create new package"} onSubmit={(event) => event.preventDefault()}>
    <Card className="admin-package-section">
      <div className="admin-package-section-heading"><div><p className="eyebrow">Core details</p><h2>Package Information</h2><p>Set the shared information that appears across customer and partner package views.</p></div></div>
      <div className="admin-package-fields">
        <Input label="Package Name" name="packageName" placeholder="e.g. Serenity in the Holy Cities" defaultValue={editingPackage?.name} />
        <SelectField label="Package Type" name="packageType" options={packageTypes} defaultValue={editingPackage?.packageType === "HOLIDAY" ? "Holiday" : editingPackage?.packageType === "TOUR" ? "Tour" : editingPackage ? "Umrah" : ""} />
        <Input label="Destination" name="destination" placeholder="e.g. Makkah and Madinah" defaultValue={editingPackage?.destination} />
        <SelectField label="Package Status" name="packageStatus" options={packageStatuses} defaultValue={editingPackage?.status === "ACTIVE" ? "Published" : editingPackage?.status === "INACTIVE" ? "Archived" : "Draft"} />
        <Input label="Currency" name="currency" defaultValue={editingPackage?.pricing.b2c?.currency ?? editingPackage?.pricing.b2b?.currency ?? "PKR"} maxLength={3} />
        <Input label="Start Date" name="startDate" type="date" defaultValue={editingPackage?.startDate?.slice(0, 10)} />
        <Input label="End Date" name="endDate" type="date" defaultValue={editingPackage?.endDate?.slice(0, 10)} />
        <Input label="Duration (days)" name="duration" type="number" min="1" placeholder="0" defaultValue={editingPackage?.durationDays} />
        <Input label="Days in Makkah" name="daysInMakkah" type="number" min="0" placeholder="0" defaultValue={editingPackage?.daysInMakkah ?? undefined} />
        <Input label="Days in Madinah" name="daysInMadinah" type="number" min="0" placeholder="0" defaultValue={editingPackage?.daysInMadinah ?? undefined} />
        <Input label="Makkah Hotel" name="makkahHotel" placeholder="e.g. Dar Hassan" defaultValue={editingPackage?.makkahHotel ?? ""} />
        <Input label="Madinah Hotel" name="madinahHotel" placeholder="e.g. Al Diyafah Towers" defaultValue={editingPackage?.madinahHotel ?? ""} />
        <label className="ui-field admin-package-description" htmlFor="description"><span>Package Description</span><textarea id="description" name="description" rows={5} placeholder="Describe the experience, inclusions, and who this package is for." defaultValue={editingPackage?.description ?? ""} /></label>
      </div>
    </Card>

    <Card className="admin-package-section">
      <div className="admin-package-section-heading"><div><p className="eyebrow">Travel details</p><h2>Flights, seats &amp; hotel options</h2><p>These details appear when a customer opens package details. Add flight legs and hotel combinations with room-based prices.</p></div></div>
      <div className="admin-package-fields">
        <Input label="Airline" name="packageAirline" placeholder="e.g. Airblue" value={travelDetails.airline ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, airline: event.target.value || null }))} />
        <Input label="Airline logo URL" name="packageAirlineLogoUrl" type="url" placeholder="https://example.com/airline-logo.png" value={travelDetails.airlineLogoUrl ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, airlineLogoUrl: event.target.value || null }))} />
        <Input label="Package / plan code" name="packageCode" placeholder="e.g. 17067" value={travelDetails.packageCode ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, packageCode: event.target.value || null }))} />
        <Input label="Total seats" name="packageTotalSeats" type="number" min="1" placeholder="On request" value={travelDetails.totalSeats ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, totalSeats: event.target.value ? Number(event.target.value) : null }))} />
        <Input label="Available seats" name="packageAvailableSeats" type="number" min="0" placeholder="On request" value={travelDetails.availableSeats ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, availableSeats: event.target.value ? Number(event.target.value) : null }))} />
        <label className="ui-field admin-package-description"><span>Included services (one per line)</span><textarea rows={3} value={travelDetails.includedServices.join("\n")} placeholder={"Visa\nHotel\nTicket\nTransport"} onChange={(event) => setTravelDetails((current) => ({ ...current, includedServices: event.target.value.split(/\r?\n/).map((service) => service.trim()).filter(Boolean) }))} /></label>
      </div>
      <div className="admin-package-section-heading"><div><h3>Flight segments</h3><p>Add outbound and return flights, or any connecting legs.</p></div><Button type="button" variant="outline" onClick={() => setTravelDetails((current) => ({ ...current, flightSegments: [...current.flightSegments, { flightNumber: "", fromCity: "", toCity: "", travelDate: null, departureTime: null, arrivalTime: null }] }))}>Add flight segment</Button></div>
      {travelDetails.flightSegments.map((segment, index) => <section className="admin-rate-panel" key={`flight-${index}`} aria-label={`Flight segment ${index + 1}`}>
        <div className="admin-package-fields">
          <Input label="Flight number" value={segment.flightNumber} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, flightNumber: event.target.value } : item) }))} />
          <Input label="From" value={segment.fromCity} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, fromCity: event.target.value } : item) }))} />
          <Input label="To" value={segment.toCity} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, toCity: event.target.value } : item) }))} />
          <Input label="Travel date" type="date" value={segment.travelDate?.slice(0, 10) ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, travelDate: event.target.value || null } : item) }))} />
          <Input label="Departure time" type="time" value={segment.departureTime ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, departureTime: event.target.value || null } : item) }))} />
          <Input label="Arrival time" type="time" value={segment.arrivalTime ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.map((item, itemIndex) => itemIndex === index ? { ...item, arrivalTime: event.target.value || null } : item) }))} />
        </div>
        <Button type="button" variant="destructive" onClick={() => setTravelDetails((current) => ({ ...current, flightSegments: current.flightSegments.filter((_, itemIndex) => itemIndex !== index) }))}>Remove segment</Button>
      </section>)}
      <div className="admin-package-section-heading"><div><h3>Hotel combinations &amp; room rates</h3><p>Set separate B2C and B2B sharing, quint, quad, triple, and double rates for each hotel option.</p></div><Button type="button" variant="outline" onClick={() => setTravelDetails((current) => ({ ...current, hotelOptions: [...current.hotelOptions, { code: null, makkahHotel: null, madinahHotel: null, sharing: null, quint: null, quad: null, triple: null, double: null, roomRates: emptyHotelAudienceRates() }] }))}>Add hotel option</Button></div>
      {travelDetails.hotelOptions.map((option, index) => <section className="admin-rate-panel" key={`hotel-${index}`} aria-label={`Hotel option ${index + 1}`}>
        <div className="admin-package-fields">
          <Input label="Plan code" value={option.code ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, code: event.target.value || null } : item) }))} />
          <Input label="Makkah hotel" value={option.makkahHotel ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, makkahHotel: event.target.value || null } : item) }))} />
          <Input label="Madinah hotel" value={option.madinahHotel ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, madinahHotel: event.target.value || null } : item) }))} />
        </div>
        <div className="admin-hotel-audience-rates">
          {(["b2c", "b2b"] as const).map((audience) => <section className={`admin-hotel-audience-rate admin-hotel-audience-rate-${audience}`} key={audience} aria-label={`${audience.toUpperCase()} hotel room prices`}>
            <div><p className="eyebrow">{audience.toUpperCase()}</p><h4>{audience === "b2c" ? "Customer rates" : "Partner / Agent rates"}</h4></div>
            <div className="admin-package-fields">
              {hotelRoomTypes.map((room) => <Input key={room} label={`${room[0]?.toUpperCase()}${room.slice(1)} room price`} type="number" min="0" value={option.roomRates?.[audience]?.[room] ?? ""} onChange={(event) => updateHotelRoomRate(index, audience, room, event.target.value)} />)}
            </div>
          </section>)}
        </div>
        <Button type="button" variant="destructive" onClick={() => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.filter((_, itemIndex) => itemIndex !== index) }))}>Remove hotel option</Button>
      </section>)}
      <div hidden={!hasHotelRoomRate}>
        <div className="admin-package-section-heading"><div><p className="eyebrow">Commercial setup</p><h3>Pricing &amp; Partner Rates</h3><p>Set customer and partner prices after adding at least one hotel room rate.</p></div></div>
        <div className="admin-pricing-grid">
          <section className="admin-rate-panel" aria-labelledby="b2c-heading"><div><p className="eyebrow">B2C</p><h3 id="b2c-heading">Regular Customer</h3></div><PriceField label="Adult Price" name="b2cAdultPrice" defaultValue={editingPackage?.pricing.b2c?.adult} /><PriceField label="Child Price" name="b2cChildPrice" defaultValue={editingPackage?.pricing.b2c?.child} /><PriceField label="Infant Price" name="b2cInfantPrice" defaultValue={editingPackage?.pricing.b2c?.infant} /></section>
          <section className="admin-rate-panel admin-rate-panel-partner" aria-labelledby="b2b-heading"><div><p className="eyebrow">B2B</p><h3 id="b2b-heading">Partner / Agent</h3></div><PriceField label="Adult Price" name="b2bAdultPrice" defaultValue={editingPackage?.pricing.b2b?.adult} /><PriceField label="Child Price" name="b2bChildPrice" defaultValue={editingPackage?.pricing.b2b?.child} /><PriceField label="Infant Price" name="b2bInfantPrice" defaultValue={editingPackage?.pricing.b2b?.infant} /></section>
        </div>
      </div>
    </Card>

    <Card className="admin-package-section">
      <div className="admin-package-section-heading"><div><p className="eyebrow">Visual assets</p><h2>Package Media</h2><p>Selected images are saved with this package for the local catalog.</p></div></div>
      <div className="admin-package-media-grid">
        <div className="admin-media-upload">
          <UploadTile id="cover-image-upload" label="Cover Image" description="Upload cover image" selectedSummary={coverFile?.name ?? (coverPreview ? "Cover image added" : "")} accept="image/*" onFilesSelected={handleCoverSelection} />
          {coverPreview ? <><img src={coverPreview} alt="Cover preview" className="admin-media-preview" /><Button type="button" variant="destructive" onClick={removeCover}>Remove cover image</Button></> : null}
        </div>
        <div className="admin-media-upload">
          <UploadTile id="gallery-upload" label="Gallery" description="Add gallery images" selectedSummary={galleryFiles.length > 0 ? `${galleryFiles.length} image${galleryFiles.length === 1 ? "" : "s"} added` : galleryPreviews.length > 0 ? `${galleryPreviews.length} saved image${galleryPreviews.length === 1 ? "" : "s"}` : ""} accept="image/*" multiple onFilesSelected={handleGallerySelection} />
          {galleryPreviews.length > 0 ? <div className="admin-gallery-preview-grid">{galleryPreviews.map((preview, index) => <div key={`${preview}-${index}`} className="admin-gallery-preview-item"><img src={preview} alt={`Gallery preview ${index + 1}`} className="admin-media-preview admin-gallery-preview" /><Button type="button" variant="destructive" onClick={() => removeGalleryImage(index)} aria-label={`Remove gallery image ${index + 1}`}>Remove</Button></div>)}</div> : null}
        </div>
      </div>
    </Card>

    {message ? <p className="admin-form-success" role="status">{message}</p> : null}{error ? <p className="auth-error" role="alert">{error}</p> : null}<div className="admin-package-actions"><Button as="a" href="/admin/packages" variant="outline">Cancel</Button><Button type="button" variant="secondary" onClick={(event) => void submit("DRAFT", event.currentTarget.form)} disabled={saving !== null}>{saving === "DRAFT" ? "Saving..." : editingPackage ? "Update Draft" : "Save Draft"}</Button><Button type="button" onClick={(event) => void submit("ACTIVE", event.currentTarget.form)} disabled={saving !== null}>{saving === "ACTIVE" ? "Publishing..." : editingPackage ? "Update & Publish" : "Publish"}</Button></div>
  </form>;
}
