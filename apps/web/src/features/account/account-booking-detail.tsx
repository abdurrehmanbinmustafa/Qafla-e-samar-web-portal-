"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusMessage } from "@/components/ui/status-message";
import { accountService } from "@/services/account-service";
import type { AccountBooking } from "@/types/account";

type AccountBookingDetailProps = { bookingId: string };

export function AccountBookingDetail({ bookingId }: AccountBookingDetailProps) {
  const [booking, setBooking] = useState<AccountBooking>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    accountService.getBooking(bookingId).then((value) => {
      if (active) {
        setBooking(value);
        setIsLoading(false);
      }
    });
    return () => { active = false; };
  }, [bookingId]);

  if (isLoading) return <StatusMessage variant="loading" title="Loading booking details" description="Preparing your safe booking summary." />;
  if (!booking) return <StatusMessage variant="error" title="Booking not found" description="This booking is not available in the current account preview." action={<Button as="a" href="/account">Return to account</Button>} />;

  return <div className="account-booking-detail"><div className="details-back"><Button as="a" href="/account" variant="ghost">Back to account</Button></div><div className="account-booking-detail-heading"><div><p className="eyebrow">Booking request</p><h2>{booking.id}</h2><p>{booking.status.replace("_", " ")}</p></div><strong>{booking.fare}</strong></div>{booking.type === "TICKET" ? <div className="grid gap-4 sm:grid-cols-2"><Card><p className="eyebrow">Ticket number</p><h3>{booking.ticketNumber ?? "Pending"}</h3></Card><Card><p className="eyebrow">PNR</p><h3>{booking.pnr ?? "Pending"}</h3></Card></div> : null}<div className="account-booking-detail-grid"><Card><p className="eyebrow">Journey</p><h3>{booking.route}</h3><p>{booking.airline}{booking.flightNumber ? ` · Flight ${booking.flightNumber}` : ""}</p><p>Travel date: {booking.travelDate}</p></Card><Card><p className="eyebrow">Request information</p><p>Submitted: {booking.submittedAt}</p><p>Confirmation contact: {booking.contactEmail}</p><p>Our team updates ticket details as they are issued.</p></Card></div><p className="account-muted">Passport numbers, payment details, and other sensitive travel data are not shown in this preview.</p></div>;
}
