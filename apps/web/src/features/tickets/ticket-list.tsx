"use client";

import { Fragment, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusMessage } from "@/components/ui/status-message";
import { useAuth } from "@/features/auth/auth-context";
import { ticketService, type PublicTicketRecord } from "@/services/ticket-service";
import styles from "./ticket-list.module.css";

type TicketCategory = "ONE_WAY_GROUP" | "UMRAH_GROUP" | "UMRAH_PACKAGE";
type Props = { category?: TicketCategory };
type RoomType = "sharing" | "quint" | "quad" | "triple" | "double";
type RoomSelection = { roomType: RoomType; hotelOptionIndex: number };
const formatTravelDate = (value: string) => new Date(value).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
const roomTypes: RoomType[] = ["sharing", "quint", "quad", "triple", "double"];
const formatRoomPrice = (currency: string, value: string | null) => value === null ? "Not offered" : `${currency} ${Number(value).toLocaleString()}`;

type PassengerFormValues = {
  type: "ADULT" | "CHILD" | "INFANT";
  title: string;
  firstName: string;
  lastName: string;
  passportNumber: string;
  dateOfBirth: string;
  passportIssuedAt: string;
  passportExpiry: string;
};

type BookingFormValues = {
  name: string;
  email: string;
  phone: string;
  adults: string;
  children: string;
  infants: string;
  passengers: PassengerFormValues[];
  notes: string;
  consent: boolean;
};

const createPassenger = (type: PassengerFormValues["type"]): PassengerFormValues => ({
  type,
  title: "",
  firstName: "",
  lastName: "",
  passportNumber: "",
  dateOfBirth: "",
  passportIssuedAt: "",
  passportExpiry: "",
});

const createPassengers = (adults: number, children: number, infants: number) => [
  ...Array.from({ length: adults }, () => createPassenger("ADULT")),
  ...Array.from({ length: children }, () => createPassenger("CHILD")),
  ...Array.from({ length: infants }, () => createPassenger("INFANT")),
];

const countPassengers = (passengers: PassengerFormValues[]) => ({
  adults: passengers.filter((passenger) => passenger.type === "ADULT").length,
  children: passengers.filter((passenger) => passenger.type === "CHILD").length,
  infants: passengers.filter((passenger) => passenger.type === "INFANT").length,
});

const initialBookingForm: BookingFormValues = {
  name: "",
  email: "",
  phone: "",
  adults: "1",
  children: "0",
  infants: "0",
  passengers: createPassengers(1, 0, 0),
  notes: "",
  consent: false,
};

export function TicketList({ category = "ONE_WAY_GROUP" }: Props) {
  const isUmrahSection = category !== "ONE_WAY_GROUP";
  const sectionTitle = category === "UMRAH_GROUP" ? "Umrah group flights" : "Umrah package flights";
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTicketId = searchParams.get("book");
  const [tickets, setTickets] = useState<PublicTicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [selectedTicket, setSelectedTicket] = useState<PublicTicketRecord | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingFormValues>();
  const [bookingErrors, setBookingErrors] = useState<Record<string, string>>({});
  const [reviewingBooking, setReviewingBooking] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingError, setBookingError] = useState<string>();
  const [bookingReference, setBookingReference] = useState<string>();
  const [selectedRoom, setSelectedRoom] = useState<RoomSelection>();
  const [expandedPackages, setExpandedPackages] = useState<Record<string, boolean>>({});
  useEffect(() => {
    ticketService.list(category)
      .then((result) => setTickets(result.data))
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Tickets could not be loaded."))
      .finally(() => setLoading(false));
  }, [category]);

  const openBooking = (ticket: PublicTicketRecord, room?: RoomSelection) => {
    if (!user) {
      const returnPath = window.location.pathname.startsWith("/partner/") ? "/partner/tickets" : "/tickets";
      const returnTo = `${returnPath}?book=${encodeURIComponent(ticket.id)}`;
      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }
    setSelectedTicket(ticket);
    setSelectedRoom(room);
    setBookingForm({
      ...initialBookingForm,
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    });
    setBookingErrors({});
    setReviewingBooking(false);
    setBookingSubmitted(false);
    setBookingError(undefined);
    setBookingReference(undefined);
  };

  const requestedTicket = tickets.find((ticket) => ticket.id === requestedTicketId) ?? null;
  const activeTicket = selectedTicket ?? (user ? requestedTicket : null);
  const bookingValues: BookingFormValues = {
    ...initialBookingForm,
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    ...bookingForm,
  };
  const updateBookingField = (field: keyof BookingFormValues, value: string | boolean) => {
    setBookingForm((current) => ({ ...bookingValues, ...current, [field]: value }));
  };
  const updatePassengerCount = (field: "adults" | "children" | "infants", value: string) => {
    const next = { ...bookingValues, [field]: value };
    const counts = { adults: Number(next.adults), children: Number(next.children), infants: Number(next.infants) };
    if (!Object.values(counts).every((count) => Number.isInteger(count) && count >= 0) || counts.adults < 1 || counts.adults + counts.children + counts.infants > 30) {
      setBookingForm(next);
      return;
    }

    const existingByType: Record<PassengerFormValues["type"], PassengerFormValues[]> = {
      ADULT: bookingValues.passengers.filter((passenger) => passenger.type === "ADULT"),
      CHILD: bookingValues.passengers.filter((passenger) => passenger.type === "CHILD"),
      INFANT: bookingValues.passengers.filter((passenger) => passenger.type === "INFANT"),
    };
    const preserveOrCreate = (type: PassengerFormValues["type"], count: number) => Array.from(
      { length: count },
      (_, index) => existingByType[type][index] ?? createPassenger(type),
    );
    setBookingForm({
      ...next,
      passengers: [
        ...preserveOrCreate("ADULT", counts.adults),
        ...preserveOrCreate("CHILD", counts.children),
        ...preserveOrCreate("INFANT", counts.infants),
      ],
    });
  };
  const updatePassenger = (index: number, field: keyof Omit<PassengerFormValues, "type">, value: string) => {
    setBookingForm({
      ...bookingValues,
      passengers: bookingValues.passengers.map((passenger, passengerIndex) => passengerIndex === index ? { ...passenger, [field]: value } : passenger),
    });
  };

  const validateBooking = () => {
    const next: Record<string, string> = {};

    const adultCount = Number(bookingValues.adults);
    const childCount = Number(bookingValues.children);
    const infantCount = Number(bookingValues.infants);
    if (!Number.isInteger(adultCount) || adultCount < 1 || adultCount > 30) next.adults = "Enter between 1 and 30 adults.";
    if (!Number.isInteger(childCount) || childCount < 0) next.children = "Enter a valid number of children.";
    if (!Number.isInteger(infantCount) || infantCount < 0) next.infants = "Enter a valid number of infants.";
    if (adultCount + childCount + infantCount > 30) next.passengers = "A booking can include no more than 30 passengers.";
    if (!/^\S+@\S+\.\S+$/.test(bookingValues.email.trim())) next.email = "Enter a valid email address.";
    if (!/^\+?[0-9\s()-]{7,20}$/.test(bookingValues.phone.trim())) next.phone = "Enter a valid WhatsApp number, including the country code.";
    bookingValues.passengers.forEach((passenger, index) => {
      const fieldPrefix = `passenger_${index}`;
      if (!passenger.title) next[`${fieldPrefix}_title`] = "Select a title.";
      if (!passenger.firstName.trim()) next[`${fieldPrefix}_firstName`] = "Enter the given name.";
      if (!passenger.lastName.trim()) next[`${fieldPrefix}_lastName`] = "Enter the surname.";
      if (!passenger.passportNumber.trim()) next[`${fieldPrefix}_passportNumber`] = "Enter the passport number.";
      if (!passenger.dateOfBirth) next[`${fieldPrefix}_dateOfBirth`] = "Enter the date of birth.";
      if (!passenger.passportIssuedAt) next[`${fieldPrefix}_passportIssuedAt`] = "Enter the passport issue date.";
      if (!passenger.passportExpiry) next[`${fieldPrefix}_passportExpiry`] = "Enter the passport expiry date.";
    });
    if (!bookingValues.consent) next.consent = "Confirm the booking details before continuing.";

    setBookingErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleReviewBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (validateBooking()) setReviewingBooking(true);
  };

  const handleSubmitBooking = async () => {
    if (!activeTicket) return;
    setBookingSubmitting(true);
    setBookingError(undefined);
    try {
      const booking = await ticketService.createBooking({
        ticketId: activeTicket.id,
        ...(selectedRoom ?? {}),
        contactName: bookingValues.name.trim(),
        contactEmail: bookingValues.email.trim(),
        contactPhone: bookingValues.phone.trim() || undefined,
        adults: Number(bookingValues.adults),
        children: Number(bookingValues.children),
        infants: Number(bookingValues.infants),
        passengers: bookingValues.passengers.map((passenger) => ({
          ...passenger,
          firstName: passenger.firstName.trim(),
          lastName: passenger.lastName.trim(),
          passportNumber: passenger.passportNumber.trim(),
        })),
        notes: bookingValues.notes.trim() || undefined,
      });
      setBookingReference(booking.id);
      setBookingSubmitted(true);
    } catch (reason) {
      setBookingError(reason instanceof Error ? reason.message : "The ticket booking could not be saved.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  const travelerCount = Number(bookingValues.adults) + Number(bookingValues.children);
  const totalPassengerCount = travelerCount + Number(bookingValues.infants);
  const counts = countPassengers(bookingValues.passengers);
  const selectedHotelOption = activeTicket && selectedRoom ? activeTicket.travelDetails?.hotelOptions[selectedRoom.hotelOptionIndex] : undefined;
  const selectedRoomPrice = selectedHotelOption && selectedRoom ? selectedHotelOption[selectedRoom.roomType] : null;
  const farePerSeat = activeTicket
    ? selectedRoomPrice === null || selectedRoomPrice === undefined
      ? Number(user?.role === "PARTNER" ? activeTicket.b2bPrice : activeTicket.b2cPrice)
      : Number(selectedRoomPrice)
    : 0;
  const closeBooking = () => {
    setSelectedTicket(null);
    setSelectedRoom(undefined);
    setBookingForm(undefined);
    setBookingErrors({});
    setReviewingBooking(false);
    setBookingSubmitted(false);
    if (requestedTicketId) router.replace(user?.role === "PARTNER" ? "/partner/tickets" : "/tickets");
  };
  const fareFor = (ticket: PublicTicketRecord) => Number(user?.role === "PARTNER" ? ticket.b2bPrice : ticket.b2cPrice);
  const sortedTickets = [...tickets].sort((first, second) => new Date(first.travelDate).getTime() - new Date(second.travelDate).getTime());

  if (loading) return <StatusMessage variant="loading" title="Loading ticket fares" description="Preparing the latest active flight options." />;
  if (error) return <StatusMessage variant="error" title="Ticket fares unavailable" description={error} />;
  if (!tickets.length) return <StatusMessage variant="empty" title={isUmrahSection ? `No ${sectionTitle} available` : "No active tickets available"} description={isUmrahSection ? `The Umrah travel team is preparing the next ${category === "UMRAH_GROUP" ? "group" : "package"} flights.` : "Our team is preparing fresh flight options for the next departures."} />;

  return <>
    <div className={styles.workspace}>
      <div className={styles.toolbar}><p><strong>{sortedTickets.length}</strong> flight option{sortedTickets.length === 1 ? "" : "s"}</p></div>
      <div className={styles.umrahLayout}>
        {sortedTickets.length ? <div className={styles.umrahTableWrap}>
          {category === "UMRAH_PACKAGE" ? <table className={styles.umrahPackageTable}>
            <thead>
              <tr><th colSpan={6}>Umrah Packages · {sortedTickets.length} available</th></tr>
              <tr><th>Package / Airline</th><th>Flight details</th><th>Packages</th><th>Dep. Date / Arr. Date</th><th>From Price</th><th>Details</th></tr>
            </thead>
            <tbody>{sortedTickets.map((ticket) => {
              const details = ticket.travelDetails;
              const hotels = details?.hotelOptions ?? [];
              const roomPrices = hotels.flatMap((option) => roomTypes.map((room) => option[room])).filter((price): price is string => price !== null);
              const startingPrice = roomPrices.length ? Math.min(...roomPrices.map(Number)) : fareFor(ticket);
              const expanded = expandedPackages[ticket.id] ?? true;
              return <Fragment key={ticket.id}>
                <tr>
                  <td><div className={styles.packageAirline}>
                    {details?.airlineLogoUrl ? <Image src={details.airlineLogoUrl} alt={`${ticket.flightName} logo`} width={64} height={48} unoptimized /> : null}
                    <strong>{ticket.flightName}</strong><span>{ticket.fromCity}–{ticket.toCity}</span>
                    <span>{ticket.durationDays ?? "—"} Nights Package · {ticket.planNumber}</span>
                  </div></td>
                  <td><strong>Flight Details (Packages)</strong>
                    <div className={styles.packageFlightLine}><b>{ticket.flightNumber}</b> {formatTravelDate(ticket.travelDate)} <span>{ticket.fromCity}–{ticket.toCity}</span> {ticket.departureTime ?? ""}–{ticket.arrivalTime ?? ""} {ticket.baggageAllowance ?? ""}</div>
                    {ticket.returnFlightNumber ? <div className={styles.packageFlightLine}><b>{ticket.returnFlightNumber}</b> {ticket.returnTravelDate ? formatTravelDate(ticket.returnTravelDate) : ""} <span>{ticket.toCity}–{ticket.fromCity}</span> {ticket.returnDepartureTime ?? ""}–{ticket.returnArrivalTime ?? ""} {ticket.baggageAllowance ?? ""}</div> : null}
                    {details?.includedServices.length ? <span className={styles.packageInclusions}>Included: {details.includedServices.join(", ")}</span> : null}
                  </td>
                  <td><strong>Packages</strong><span>Total: {ticket.totalSeats ?? "On request"}</span><span>Available: {ticket.availableSeats ?? "On request"}</span></td>
                  <td><strong>Dep. Date</strong><span className={styles.packageDate}>{formatTravelDate(ticket.travelDate)}</span><strong>Arr. Date</strong><span className={styles.packageDate}>{ticket.returnTravelDate ? formatTravelDate(ticket.returnTravelDate) : "On request"}</span></td>
                  <td><span>From {ticket.currency} {startingPrice.toLocaleString()}</span><small>{user?.role === "PARTNER" ? "Partner rate" : "Customer rate"}</small></td>
                  <td><button className={styles.packageToggle} type="button" aria-expanded={expanded} onClick={() => setExpandedPackages((current) => ({ ...current, [ticket.id]: !expanded }))}>{expanded ? "Hide Details ⌃" : "Show Details ⌄"}</button></td>
                </tr>
                {expanded ? <tr className={styles.packageDetailsRow}><td colSpan={6}>
                  <div className={styles.packageHotelTableWrap}><table className={styles.packageHotelTable}>
                    <thead><tr><th>Package Details</th><th>Makkah Hotel</th><th>Madinah Hotel</th>{roomTypes.map((room) => <th key={room}>{room[0]?.toUpperCase()}{room.slice(1)}</th>)}</tr></thead>
                    <tbody>{hotels.length ? hotels.map((option, index) => <tr key={`${option.code ?? ticket.planNumber}-${index}`}>
                      <td><strong>{option.code || ticket.planNumber}</strong><span>{ticket.durationDays ?? "—"} Nights Package · {ticket.planNumber}</span></td>
                      <td>{option.makkahHotel || "On request"}{option.makkahHotelMapUrl ? <a href={option.makkahHotelMapUrl} target="_blank" rel="noreferrer">View Map</a> : null}</td>
                      <td>{option.madinahHotel || "On request"}{option.madinahHotelMapUrl ? <a href={option.madinahHotelMapUrl} target="_blank" rel="noreferrer">View Map</a> : null}</td>
                      {roomTypes.map((room) => <td className={styles.packageRoomRate} key={room}><strong>{formatRoomPrice(ticket.currency, option[room])}</strong>
                        {option[room] === null ? <span>Not offered</span> : <button className={styles.bookButton} type="button" disabled={authLoading || ticket.availableSeats === 0} onClick={() => openBooking(ticket, { roomType: room, hotelOptionIndex: index })}>{ticket.availableSeats === 0 ? "Sold out" : authLoading ? "Checking…" : user ? "Book Now" : "Sign in"}</button>}
                      </td>)}
                    </tr>) : <tr><td colSpan={8}>Hotel and room options are not added yet. Please contact the travel team.</td></tr>}</tbody>
                  </table></div>
                </td></tr> : null}
              </Fragment>;
            })}</tbody>
          </table> : category === "ONE_WAY_GROUP" ? <table className={styles.umrahTable}>
            <thead><tr><th colSpan={6}>One Way Groups · {sortedTickets.length} available</th></tr><tr><th>Airline</th><th>Flight details</th><th>Seats</th><th>Departure</th><th>Price</th><th aria-label="Booking action" /></tr></thead>
            <tbody>{sortedTickets.map((ticket) => <tr key={ticket.id}>
              <td><strong className={styles.umrahAirline}>{ticket.flightName}</strong><span className={styles.umrahFlightCode}>{ticket.planNumber}</span></td>
              <td><div className={styles.umrahSector}><strong>{ticket.flightNumber}</strong><span>{ticket.fromCity} → {ticket.toCity}</span><span>{ticket.departureTime ?? "Time TBA"} - {ticket.arrivalTime ?? "Time TBA"} · {ticket.baggageAllowance ?? "Baggage details on request"}</span></div></td>
              <td><strong>{ticket.totalSeats === null ? "On request" : `${ticket.availableSeats ?? 0} / ${ticket.totalSeats}`}</strong><span className={styles.umrahFlightCode}>{ticket.availableSeats === null ? "Group seats" : "available / total"}</span></td>
              <td><strong>{formatTravelDate(ticket.travelDate)}</strong></td>
              <td><strong className={styles.umrahFare}>{ticket.currency} {fareFor(ticket).toLocaleString()}</strong><span className={styles.umrahFlightCode}>{user?.role === "PARTNER" ? "Partner price" : "Per person"}</span></td>
              <td><button className={styles.bookButton} type="button" disabled={authLoading || ticket.availableSeats === 0} onClick={() => openBooking(ticket)}>{ticket.availableSeats === 0 ? "Sold out" : authLoading ? "Checking…" : user ? "Book now" : "Sign in"}<span aria-hidden="true">-&gt;</span></button></td>
            </tr>)}</tbody>
          </table> : <table className={styles.umrahTable}>
            <thead><tr><th colSpan={7}>{sectionTitle} · {sortedTickets.length} available</th></tr><tr><th>Airline</th><th>Sector details (Umrah)</th><th>Seats</th><th>Departure</th><th>Arrival</th><th>Price</th><th aria-label="Booking action" /></tr></thead>
            <tbody>{sortedTickets.map((ticket) => <tr key={ticket.id}>
              <td><strong className={styles.umrahAirline}>{ticket.flightName}</strong><span className={styles.umrahFlightCode}>{ticket.planNumber}</span></td>
              <td><div className={styles.umrahSector}><strong>{ticket.flightNumber}</strong><span>{formatTravelDate(ticket.travelDate)} {ticket.fromCity}-{ticket.toCity}</span><span>{ticket.departureTime ?? "Time TBA"} - {ticket.arrivalTime ?? "Time TBA"} · {ticket.baggageAllowance}</span></div><div className={styles.umrahSector}><strong>{ticket.returnFlightNumber}</strong><span>{ticket.returnTravelDate ? `${formatTravelDate(ticket.returnTravelDate)} ` : ""}{ticket.toCity}-{ticket.fromCity}</span><span>{ticket.returnDepartureTime ?? "Time TBA"} - {ticket.returnArrivalTime ?? "Time TBA"} · {ticket.baggageAllowance}</span></div></td>
              <td><strong>{ticket.totalSeats === null ? "On request" : `${ticket.availableSeats ?? 0} / ${ticket.totalSeats}`}</strong><span className={styles.umrahFlightCode}>{ticket.durationDays ? `${ticket.durationDays} days` : "Group seats"}</span></td>
              <td><strong>{formatTravelDate(ticket.travelDate)}</strong></td><td><strong>{ticket.returnTravelDate ? formatTravelDate(ticket.returnTravelDate) : "On request"}</strong></td>
              <td><strong className={styles.umrahFare}>{ticket.currency} {fareFor(ticket).toLocaleString()}</strong><span className={styles.umrahFlightCode}>{user?.role === "PARTNER" ? "Partner price" : "Per person"}</span></td>
              <td><button className={styles.bookButton} type="button" disabled={authLoading || ticket.availableSeats === 0} onClick={() => openBooking(ticket)}>{ticket.availableSeats === 0 ? "Sold out" : authLoading ? "Checking…" : user ? "Book now" : "Sign in"}<span aria-hidden="true">-&gt;</span></button></td>
            </tr>)}</tbody>
          </table>}
        </div> : null}
      </div>
    </div>

    {activeTicket && !bookingSubmitted ? (
      <Card className={`umrah-request-card ${styles.bookingCard}`}>
        <div className={styles.bookingHeader}><div><p className="eyebrow">{activeTicket.category === "UMRAH_PACKAGE" ? "Umrah package booking request" : "Ticket request"}</p><h2>{reviewingBooking ? "Review booking" : activeTicket.category === "UMRAH_PACKAGE" ? "Book this Umrah package" : "Book this ticket"}</h2></div><button type="button" className={styles.closeBooking} aria-label="Close ticket request" onClick={closeBooking}>×</button></div>

        {reviewingBooking ? (
          <>
            <dl className="umrah-review-list">
              <div><dt>Route</dt><dd>{activeTicket.fromCity} → {activeTicket.toCity}</dd></div>
              <div><dt>Flight</dt><dd>{activeTicket.flightName} · {activeTicket.flightNumber}</dd></div>
              <div><dt>Travel date</dt><dd>{activeTicket.travelDate}</dd></div>
              {selectedHotelOption && selectedRoom ? <div><dt>Hotel &amp; room</dt><dd>{selectedHotelOption.makkahHotel || "Makkah on request"} / {selectedHotelOption.madinahHotel || "Madinah on request"} · {selectedRoom.roomType}</dd></div> : null}
              <div><dt>Passengers</dt><dd>{counts.adults} adult{counts.adults === 1 ? "" : "s"}, {counts.children} child{counts.children === 1 ? "" : "ren"}, {counts.infants} infant{counts.infants === 1 ? "" : "s"}</dd></div>
              <div><dt>Contact</dt><dd>{bookingValues.email}<br />{bookingValues.phone}</dd></div>
              <div><dt>Total {activeTicket.category === "UMRAH_PACKAGE" ? "package" : "ticket"} price</dt><dd>{activeTicket.currency} {(farePerSeat * travelerCount).toLocaleString()} ({travelerCount} seat{travelerCount === 1 ? "" : "s"})</dd></div>
            </dl>
            <div className="details-actions">
              <Button type="button" variant="outline" onClick={() => setReviewingBooking(false)}>Edit request</Button>
              <Button type="button" disabled={bookingSubmitting} onClick={handleSubmitBooking}>{bookingSubmitting ? "Saving booking..." : "Submit request"}</Button>
            </div>
          </>
        ) : (
          <form onSubmit={handleReviewBooking} noValidate>
            <div className="umrah-number-fields">
              <Input label="Adults" name="adults" type="number" min="1" max="30" value={bookingValues.adults} error={bookingErrors.adults} onChange={(event) => updatePassengerCount("adults", event.target.value)} />
              <Input label="Children" name="children" type="number" min="0" max="29" value={bookingValues.children} error={bookingErrors.children} onChange={(event) => updatePassengerCount("children", event.target.value)} />
              <Input label="Infants" name="infants" type="number" min="0" max="29" value={bookingValues.infants} error={bookingErrors.infants} onChange={(event) => updatePassengerCount("infants", event.target.value)} />
            </div>
            {bookingErrors.passengers ? <small className="booking-error">{bookingErrors.passengers}</small> : null}
            <div className={styles.fareSummary}>
              <p><span>{selectedRoom ? `${selectedRoom.roomType} package rate / traveler` : "Price per seat"}</span><strong>{activeTicket.currency} {farePerSeat.toLocaleString()}</strong></p>
              <p><span>Total travelers</span><strong>{Number.isFinite(totalPassengerCount) ? totalPassengerCount : 0}</strong></p>
              <p><span>Total price (adults + children)</span><strong>{activeTicket.currency} {(farePerSeat * travelerCount).toLocaleString()}</strong></p>
            </div>
            <div className={styles.passengerDetails}>
              <h3>Passenger details</h3>
              {bookingValues.passengers.map((passenger, index) => <fieldset className={styles.passengerCard} key={`${passenger.type}-${index}`}>
                <legend>{passenger.type === "ADULT" ? "Adult" : passenger.type === "CHILD" ? "Child" : "Infant"} {bookingValues.passengers.slice(0, index + 1).filter(({ type }) => type === passenger.type).length}</legend>
                <label className="ui-field"><span>Title</span><select value={passenger.title} onChange={(event) => updatePassenger(index, "title", event.target.value)}><option value="">Please select</option><option value="mr">Mr</option><option value="ms">Ms</option><option value="mrs">Mrs</option><option value="miss">Miss</option><option value="mx">Mx</option></select>{bookingErrors[`passenger_${index}_title`] ? <small className="booking-error">{bookingErrors[`passenger_${index}_title`]}</small> : null}</label>
                <Input label="Surname" name={`passenger_${index}_lastName`} value={passenger.lastName} error={bookingErrors[`passenger_${index}_lastName`]} onChange={(event) => updatePassenger(index, "lastName", event.target.value)} />
                <Input label="Given name" name={`passenger_${index}_firstName`} value={passenger.firstName} error={bookingErrors[`passenger_${index}_firstName`]} onChange={(event) => updatePassenger(index, "firstName", event.target.value)} />
                <Input label="Passport number" name={`passenger_${index}_passportNumber`} value={passenger.passportNumber} error={bookingErrors[`passenger_${index}_passportNumber`]} onChange={(event) => updatePassenger(index, "passportNumber", event.target.value)} />
                <Input label="Date of birth" name={`passenger_${index}_dateOfBirth`} type="date" value={passenger.dateOfBirth} error={bookingErrors[`passenger_${index}_dateOfBirth`]} onChange={(event) => updatePassenger(index, "dateOfBirth", event.target.value)} />
                <Input label="Passport issue date" name={`passenger_${index}_passportIssuedAt`} type="date" value={passenger.passportIssuedAt} error={bookingErrors[`passenger_${index}_passportIssuedAt`]} onChange={(event) => updatePassenger(index, "passportIssuedAt", event.target.value)} />
                <Input label="Passport expiry date" name={`passenger_${index}_passportExpiry`} type="date" value={passenger.passportExpiry} error={bookingErrors[`passenger_${index}_passportExpiry`]} onChange={(event) => updatePassenger(index, "passportExpiry", event.target.value)} />
              </fieldset>)}
            </div>
            <div className={styles.contactDetails}>
              <Input label="Email address" name="email" type="email" autoComplete="email" value={bookingValues.email} error={bookingErrors.email} onChange={(event) => updateBookingField("email", event.target.value)} />
              <Input label="WhatsApp number" name="phone" type="tel" autoComplete="tel" placeholder="+92 300 1234567" value={bookingValues.phone} error={bookingErrors.phone} onChange={(event) => updateBookingField("phone", event.target.value)} />
            </div>
            <label className="ui-field"><span>Special request</span><textarea rows={4} value={bookingValues.notes} onChange={(event) => updateBookingField("notes", event.target.value)} /></label>
            <label className="booking-consent">
              <input type="checkbox" checked={bookingValues.consent} onChange={(event) => updateBookingField("consent", event.target.checked)} />
              <span>I confirm this ticket request and understand the travel team will contact me to complete the booking.</span>
            </label>
            {bookingErrors.consent ? <small className="booking-error">{bookingErrors.consent}</small> : null}
            {bookingError ? <p className="auth-error" role="alert">{bookingError}</p> : null}
            <Button type="submit">Review booking</Button>
          </form>
        )}
      </Card>
    ) : null}

    {activeTicket && bookingSubmitted ? (
      <section className={`page-content umrah-confirmation ${styles.bookingConfirmation}`}>
        <p className="eyebrow">Inquiry booked</p>
        <h1>Your inquiry is booked!</h1>
        <p>Your request reference is <strong>{bookingReference}</strong>.</p>
        <p>{activeTicket.fromCity} → {activeTicket.toCity} · {activeTicket.flightName} ({activeTicket.flightNumber})</p>
        <p>Our team will be notified shortly. Thank you for choosing us.</p>
        <Button type="button" onClick={closeBooking}>Book another ticket</Button>
      </section>
    ) : null}
  </>;
}
