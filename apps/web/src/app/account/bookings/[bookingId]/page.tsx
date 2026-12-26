import { AccountBookingDetail } from "@/features/account/account-booking-detail";

type AccountBookingPageProps = { params: Promise<{ bookingId: string }> };

export default async function AccountBookingPage({ params }: AccountBookingPageProps) {
  const { bookingId } = await params;
  return <AccountBookingDetail bookingId={bookingId} />;
}
