export interface PostalAddress {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface AccountProfileResponse {
  accountId: string;
  accountHolder: string;
  email: string;
  phone: string;
  tier: string;
  advisoryContact: string;
  advisoryEmail: string;
  advisoryPhone: string;
  taxDeliveryPreference: string;
  address: PostalAddress;
  verificationToken: string;
  lastVerifiedAt: string;
}

export interface ValidateAddressResponse {
  normalized: PostalAddress;
  verificationToken: string;
  validatedAt: string;
  simulatedDelayMs?: number;
}

export interface SaveAddressPayload {
  address: PostalAddress;
  verificationToken: string;
}

export interface SaveAddressResponse {
  savedAddress: PostalAddress;
  updatedAt: string;
}

export type ValidationStatus = 'idle' | 'validating' | 'valid' | 'invalid' | 'error';
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface VerificationState {
  accountId: string;
  accountHolder: string;
  email: string;
  phone: string;
  tier: string;
  advisoryContact: string;
  advisoryEmail: string;
  advisoryPhone: string;
  taxDeliveryPreference: string;
  address: PostalAddress;
  draftAddress: PostalAddress;
  validatedAddress: PostalAddress | null;
  verificationToken: string | null;
  validatedAt: string | null;
  validationStatus: ValidationStatus;
  validationError: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
  lastSavedAt: string | null;
  profileLoaded: boolean;
}
