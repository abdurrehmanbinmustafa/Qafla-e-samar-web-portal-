export type PackageType = "umrah" | "holiday" | "tour";

export type PackageStatus = "draft" | "active" | "inactive";

export type PackageMedia = {
  id: string;
  url: string;
  altText: string;
};

export type PackagePricingTier = {
  adult: number;
  child: number;
  infant: number;
};

export type PackagePricing = {
  b2c: PackagePricingTier;
  b2b: PackagePricingTier;
};

export type PackageHotelRoomType = "sharing" | "quint" | "quad" | "triple" | "double";

export type PackageHotelRoomRates = Partial<Record<PackageHotelRoomType, string | null>>;

export type PackageHotelAudienceRates = Partial<Record<"b2c" | "b2b", PackageHotelRoomRates>>;

export type Package = {
  id: string;
  packageName: string;
  packageType: PackageType;
  destination: string;
  startDate: string;
  endDate: string;
  duration: number;
  daysInMakkah: number;
  daysInMadinah: number;
  status: PackageStatus;
  description: string;
  coverImage: PackageMedia | null;
  gallery: PackageMedia[];
  pricing: PackagePricing;
  createdAt: string;
  updatedAt: string;
};

export type PackageCreateFormData = {
  packageName: string;
  packageType: PackageType;
  destination: string;
  startDate: string;
  endDate: string;
  duration: number;
  daysInMakkah: number;
  daysInMadinah: number;
  status: PackageStatus;
  description: string;
  coverImage: PackageMedia | null;
  gallery: PackageMedia[];
  b2cAdultPrice: number;
  b2cChildPrice: number;
  b2cInfantPrice: number;
  b2bAdultPrice: number;
  b2bChildPrice: number;
  b2bInfantPrice: number;
};
