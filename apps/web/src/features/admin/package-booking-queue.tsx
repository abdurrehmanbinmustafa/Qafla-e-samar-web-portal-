"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { adminDashboardService, type AdminBooking, type AdminBookingStatus } from "@/services/admin-dashboard-service";

const transitions: Record<AdminBookingStatus, AdminBookingStatus[]> = {
  PENDING: ["PENDING", "CONFIRMED", "CANCELLED"],
  CONFIRMED: ["CONFIRMED", "COMPLETED", "CANCELLED"],
  CANCELLED: ["CANCELLED"],
  COMPLETED: ["COMPLETED"],
};

export function PackageBookingQueue() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [updateError, setUpdateError] = useState<string>();
  const [updating, setUpdating] = useState(false);
  const [voucherError, setVoucherError] = useState<string>();
  const [updatingVoucher, setUpdatingVoucher] = useState(false);

  useEffect(() => {
    let active = true;
    const loadBookings = () => adminDashboardService.bookings()
      .then(({ data }) => {
        if (!active) return;
        setBookings(data);
        setSelectedId((current) => current && data.some((booking) => booking.id === current) ? current : data[0]?.id);
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    void loadBookings();
    const refreshTimer = window.setInterval(() => void loadBookings(), 15000);
    return () => { active = false; window.clearInterval(refreshTimer); };
  }, []);

  if (loading) return <StatusMessage variant="loading" title="Loading booking requests" description="Fetching package and ticket requests from the booking system." />;
  if (loadError) return <StatusMessage variant="error" title="Bookings unavailable" description="The admin booking list could not be loaded." action={<Button type="button" onClick={() => window.location.reload()}>Retry</Button>} />;

  const selected = bookings.find((booking) => booking.id === selectedId);
  const updateStatus = async (status: AdminBookingStatus) => {
    if (!selected) return;
    setUpdating(true);
    setUpdateError(undefined);
    try {
      const updated = await adminDashboardService.updateBookingStatus(selected.id, status);
      setBookings((current) => current.map((booking) => booking.id === updated.id ? updated : booking));
    } catch (reason) {
      setUpdateError(reason instanceof Error ? reason.message : "Booking status could not be updated.");
    } finally {
      setUpdating(false);
    }
  };

  const updateVoucher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const ticketNumber = String(form.get("ticketNumber") ?? "");
    const pnr = String(form.get("pnr") ?? "");
    setUpdatingVoucher(true);
    setVoucherError(undefined);
    try {
      const updated = await adminDashboardService.updateBookingVoucher(selected.id, ticketNumber, pnr);
      setBookings((current) => current.map((booking) => booking.id === updated.id ? updated : booking));
    } catch (reason) {
      setVoucherError(reason instanceof Error ? reason.message : "Voucher details could not be updated.");
    } finally {
      setUpdatingVoucher(false);
    }
  };

  return <div className="admin-workspace">
    <aside className="admin-queue-panel" aria-label="Package and ticket booking requests">
      <div className="admin-panel-heading"><div><p className="eyebrow">Live bookings</p><h2>{bookings.length} booking request{bookings.length === 1 ? "" : "s"}</h2></div><span className="admin-live-dot">API</span></div>
      {bookings.length === 0 ? <StatusMessage variant="empty" title="No bookings yet" description="New Umrah package and ticket booking requests will appear here." /> : <div className="admin-request-list">{bookings.map((booking) => <button type="button" key={booking.id} className={`admin-request-item ${booking.id === selectedId ? "admin-request-item-active" : ""}`} onClick={() => { setSelectedId(booking.id); setUpdateError(undefined); setVoucherError(undefined); }}><span><strong>{booking.customer.name}</strong><small>{booking.type} · {booking.id.slice(0, 8)} · {booking.package?.name ?? (booking.ticket ? `${booking.ticket.fromCity} → ${booking.ticket.toCity}` : "Booking")}</small></span><span className={`admin-status admin-status-${booking.status.toLowerCase()}`}>{booking.status}</span></button>)}</div>}
    </aside>
    <section className="admin-detail-panel" aria-live="polite">
      {!selected ? <StatusMessage variant="empty" title="Select a booking" description="Choose a booking request to see customer, package, and passenger details." /> : <>
        <div className="admin-detail-heading"><div><p className="eyebrow">{selected.type} · {selected.id}</p><h2>{selected.package?.name ?? (selected.ticket ? `${selected.ticket.fromCity} → ${selected.ticket.toCity}` : "Booking")}</h2><p>{selected.package?.destination ?? (selected.ticket ? `${selected.ticket.flightName} · ${selected.ticket.flightNumber} · ${new Date(selected.ticket.travelDate).toLocaleDateString()}` : "Destination pending")} · Submitted {new Date(selected.createdAt).toLocaleString()}</p></div><label className="admin-status-control"><span>Status</span><select value={selected.status} disabled={updating} onChange={(event) => void updateStatus(event.target.value as AdminBookingStatus)}>{transitions[selected.status].map((status) => <option key={status} value={status}>{status}</option>)}</select></label></div>
        {updateError ? <p className="auth-error" role="alert">{updateError}</p> : null}
        <div className="admin-summary-grid"><Card><p className="eyebrow">{selected.customer.role === "PARTNER" ? "Partner contact" : "Customer contact"}</p><h3>{selected.customer.name}</h3><p>{selected.customer.email}<br />{selected.customer.phone ?? "No phone number"}</p></Card><Card><p className="eyebrow">Passengers</p><h3>{selected.passengerCount} traveler{selected.passengerCount === 1 ? "" : "s"}</h3><p>{selected.adultCount} adults · {selected.childCount} children · {selected.infantCount} infants</p></Card></div>
        {selected.ticket ? <Card><p className="eyebrow">Flight itinerary</p><h3>{selected.ticket.flightName} · {selected.ticket.flightNumber}</h3><p>{selected.ticket.fromCity} → {selected.ticket.toCity} · {new Date(selected.ticket.travelDate).toLocaleDateString()}{selected.ticket.departureTime ? ` · Departs ${selected.ticket.departureTime}` : ""}{selected.ticket.arrivalTime ? ` · Arrives ${selected.ticket.arrivalTime}` : ""}</p>{selected.ticket.returnFlightNumber ? <p>Return {selected.ticket.returnFlightNumber}{selected.ticket.returnTravelDate ? ` · ${new Date(selected.ticket.returnTravelDate).toLocaleDateString()}` : ""}{selected.ticket.returnDepartureTime ? ` · Departs ${selected.ticket.returnDepartureTime}` : ""}{selected.ticket.returnArrivalTime ? ` · Arrives ${selected.ticket.returnArrivalTime}` : ""}</p> : null}{selected.ticket.durationDays ? <p>Duration: {selected.ticket.durationDays} days</p> : null}{selected.ticket.baggageAllowance ? <p>Baggage: {selected.ticket.baggageAllowance}</p> : null}</Card> : null}
        {selected.type === "TICKET" ? <Card><p className="eyebrow">Booking voucher</p><form key={`${selected.id}:${selected.ticketNumber ?? ""}:${selected.pnr ?? ""}`} className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void updateVoucher(event)}><label className="ui-field"><span>Ticket number</span><input name="ticketNumber" defaultValue={selected.ticketNumber ?? ""} maxLength={40} placeholder="Enter ticket number" /></label><label className="ui-field"><span>PNR</span><input name="pnr" defaultValue={selected.pnr ?? ""} maxLength={20} placeholder="Enter PNR" /></label><Button type="submit" disabled={updatingVoucher}>{updatingVoucher ? "Saving..." : "Save voucher details"}</Button></form>{voucherError ? <p className="auth-error" role="alert">{voucherError}</p> : null}</Card> : null}
        <Card><p className="eyebrow">Booking total</p><h3>{selected.currency && selected.totalAmount ? `${selected.currency} ${Number(selected.totalAmount).toLocaleString()}` : "Price pending"}</h3><p>Amount calculated by the booking API.</p></Card>
        <Card className="admin-request-notes"><p className="eyebrow">Travel date &amp; special requests</p><p>{selected.notes || "No travel date or special requests provided."}</p></Card>
        <Card><p className="eyebrow">Passenger names</p>{selected.passengers.length ? <ul>{selected.passengers.map((passenger) => <li key={passenger.id}>{passenger.firstName} {passenger.lastName} · {passenger.type}</li>)}</ul> : <p>No passenger records found.</p>}</Card>
        <div className="admin-actions"><Button as="a" href="/admin/notifications" variant="outline">View notification queue</Button><Button as="a" href={selected.type === "TICKET" ? "/flights" : "/umrah"} variant="outline">View {selected.type === "TICKET" ? "flights" : "Umrah packages"}</Button></div>
      </>}
    </section>
  </div>;
}
