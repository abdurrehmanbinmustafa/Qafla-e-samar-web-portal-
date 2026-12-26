export type PartnerRequestStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export type PartnerRequestInput = {
  name: string;
  email: string;
  phone: string;
  city: string;
  businessType: string;
  message: string;
  idCardNumber: string;
  idCardFileName: string;
};

export type PartnerRequest = Omit<PartnerRequestInput, "idCardNumber" | "idCardFileName"> & {
  reference: string;
  status: PartnerRequestStatus;
  submittedAt: string;
  idCardProvided: boolean;
  rejectionReason?: string;
};
