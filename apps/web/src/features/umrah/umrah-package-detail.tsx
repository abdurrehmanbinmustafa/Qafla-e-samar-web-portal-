"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";
import { ApiRequestError } from "@/services/auth-service";
import { umrahPackageService, type PackageBooking } from "@/services/umrah-service";
import { useAuth } from "@/features/auth/auth-context";
import type { UmrahPackage } from "@/types/umrah";

type Props = { slug: string; bookNow?: boolean };
type FormValues = { name: string; email: string; phone: string; date: string; adults: string; children: string; infants: string; notes: string; consent: boolean; passportNumber: string; documentsReady: boolean };
const initialForm: FormValues = { name: "", email: "", phone: "", date: "", adults: "1", children: "0", infants: "0", notes: "", consent: false, passportNumber: "", documentsReady: false };

export function UmrahPackageDetail({ slug, bookNow = false }: Props) {
  const { user, loading: authLoading, setUser } = useAuth();
  const [pkg, setPkg] = useState<UmrahPackage>();
  const [loading, setLoading] = useState(true);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [loadError, setLoadError] = useState<string>();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState(false);
  const [booking, setBooking] = useState<PackageBooking>();
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string>();
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setRequiresSignIn(true);
      setLoading(false);
      return;
    }

    let active = true;
    setRequiresSignIn(false);
    setLoadError(undefined);
    setLoading(true);
    umrahPackageService.getBySlug(slug, user.role === "PARTNER" ? "PARTNER" : "CUSTOMER")
      .then((value) => {
        if (!active) return;
        setPkg(value);
        setForm((current) => ({ ...current, name: user.name, email: user.email, phone: user.phone ?? "" }));
      })
      .catch((reason) => {
        if (!active) return;
        if (reason instanceof ApiRequestError && reason.status === 401) {
          setUser(undefined);
          setRequiresSignIn(true);
        } else {
          setLoadError(reason instanceof Error ? reason.message : "Package details could not be loaded.");
        }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [authLoading, slug, user, setUser]);
  if (loading) return <main className="page-content"><StatusMessage variant="loading" title="Loading package details" description="Preparing the package overview and request form." /></main>;
  if (requiresSignIn) { const returnTo = bookNow ? `/umrah/${slug}/book` : `/umrah/${slug}`; return <main className="page-content"><StatusMessage variant="empty" title="Sign in to view this package" description="Your session has expired or you are not signed in. Choose customer or partner access to continue." action={<div className="details-actions"><Button as="a" href={`/login?returnTo=${encodeURIComponent(returnTo)}`}>Customer sign in</Button><Button as="a" href={`/partner/login?returnTo=${encodeURIComponent(returnTo)}`} variant="outline">B2B sign in</Button></div>} /></main>; }
  if (loadError) return <main className="page-content"><StatusMessage variant="error" title="Package unavailable" description={loadError} action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} /></main>;
  if (!pkg) return <main className="page-content"><StatusMessage variant="error" title="Package not found" description="This Umrah package is not available in the current preview." action={<Button as="a" href="/umrah">Return to packages</Button>} /></main>;
  if (booking) return <main className="page-content umrah-confirmation"><p className="eyebrow">Inquiry booked</p><h1>Your inquiry is booked!</h1><p>Your booking reference is <strong>{booking.id}</strong>. Status: <strong>{booking.status}</strong>.</p><p>{booking.currency} {booking.totalAmount ?? "Price pending"} · {booking.passengerCount} traveler{booking.passengerCount === 1 ? "" : "s"}</p><p>Our team will be notified shortly. Thank you for choosing us.</p><Button as="a" href="/account" variant="outline">View account</Button> <Button as="a" href="/umrah" variant="outline">Return to packages</Button></main>;

  const update = (field: keyof FormValues, value: string | boolean) => setForm((current) => ({ ...current, [field]: value }));
  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!/^\+?[0-9\s-]{7,}$/.test(form.phone)) next.phone = "Enter a valid phone number.";
    if (!form.date) next.date = "Choose a preferred travel date.";
    const adultCount = Number(form.adults);
    const childCount = Number(form.children);
    const infantCount = Number(form.infants);
    if (!Number.isInteger(adultCount) || adultCount < 1) next.adults = "Enter at least one adult.";
    if (!Number.isInteger(childCount) || childCount < 0) next.children = "Enter a valid child count.";
    if (!Number.isInteger(infantCount) || infantCount < 0) next.infants = "Enter a valid infant count.";
    if (adultCount + childCount + infantCount > 30) next.passengers = "A booking can include up to 30 travelers.";
    if (pkg.requiresPassport && form.passportNumber.trim().length < 6) next.passportNumber = "Enter the passport number for this request.";
    if (pkg.requiresPassport && !form.documentsReady) next.documentsReady = "Confirm the required travel documents are ready to share.";
    if (!form.consent) next.consent = "Confirm the request details before continuing.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const review = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (validate()) setReviewing(true); };
  const submit = async () => {
    setSubmitting(true);
    setBookingError(undefined);
    try {
      const nameParts = form.name.trim().split(/\s+/);
      const firstName = nameParts[0] ?? "Traveler";
      const lastName = nameParts.slice(1).join(" ") || "Traveler";
      const passengers = [
        ...Array.from({ length: Number(form.adults) }, (_, index) => ({ type: "ADULT" as const, firstName: index === 0 ? firstName : `Adult ${index + 1}`, lastName: index === 0 ? lastName : "Traveler" })),
        ...Array.from({ length: Number(form.children) }, (_, index) => ({ type: "CHILD" as const, firstName: `Child ${index + 1}`, lastName: "Traveler" })),
        ...Array.from({ length: Number(form.infants) }, (_, index) => ({ type: "INFANT" as const, firstName: `Infant ${index + 1}`, lastName: "Traveler" })),
      ];
      const result = await umrahPackageService.bookPackage(pkg.id, { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() }, passengers, `Travel date: ${form.date}${form.notes.trim() ? `\n${form.notes.trim()}` : ""}`);
      setBooking(result);
    } catch (reason) {
      setBookingError(reason instanceof ApiRequestError ? `${reason.code ?? "API_ERROR"} (HTTP ${reason.status}): ${reason.message}` : reason instanceof Error ? reason.message : "The package booking could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  };
  const adults = Math.max(0, Number(form.adults) || 0);
  const children = Math.max(0, Number(form.children) || 0);
  const infants = Math.max(0, Number(form.infants) || 0);
  const travelerCount = adults + children + infants;
  const estimate = adults * pkg.price + children * pkg.childPrice + infants * pkg.infantPrice;
  const travelDetails = pkg.travelDetails;
  const hasTravelDetails = travelDetails && (travelDetails.airline || travelDetails.packageCode || travelDetails.includedServices.length > 0 || travelDetails.totalSeats !== null || travelDetails.availableSeats !== null || travelDetails.flightSegments.length > 0 || travelDetails.hotelOptions.length > 0);
  const field = (name: keyof FormValues, value: string | boolean) => update(name, value);

  const requestCard = <Card id="request" className="umrah-request-card"><p className="eyebrow">{user?.role === "PARTNER" ? "Partner package booking" : "Umrah package booking"}</p><h2>Passenger details &amp; price</h2><form onSubmit={review} noValidate>
    <Input label="Full name" name="name" value={form.name} error={errors.name} onChange={(event) => field("name", event.target.value)} />
    <Input label="Email address" name="email" type="email" value={form.email} error={errors.email} onChange={(event) => field("email", event.target.value)} />
    <Input label="Phone / WhatsApp" name="phone" type="tel" value={form.phone} error={errors.phone} onChange={(event) => field("phone", event.target.value)} />
    <Input label="Preferred travel date" name="date" type="date" value={form.date} error={errors.date} onChange={(event) => field("date", event.target.value)} />
    <div className="umrah-number-fields"><Input label="Adults" name="adults" type="number" min="1" value={form.adults} error={errors.adults} onChange={(event) => field("adults", event.target.value)} /><Input label="Children" name="children" type="number" min="0" value={form.children} error={errors.children} onChange={(event) => field("children", event.target.value)} /><Input label="Infants" name="infants" type="number" min="0" value={form.infants} error={errors.infants} onChange={(event) => field("infants", event.target.value)} /></div>{errors.passengers ? <small className="booking-error">{errors.passengers}</small> : null}
    <div className="umrah-price-table-wrap"><table className="umrah-price-table"><thead><tr><th>Passengers</th><th>Price / seat</th><th>Count</th><th>Estimated total</th></tr></thead><tbody><tr><th>Adults</th><td>{pkg.currency} {pkg.price.toLocaleString()}</td><td>{adults}</td><td>{pkg.currency} {(adults * pkg.price).toLocaleString()}</td></tr><tr><th>Children</th><td>{pkg.currency} {pkg.childPrice.toLocaleString()}</td><td>{children}</td><td>{pkg.currency} {(children * pkg.childPrice).toLocaleString()}</td></tr><tr><th>Infants</th><td>{pkg.currency} {pkg.infantPrice.toLocaleString()}</td><td>{infants}</td><td>{pkg.currency} {(infants * pkg.infantPrice).toLocaleString()}</td></tr></tbody><tfoot><tr><th colSpan={2}>Total seats: {travelerCount}</th><th colSpan={2}>{pkg.currency} {estimate.toLocaleString()}</th></tr></tfoot></table></div>
    <p className="umrah-note">{user?.role === "PARTNER" ? "Partner (B2B) rates" : "Customer rates"} shown. This is an estimate; the server confirms the final booking amount.</p>
    {pkg.requiresPassport ? <><Input label="Passport number" name="passportNumber" value={form.passportNumber} error={errors.passportNumber} onChange={(event) => field("passportNumber", event.target.value)} /><label className="booking-consent"><input type="checkbox" checked={form.documentsReady} onChange={(event) => field("documentsReady", event.target.checked)} /><span>My passport and document details are ready to share with the travel team.</span></label>{errors.documentsReady ? <small className="booking-error">{errors.documentsReady}</small> : null}</> : null}
    <label className="ui-field"><span>Special requests</span><textarea rows={4} value={form.notes} onChange={(event) => field("notes", event.target.value)} /></label>
    <label className="booking-consent"><input type="checkbox" checked={form.consent} onChange={(event) => field("consent", event.target.checked)} /><span>I confirm these traveler details and understand this creates a pending package booking request, not an online payment.</span></label>
    {errors.consent ? <small className="booking-error">{errors.consent}</small> : null}{bookingError ? <p className="auth-error" role="alert">{bookingError}</p> : null}<Button type="submit">Review booking</Button>
  </form></Card>;
    const reviewCard = <Card id="request" className="umrah-request-card"><p className="eyebrow">Review booking</p><h2>Check your details</h2><dl className="umrah-review-list"><div><dt>Package</dt><dd>{pkg.name}</dd></div><div><dt>Traveler</dt><dd>{form.name} · {travelerCount} traveler{travelerCount === 1 ? "" : "s"} ({adults} adults, {children} children, {infants} infants)</dd></div><div><dt>Contact</dt><dd>{form.email}<br />{form.phone}</dd></div><div><dt>Travel date</dt><dd>{form.date}</dd></div>{pkg.requiresPassport ? <div><dt>Passport</dt><dd>{form.passportNumber || "Not provided yet"}</dd></div> : null}<div><dt>Estimated total</dt><dd>{pkg.currency} {estimate.toLocaleString()}</dd></div></dl><p className="umrah-note">The backend will confirm the final price and save this request for the admin team.</p><div className="details-actions"><Button type="button" variant="outline" onClick={() => setReviewing(false)}>Edit details</Button><Button type="button" disabled={submitting} onClick={submit}>{submitting ? "Submitting..." : "Confirm & book"}</Button></div></Card>;

  return <main className="page-content umrah-detail-page"><Button as="a" href="/umrah" variant="ghost">← Back to packages</Button><div className="umrah-detail-hero"><div><div className="umrah-gallery-main" style={{ backgroundImage: `url(${pkg.gallery[activeImage]})` }} role="img" aria-label={`${pkg.name} gallery image ${activeImage + 1}`} /><div className="umrah-gallery-thumbs">{pkg.gallery.map((image, index) => <button type="button" key={image} className={index === activeImage ? "umrah-gallery-thumb umrah-gallery-thumb-active" : "umrah-gallery-thumb"} aria-label={`Show gallery image ${index + 1}`} onClick={() => setActiveImage(index)}><span style={{ backgroundImage: `url(${image})` }} /></button>)}</div></div><div><p className="eyebrow">{pkg.category} Umrah package</p><h1>{pkg.name}</h1><p>{pkg.overview}</p><strong className="umrah-detail-price">From {pkg.currency} {pkg.price.toLocaleString()}</strong><div className="umrah-detail-meta"><span>{pkg.duration} days</span><span>{pkg.hotelCategory}</span><span>{pkg.availability.replace("_", " ")}</span></div>{bookNow ? null : <Button as="a" href={`/umrah/${pkg.slug}/book`}>Book this package</Button>}</div></div>
    {hasTravelDetails ? <section className="umrah-package-travel-details" aria-labelledby="package-travel-details-title">
      <div className="umrah-package-travel-heading"><div><p className="eyebrow">Flight &amp; stay options</p><h2 id="package-travel-details-title">Package details</h2></div><div>{travelDetails.airlineLogoUrl ? <Image src={travelDetails.airlineLogoUrl} alt={`${travelDetails.airline ?? "Airline"} logo`} className="umrah-package-airline-logo" width={80} height={40} unoptimized /> : null}{travelDetails.airline ? <strong>{travelDetails.airline}</strong> : null}{travelDetails.packageCode ? <span>Plan {travelDetails.packageCode}</span> : null}</div></div>
      {travelDetails.includedServices.length || travelDetails.totalSeats !== null || travelDetails.availableSeats !== null ? <div className="umrah-package-travel-summary">{travelDetails.totalSeats !== null || travelDetails.availableSeats !== null ? <p><strong>Packages</strong><span>Total: {travelDetails.totalSeats ?? "On request"} · Available: {travelDetails.availableSeats ?? "On request"}</span></p> : null}{travelDetails.includedServices.length ? <p><strong>Included</strong><span>{travelDetails.includedServices.join(", ")}</span></p> : null}</div> : null}
      {travelDetails.flightSegments.length ? <div className="umrah-package-details-table-wrap"><table className="umrah-package-details-table"><thead><tr><th>Flight details</th><th>Route</th><th>Travel date</th><th>Departure</th><th>Arrival</th></tr></thead><tbody>{travelDetails.flightSegments.map((flight, index) => <tr key={`${flight.flightNumber}-${index}`}><td>{flight.flightNumber}</td><td>{flight.fromCity} → {flight.toCity}</td><td>{flight.travelDate ? new Date(flight.travelDate).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) : "On request"}</td><td>{flight.departureTime ?? "Time TBA"}</td><td>{flight.arrivalTime ?? "Time TBA"}</td></tr>)}</tbody></table></div> : null}
      {travelDetails.hotelOptions.length ? <><p className="eyebrow">{user?.role === "PARTNER" ? "B2B" : "B2C"} hotel rates</p><div className="umrah-package-details-table-wrap"><table className="umrah-package-details-table"><thead><tr><th>Package / hotels</th><th>Makkah Hotel</th><th>Madinah Hotel</th><th>Sharing</th><th>Quint</th><th>Quad</th><th>Triple</th><th>Double</th></tr></thead><tbody>{travelDetails.hotelOptions.map((option, index) => <tr key={`${option.code ?? "hotel"}-${index}`}><td>{option.code || `${pkg.duration} nights`}</td><td>{option.makkahHotel || pkg.makkahHotel || "On request"}</td><td>{option.madinahHotel || pkg.madinahHotel || "On request"}</td>{(["sharing", "quint", "quad", "triple", "double"] as const).map((room) => { const price = option.roomRates ? option.roomRates[user?.role === "PARTNER" ? "b2b" : "b2c"]?.[room] ?? null : option[room]; return <td key={room}>{price === null ? "Not offered" : `${pkg.currency} ${Number(price).toLocaleString()}`}</td>; })}</tr>)}</tbody></table></div></> : null}
    </section> : null}
    {bookNow ? <section className="umrah-booking-step"><div><p className="eyebrow">Secure booking request · {user?.role === "PARTNER" ? "Partner rate" : "Customer rate"}</p><h2>Passenger details &amp; pricing</h2><p>{pkg.name} · {pkg.duration} days · {pkg.destination}</p><p><strong>Makkah hotel:</strong> {pkg.makkahHotel || "Hotel on request"} · <strong>Madinah hotel:</strong> {pkg.madinahHotel || "Hotel on request"}</p></div>{reviewing ? reviewCard : requestCard}</section> : <div className="umrah-detail-grid"><div className="umrah-detail-copy"><Card><h2>Stay and services</h2><p><strong>Makkah:</strong> {pkg.makkahHotel || "Hotel on request"}</p><p><strong>Madinah:</strong> {pkg.madinahHotel || "Hotel on request"}</p><p><strong>Transport:</strong> {pkg.transport ? "Included" : "Available on request"}</p><p><strong>Visa:</strong> {pkg.visa ? "Assistance included" : "Not included"}</p></Card><Card><h2>Departure and travel</h2><p><strong>Departure city:</strong> {pkg.departureCity}</p><p><strong>Departure window:</strong> {pkg.departureWindow}</p><p><strong>Travel note:</strong> {pkg.travelNotes}</p>{pkg.requiresPassport ? <p><strong>Required documents:</strong> Passport number and document-ready confirmation before final review.</p> : <p><strong>Documentation:</strong> No passport details are required for this package at the request stage.</p>}</Card><Card><h2>Inclusions</h2><ul>{pkg.inclusions.map((item) => <li key={item}>{item}</li>)}</ul><h2>Exclusions</h2><ul>{pkg.exclusions.map((item) => <li key={item}>{item}</li>)}</ul></Card><Card><h2>Suggested itinerary</h2><ol>{pkg.itinerary.map((item) => <li key={item}>{item}</li>)}</ol><p className="umrah-note">{pkg.notes}</p></Card></div>{reviewing ? reviewCard : requestCard}</div>}</main>;
}
