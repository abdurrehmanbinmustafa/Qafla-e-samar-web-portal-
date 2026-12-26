import type { Package, PackageCreateFormData } from "@/types/package";

export interface PackageService {
  createPackage(input: PackageCreateFormData): Promise<Package>;
  updatePackage(id: string, input: PackageCreateFormData): Promise<Package | undefined>;
  getPackage(id: string): Promise<Package | undefined>;
  listPackages(): Promise<Package[]>;
}

const createPackageRecord = (input: PackageCreateFormData, id: string, createdAt: string): Package => ({
  id,
  packageName: input.packageName,
  packageType: input.packageType,
  destination: input.destination,
  startDate: input.startDate,
  endDate: input.endDate,
  duration: input.duration,
  daysInMakkah: input.daysInMakkah,
  daysInMadinah: input.daysInMadinah,
  status: input.status,
  description: input.description,
  coverImage: input.coverImage,
  gallery: [...input.gallery],
  pricing: {
    b2c: {
      adult: input.b2cAdultPrice,
      child: input.b2cChildPrice,
      infant: input.b2cInfantPrice,
    },
    b2b: {
      adult: input.b2bAdultPrice,
      child: input.b2bChildPrice,
      infant: input.b2bInfantPrice,
    },
  },
  createdAt,
  updatedAt: createdAt,
});

const packages: Package[] = [];

export class MockPackageService implements PackageService {
  async createPackage(input: PackageCreateFormData) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const now = new Date().toISOString();
    const packageRecord = createPackageRecord(input, `PKG-${Date.now().toString().slice(-8)}`, now);
    packages.unshift(packageRecord);
    return packageRecord;
  }

  async updatePackage(id: string, input: PackageCreateFormData) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const index = packages.findIndex((item) => item.id === id);
    if (index === -1) return undefined;

    const updated = createPackageRecord(input, id, packages[index].createdAt);
    packages[index] = updated;
    return updated;
  }

  async getPackage(id: string) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return packages.find((item) => item.id === id);
  }

  async listPackages() {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return [...packages];
  }
}

export const packageService: PackageService = new MockPackageService();
