import { UmrahPackageDetail } from "@/features/umrah/umrah-package-detail";

type UmrahDetailPageProps = { params: Promise<{ slug: string }> };

export default async function UmrahDetailPage({ params }: UmrahDetailPageProps) {
  const { slug } = await params;
  return <UmrahPackageDetail slug={slug} />;
}