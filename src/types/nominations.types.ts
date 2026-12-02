export type NomineeInput = {
  categoryId: string;
  subCategoryId: string;
  contactName: string;
  companyName: string;
  contactEmail: string;
  countryCode: string;
  mobileNo?: string;
};

export type NominationSubmissionInput = {
  nominatorName: string;
  nominatorCompany: string;
  nominatorCity: string;
  nominatorCountryCode: string;
  nominatorContact?: string;
  nominatorEmail: string;
  nominees: NomineeInput[];
};

/** Matches backend SubmitNominationDto (Postman). */
export type SubmitNominationApiBody = {
  nominatorName: string;
  nominatorCompany: string;
  nominatorCity: string;
  nominatorCountryCode: string;
  nominatorPhone?: string;
  nominatorEmail: string;
  nominees: {
    categoryId: string;
    subCategoryId: string;
    contactName: string;
    companyName: string;
    contactEmail: string;
    countryCode: string;
    mobileNo?: string;
  }[];
};

export type NominationResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export type NominationStatusResponse = {
  success: boolean;
  message?: string;
  data?: {
    isActive?: boolean;
    nominationActive?: boolean;
  };
};

export type NominationLookupOption = {
  id: string;
  name: string;
  isActive?: boolean;
  sortOrder?: number;
};

export type NominationLookupResponse = {
  success: boolean;
  message?: string;
  data?: NominationLookupOption[];
};
