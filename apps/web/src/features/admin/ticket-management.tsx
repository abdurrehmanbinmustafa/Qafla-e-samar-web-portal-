"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { useAuth } from "@/features/auth/auth-context";
import { adminTicketService, type AdminTicketRecord, type TicketHotelOption, type TicketTravelDetails } from "@/services/admin-ticket-service";
import { ApiRequestError } from "@/services/auth-service";

const formatTicketError = (reason: unknown, fallback: string) => {
  if (reason instanceof ApiRequestError) return `${reason.code ?? "API_ERROR"} (HTTP ${reason.status}): ${reason.message}`;
  return reason instanceof Error ? reason.message : fallback;
};

const emptyHotelOption = (): TicketHotelOption => ({
  code: null,
  makkahHotel: null,
  makkahHotelMapUrl: null,
  madinahHotel: null,
  madinahHotelMapUrl: null,
  sharing: null,
  quint: null,
  quad: null,
  triple: null,
  double: null,
});

const emptyTravelDetails = (): TicketTravelDetails => ({ airlineLogoUrl: null, includedServices: [], hotelOptions: [emptyHotelOption()] });

export function TicketManagement() {
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState<AdminTicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [sessionExpired, setSessionExpired] = useState(false);
  const [editingTicket, setEditingTicket] = useState<AdminTicketRecord>();
  const [category, setCategory] = useState<AdminTicketRecord["category"]>("ONE_WAY_GROUP");
  const [travelDetails, setTravelDetails] = useState<TicketTravelDetails>(emptyTravelDetails);
  const requiresUmrahDetails = category !== "ONE_WAY_GROUP";
  const isUmrahPackage = category === "UMRAH_PACKAGE";

  useEffect(() => {
    if (authLoading || !user || (user.role !== "ADMIN" && user.role !== "STAFF")) return;
    let active = true;
    adminTicketService.list()
      .then((result) => { if (active) setTickets(result.data); })
      .catch((reason) => {
        if (!active) return;
        if (reason instanceof ApiRequestError && reason.status === 401) {
          setSessionExpired(true);
          return;
        }
        setError(formatTicketError(reason, "Tickets could not be loaded."));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authLoading, user]);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const fromCity = String(values.get("fromCity") ?? "").trim();
    const toCity = String(values.get("toCity") ?? "").trim();
    const flightName = String(values.get("flightName") ?? "").trim();
    const flightNumber = String(values.get("flightNumber") ?? "").trim();
    const planNumber = String(values.get("planNumber") ?? "").trim();
    const travelDate = String(values.get("travelDate") ?? "").trim();
    const departureTime = String(values.get("departureTime") ?? "").trim();
    const arrivalTime = String(values.get("arrivalTime") ?? "").trim();
    const returnFlightNumber = String(values.get("returnFlightNumber") ?? "").trim();
    const returnTravelDate = String(values.get("returnTravelDate") ?? "").trim();
    const returnDepartureTime = String(values.get("returnDepartureTime") ?? "").trim();
    const returnArrivalTime = String(values.get("returnArrivalTime") ?? "").trim();
    const durationDays = Number(values.get("durationDays") ?? 0);
    const baggageAllowance = String(values.get("baggageAllowance") ?? "").trim();
    const totalSeats = Number(values.get("totalSeats") ?? 0);
    const availableSeats = Number(values.get("availableSeats") ?? 0);
    const currency = String(values.get("currency") ?? "PKR").toUpperCase();
    const b2cPrice = Number(values.get("b2cPrice") ?? 0);
    const b2bPrice = Number(values.get("b2bPrice") ?? 0);
    const status = String(values.get("status") ?? "ACTIVE") as "ACTIVE" | "INACTIVE";

    if (!fromCity || !toCity || !flightName || !flightNumber || !planNumber || !travelDate) {
      setError("All ticket fields are required.");
      return;
    }

    if (!Number.isFinite(b2cPrice) || b2cPrice < 0 || !Number.isFinite(b2bPrice) || b2bPrice < 0) {
      setError("Both customer and partner prices must be valid non-negative numbers.");
      return;
    }
    if (requiresUmrahDetails && (!returnFlightNumber || !returnTravelDate || !departureTime || !arrivalTime || !returnDepartureTime || !returnArrivalTime || !Number.isInteger(durationDays) || durationDays < 1 || !baggageAllowance || !Number.isInteger(totalSeats) || totalSeats < 1 || !Number.isInteger(availableSeats) || availableSeats < 0 || availableSeats > totalSeats)) {
      setError(`${category === "UMRAH_GROUP" ? "Umrah group" : "Umrah package"} flights require return flight/date, all sector times, duration, baggage allowance, and valid total/available seat counts.`);
      return;
    }
    if (isUmrahPackage && (travelDetails.hotelOptions.length === 0 || travelDetails.hotelOptions.some((option) => [option.sharing, option.quint, option.quad, option.triple, option.double].every((price) => price === null || price === "")))) {
      setError("Umrah packages need at least one hotel option with one or more room prices.");
      return;
    }

    setSaving(true);
    setError(undefined);

    try {
      const payload = {
        category,
        fromCity,
        toCity,
        flightName,
        flightNumber,
        travelDate,
        departureTime: departureTime || undefined,
        arrivalTime: arrivalTime || undefined,
        returnFlightNumber: returnFlightNumber || undefined,
        returnTravelDate: returnTravelDate || undefined,
        returnDepartureTime: returnDepartureTime || undefined,
        returnArrivalTime: returnArrivalTime || undefined,
        durationDays: durationDays || undefined,
        baggageAllowance: baggageAllowance || undefined,
        totalSeats: totalSeats || undefined,
        availableSeats: requiresUmrahDetails ? availableSeats : undefined,
        planNumber,
        currency,
        b2cPrice,
        b2bPrice,
        ...(isUmrahPackage ? { travelDetails } : {}),
        status,
      };
      const result = editingTicket
        ? await adminTicketService.update(editingTicket.id, payload)
        : await adminTicketService.create(payload);
      setTickets((current) => editingTicket
        ? current.map((ticket) => ticket.id === result.data.id ? result.data : ticket)
        : [result.data, ...current]);
      form.reset();
      setEditingTicket(undefined);
      setCategory("ONE_WAY_GROUP");
      setTravelDetails(emptyTravelDetails());
    } catch (reason) {
      setError(formatTicketError(reason, "Ticket could not be created."));
    } finally {
      setSaving(false);
    }
  };

  const edit = (ticket: AdminTicketRecord) => {
    setEditingTicket(ticket);
    setCategory(ticket.category);
    setTravelDetails(ticket.travelDetails ?? emptyTravelDetails());
    setError(undefined);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingTicket(undefined);
    setCategory("ONE_WAY_GROUP");
    setTravelDetails(emptyTravelDetails());
    setError(undefined);
  };

  const remove = async (ticket: AdminTicketRecord) => {
    if (!window.confirm(`Delete ticket for ${ticket.flightName} (${ticket.fromCity} → ${ticket.toCity})?`)) return;
    setError(undefined);

    try {
      await adminTicketService.delete(ticket.id);
      setTickets((current) => current.filter((item) => item.id !== ticket.id));
    } catch (reason) {
      setError(formatTicketError(reason, "The ticket could not be deleted."));
    }
  };

  const setTicketStatus = async (ticket: AdminTicketRecord, nextStatus: "ACTIVE" | "INACTIVE") => {
    setError(undefined);

    try {
      const updated = await adminTicketService.update(ticket.id, { status: nextStatus });
      setTickets((current) => current.map((item) => item.id === ticket.id ? updated.data : item));
    } catch (reason) {
      setError(formatTicketError(reason, "The ticket status could not be updated."));
    }
  };

  if (authLoading) return <StatusMessage variant="loading" title="Checking admin session" description="Verifying your access before loading ticket records." />;
  if (!user) return <StatusMessage variant="empty" title="Sign in to manage tickets" description="Your admin session is missing or has expired." action={<Button as="a" href="/login?returnTo=%2Fadmin%2Ftickets">Admin sign in</Button>} />;
  if (user.role !== "ADMIN" && user.role !== "STAFF") return <StatusMessage variant="error" title="Admin access required" description="Your account does not have permission to manage ticket records." />;
  if (sessionExpired) return <StatusMessage variant="error" title="Admin session expired" description="Sign in again to load and manage ticket records." action={<Button as="a" href="/login?returnTo=%2Fadmin%2Ftickets">Sign in again</Button>} />;
  if (loading) return <StatusMessage variant="loading" title="Loading ticket records" description="Preparing manual ticketing data." />;

  return <div className="admin-hotels-page">
    <Card>
      <div className="admin-panel-heading">
        <div>
          <p className="eyebrow">Manual ticketing</p>
          <h2>{editingTicket ? "Edit ticket" : "Add ticket"}</h2>
        </div>
      </div>

      <form key={editingTicket?.id ?? "new"} className="admin-package-fields" onSubmit={create}>
        <label className="ui-field"><span>Flight section</span><select name="category" value={category} onChange={(event) => { const next = event.target.value as AdminTicketRecord["category"]; setCategory(next); if (next === "UMRAH_PACKAGE" && travelDetails.hotelOptions.length === 0) setTravelDetails(emptyTravelDetails()); }}><option value="ONE_WAY_GROUP">One Way Groups</option><option value="UMRAH_GROUP">Umrah Group</option><option value="UMRAH_PACKAGE">Umrah Packages</option></select></label>
        <label className="ui-field"><span>From city</span><input name="fromCity" placeholder="Lahore" defaultValue={editingTicket?.fromCity} required /></label>
        <label className="ui-field"><span>To city</span><input name="toCity" placeholder="Jeddah" defaultValue={editingTicket?.toCity} required /></label>
        <label className="ui-field"><span>Flight name</span><input name="flightName" placeholder="Saudi Airlines" defaultValue={editingTicket?.flightName} required /></label>
        <label className="ui-field"><span>Flight number</span><input name="flightNumber" placeholder="SV 401" defaultValue={editingTicket?.flightNumber} required /></label>
        <label className="ui-field"><span>Travel date</span><input name="travelDate" type="date" defaultValue={editingTicket?.travelDate.slice(0, 10)} required /></label>
        <label className="ui-field"><span>Departure time{requiresUmrahDetails ? " *" : ""}</span><input name="departureTime" type="time" defaultValue={editingTicket?.departureTime ?? ""} required={requiresUmrahDetails} /></label>
        <label className="ui-field"><span>Arrival time{requiresUmrahDetails ? " *" : ""}</span><input name="arrivalTime" type="time" defaultValue={editingTicket?.arrivalTime ?? ""} required={requiresUmrahDetails} /></label>
        {requiresUmrahDetails ? <>
          <label className="ui-field"><span>Return flight number</span><input name="returnFlightNumber" placeholder="SV 722" defaultValue={editingTicket?.returnFlightNumber ?? ""} required /></label>
          <label className="ui-field"><span>Return date</span><input name="returnTravelDate" type="date" defaultValue={editingTicket?.returnTravelDate?.slice(0, 10)} required /></label>
          <label className="ui-field"><span>Return departure time</span><input name="returnDepartureTime" type="time" defaultValue={editingTicket?.returnDepartureTime ?? ""} required /></label>
          <label className="ui-field"><span>Return arrival time</span><input name="returnArrivalTime" type="time" defaultValue={editingTicket?.returnArrivalTime ?? ""} required /></label>
          <label className="ui-field"><span>Duration in days</span><input name="durationDays" type="number" min="1" defaultValue={editingTicket?.durationDays ?? ""} required /></label>
          <label className="ui-field"><span>Baggage allowance</span><input name="baggageAllowance" placeholder="1PC 23KG + 7KG hand carry" defaultValue={editingTicket?.baggageAllowance ?? ""} required /></label>
          <label className="ui-field"><span>Total seats</span><input name="totalSeats" type="number" min="1" defaultValue={editingTicket?.totalSeats ?? ""} required /></label>
          <label className="ui-field"><span>Available seats</span><input name="availableSeats" type="number" min="0" defaultValue={editingTicket?.availableSeats ?? ""} required /></label>
        </> : null}
        {isUmrahPackage ? <div className="admin-package-description admin-package-section">
          <div className="admin-package-section-heading"><p className="eyebrow">Umrah package details</p><h3>Hotels, room rates &amp; inclusions</h3><p>Add the accommodation combinations and room-based prices shown in the Umrah Packages flight section. At least one room price is required for every hotel option.</p></div>
          <label className="ui-field"><span>Airline logo URL</span><input type="url" placeholder="https://example.com/airline-logo.png" value={travelDetails.airlineLogoUrl ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, airlineLogoUrl: event.target.value || null }))} /></label>
          <label className="ui-field"><span>Included services (one per line)</span><textarea rows={3} placeholder={"Visa\nHotel\nTicket\nTransport"} value={travelDetails.includedServices.join("\n")} onChange={(event) => setTravelDetails((current) => ({ ...current, includedServices: event.target.value.split(/\r?\n/).map((service) => service.trim()).filter(Boolean) }))} /></label>
          <div className="admin-package-section-heading"><h4>Hotel options</h4><Button type="button" variant="outline" onClick={() => setTravelDetails((current) => ({ ...current, hotelOptions: [...current.hotelOptions, emptyHotelOption()] }))}>Add hotel option</Button></div>
          {travelDetails.hotelOptions.map((option, index) => <section key={`ticket-hotel-${index}`} className="admin-rate-panel" aria-label={`Hotel option ${index + 1}`}>
            <div className="admin-package-fields">
              <label className="ui-field"><span>Package / hotel code</span><input value={option.code ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, code: event.target.value || null } : item) }))} /></label>
              <label className="ui-field"><span>Makkah hotel</span><input value={option.makkahHotel ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, makkahHotel: event.target.value || null } : item) }))} /></label>
              <label className="ui-field"><span>Makkah hotel map URL</span><input type="url" placeholder="https://maps.google.com/..." value={option.makkahHotelMapUrl ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, makkahHotelMapUrl: event.target.value || null } : item) }))} /></label>
              <label className="ui-field"><span>Madinah hotel</span><input value={option.madinahHotel ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, madinahHotel: event.target.value || null } : item) }))} /></label>
              <label className="ui-field"><span>Madinah hotel map URL</span><input type="url" placeholder="https://maps.google.com/..." value={option.madinahHotelMapUrl ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, madinahHotelMapUrl: event.target.value || null } : item) }))} /></label>
              {(["sharing", "quint", "quad", "triple", "double"] as const).map((room) => <label className="ui-field" key={room}><span>{room[0]?.toUpperCase()}{room.slice(1)} room price</span><input type="number" min="0" step="0.01" value={option[room] ?? ""} onChange={(event) => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.map((item, itemIndex) => itemIndex === index ? { ...item, [room]: event.target.value || null } : item) }))} /></label>)}
            </div>
            <Button type="button" variant="destructive" disabled={travelDetails.hotelOptions.length <= 1} onClick={() => setTravelDetails((current) => ({ ...current, hotelOptions: current.hotelOptions.filter((_, itemIndex) => itemIndex !== index) }))}>Remove hotel option</Button>
          </section>)}
        </div> : null}
        <label className="ui-field"><span>Plan number</span><input name="planNumber" placeholder="PLAN-204" defaultValue={editingTicket?.planNumber} required /></label>
        <label className="ui-field"><span>Currency</span><input name="currency" defaultValue={editingTicket?.currency ?? "PKR"} maxLength={3} required /></label>
        <label className="ui-field"><span>{isUmrahPackage ? "Base B2C price" : "B2C price"}</span><input name="b2cPrice" type="number" min="0" step="0.01" defaultValue={editingTicket?.b2cPrice} required /></label>
        <label className="ui-field"><span>{isUmrahPackage ? "Base B2B price" : "B2B price"}</span><input name="b2bPrice" type="number" min="0" step="0.01" defaultValue={editingTicket?.b2bPrice} required /></label>
        <label className="ui-field"><span>Status</span><select name="status" defaultValue={editingTicket?.status ?? "ACTIVE"}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>

        <div className="admin-package-actions"><Button type="submit" disabled={saving}>{saving ? "Saving..." : editingTicket ? "Save changes" : isUmrahPackage ? "Add Umrah package" : "Add ticket"}</Button>{editingTicket ? <Button type="button" variant="outline" onClick={cancelEdit}>Cancel edit</Button> : null}</div>
      </form>

      {error ? <p className="auth-error" role="alert">{error}</p> : null}
    </Card>

    <div className="admin-card-grid">
      {tickets.map((ticket) => (
        <Card key={ticket.id}>
          <p className="eyebrow">{ticket.category === "UMRAH_GROUP" ? "Umrah group flight" : ticket.category === "UMRAH_PACKAGE" ? "Umrah package flight" : "One way group flight"}</p>
          <p className="eyebrow">{ticket.travelDate}</p>
          <h3>{ticket.fromCity} → {ticket.toCity}</h3>
          <p><strong>{ticket.flightName}</strong> · {ticket.flightNumber}</p>
          {ticket.returnFlightNumber ? <p>Return: {ticket.returnFlightNumber}{ticket.returnTravelDate ? ` · ${new Date(ticket.returnTravelDate).toLocaleDateString()}` : ""}</p> : null}
          {ticket.durationDays ? <p>Duration: {ticket.durationDays} days</p> : null}
          {ticket.baggageAllowance ? <p>Baggage: {ticket.baggageAllowance}</p> : null}
          {ticket.totalSeats !== null ? <p>Seats: {ticket.availableSeats ?? 0} available / {ticket.totalSeats} total</p> : null}
          <p>Plan: {ticket.planNumber}</p>
          <p>B2C: {ticket.currency} {Number(ticket.b2cPrice).toLocaleString()}</p>
          <p>B2B: {ticket.currency} {Number(ticket.b2bPrice).toLocaleString()}</p>
          <p>Status: <strong>{ticket.status}</strong></p>
          {ticket.category === "UMRAH_PACKAGE" && ticket.travelDetails ? <>
            {ticket.travelDetails.airlineLogoUrl ? <p>Airline logo added</p> : null}
            {ticket.travelDetails.includedServices.length ? <p>Included: {ticket.travelDetails.includedServices.join(", ")}</p> : null}
            {ticket.travelDetails.hotelOptions.map((option, index) => <p key={`saved-hotel-${ticket.id}-${index}`}>{option.code || `Hotel option ${index + 1}`} · {option.makkahHotel || "Makkah on request"} · {option.madinahHotel || "Madinah on request"}</p>)}
          </> : null}
          <div className="admin-package-actions" style={{ justifyContent: "flex-start", marginTop: "0.75rem" }}>
            <Button type="button" variant="outline" onClick={() => edit(ticket)}>Edit</Button>
            <Button type="button" variant={ticket.status === "ACTIVE" ? "outline" : "secondary"} onClick={() => void setTicketStatus(ticket, ticket.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>
              {ticket.status === "ACTIVE" ? "Set Inactive" : "Set Active"}
            </Button>
            <Button type="button" variant="destructive" onClick={() => void remove(ticket)}>Delete</Button>
          </div>
        </Card>
      ))}
    </div>
  </div>;
}
