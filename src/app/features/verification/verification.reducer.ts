import { createReducer, on } from '@ngrx/store';
import { VerificationActions } from './verification.actions';
import { PostalAddress, VerificationState } from './verification.models';

export const VERIFICATION_FEATURE_KEY = 'verification';

export const DEFAULT_CANONICAL_ADDRESS: PostalAddress = {
  line1: '410 Harborview Plaza',
  city: 'Seattle',
  state: 'WA',
  postalCode: '98101',
};

export const initialVerificationState: VerificationState = {
  accountId: 'MFS-8841-209',
  accountHolder: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  phone: '555-0192',
  tier: 'Institutional Custody & Private Wealth',
  advisoryContact: 'Jordan Taylor',
  advisoryEmail: 'jordan.taylor@example.com',
  advisoryPhone: '555-0148',
  taxDeliveryPreference: 'Certified Mail + Electronic Vault',
  address: { ...DEFAULT_CANONICAL_ADDRESS },
  draftAddress: { ...DEFAULT_CANONICAL_ADDRESS },
  validatedAddress: { ...DEFAULT_CANONICAL_ADDRESS },
  verificationToken: null,
  validatedAt: '2026-10-14T16:40:00.000Z',
  validationStatus: 'idle',
  validationError: null,
  saveStatus: 'idle',
  saveError: null,
  lastSavedAt: '2026-10-14T16:40:00.000Z',
  profileLoaded: false,
};

export const verificationReducer = createReducer(
  initialVerificationState,

  on(VerificationActions.loadProfileSuccess, (state, { profile }) => ({
    ...state,
    accountId: profile.accountId,
    accountHolder: profile.accountHolder,
    email: profile.email,
    phone: profile.phone,
    tier: profile.tier,
    advisoryContact: profile.advisoryContact,
    advisoryEmail: profile.advisoryEmail,
    advisoryPhone: profile.advisoryPhone,
    taxDeliveryPreference: profile.taxDeliveryPreference,
    address: { ...profile.address },
    draftAddress: { ...profile.address },
    validatedAddress: { ...profile.address },
    verificationToken: profile.verificationToken,
    validatedAt: profile.lastVerifiedAt,
    validationStatus: 'valid' as const,
    validationError: null,
    lastSavedAt: profile.lastVerifiedAt,
    profileLoaded: true,
  })),

  on(VerificationActions.loadProfileFailure, (state, { error }) => ({
    ...state,
    validationError: error,
  })),

  // Updates active address fields and marks validation as in-flight
  on(VerificationActions.addressDraftChanged, (state, { address }) => ({
    ...state,
    address: { ...address },
    draftAddress: { ...address },
    validationStatus: 'validating' as const,
    validationError: null,
    saveStatus: 'idle' as const,
    saveError: null,
  })),

  on(
    VerificationActions.validateAddressSuccess,
    (state, { normalized, verificationToken, validatedAt }) => ({
      ...state,
      validatedAddress: { ...normalized },
      verificationToken,
      validatedAt,
      validationStatus: 'valid' as const,
      validationError: null,
    })
  ),

  on(VerificationActions.validateAddressFailure, (state, { error, status }) => ({
    ...state,
    verificationToken: null,
    validationStatus: status === 422 || status === 400 ? ('invalid' as const) : ('error' as const),
    validationError: error,
  })),

  on(VerificationActions.saveAddressSubmitted, (state) => ({
    ...state,
    saveStatus: 'saving' as const,
    saveError: null,
  })),

  on(VerificationActions.saveAddressSuccess, (state, { savedAddress, updatedAt }) => ({
    ...state,
    address: { ...savedAddress },
    draftAddress: { ...savedAddress },
    validatedAddress: { ...savedAddress },
    saveStatus: 'saved' as const,
    saveError: null,
    lastSavedAt: updatedAt,
  })),

  on(VerificationActions.saveAddressFailure, (state, { error }) => ({
    ...state,
    saveStatus: 'error' as const,
    saveError: error,
  }))
);
