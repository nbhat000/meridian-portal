import { createFeatureSelector, createSelector } from '@ngrx/store';
import { VERIFICATION_FEATURE_KEY } from './verification.reducer';
import { VerificationState } from './verification.models';

export const selectVerificationState =
  createFeatureSelector<VerificationState>(VERIFICATION_FEATURE_KEY);

export const selectAccountAddress = createSelector(
  selectVerificationState,
  (state) => state.address
);

export const selectDraftAddress = createSelector(
  selectVerificationState,
  (state) => state.draftAddress
);

export const selectValidatedAddress = createSelector(
  selectVerificationState,
  (state) => state.validatedAddress
);

export const selectVerificationToken = createSelector(
  selectVerificationState,
  (state) => state.verificationToken
);

export const selectValidationStatus = createSelector(
  selectVerificationState,
  (state) => state.validationStatus
);

export const selectValidationError = createSelector(
  selectVerificationState,
  (state) => state.validationError
);

export const selectSaveStatus = createSelector(
  selectVerificationState,
  (state) => state.saveStatus
);

export const selectSaveError = createSelector(
  selectVerificationState,
  (state) => state.saveError
);

export const selectLastSavedAt = createSelector(
  selectVerificationState,
  (state) => state.lastSavedAt
);

export const selectProfileLoaded = createSelector(
  selectVerificationState,
  (state) => state.profileLoaded
);

export const selectAccountSummary = createSelector(selectVerificationState, (state) => ({
  accountId: state.accountId,
  accountHolder: state.accountHolder,
  email: state.email,
  phone: state.phone,
  tier: state.tier,
  advisoryContact: state.advisoryContact,
  advisoryEmail: state.advisoryEmail,
  advisoryPhone: state.advisoryPhone,
  taxDeliveryPreference: state.taxDeliveryPreference,
}));
