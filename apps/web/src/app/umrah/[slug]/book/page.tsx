import { UmrahPackageDetail } from "@/features/umrah/umrah-package-detail";

type UmrahBookingPageProps = { params: Promise<{ slug: string }> };

export default async function UmrahBookingPage({ params }: UmrahBookingPageProps) {
  const { slug } = await params;
  return <UmrahPackageDetail slug={slug} bookNow />;
}
