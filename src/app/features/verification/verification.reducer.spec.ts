import { describe, expect, it } from 'vitest';
import { VerificationActions } from './verification.actions';
import { AccountProfileResponse, PostalAddress } from './verification.models';
import {
  DEFAULT_CANONICAL_ADDRESS,
  initialVerificationState,
  verificationReducer,
} from './verification.reducer';
import {
  selectAccountAddress,
  selectDraftAddress,
  selectValidationStatus,
  selectVerificationToken,
} from './verification.selectors';

const MOCK_PROFILE: AccountProfileResponse = {
  accountId: 'MFS-8841-209',
  accountHolder: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  phone: '555-0192',
  tier: 'Institutional Custody & Private Wealth',
  advisoryContact: 'Jordan Taylor',
  advisoryEmail: 'jordan.taylor@example.com',
  advisoryPhone: '555-0148',
  taxDeliveryPreference: 'Certified Mail + Electronic Vault',
  address: {
    line1: '410 Harborview Plaza',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98101',
  },
  verificationToken: 'ver_410harbor98101',
  lastVerifiedAt: '2026-10-14T16:40:00.000Z',
};

describe('verificationReducer', () => {
  it('initializes with canonical default state and hydrates profile cleanly', () => {
    const state = verificationReducer(undefined, { type: '@@init' });

    expect(state).toEqual(initialVerificationState);
    expect(selectAccountAddress.projector(state)).toEqual(DEFAULT_CANONICAL_ADDRESS);
    expect(selectValidationStatus.projector(state)).toBe('idle');

    const hydrated = verificationReducer(
      state,
      VerificationActions.loadProfileSuccess({ profile: MOCK_PROFILE })
    );

    expect(selectAccountAddress.projector(hydrated)).toEqual(MOCK_PROFILE.address);
    expect(selectDraftAddress.projector(hydrated)).toEqual(MOCK_PROFILE.address);
    expect(selectVerificationToken.projector(hydrated)).toBe('ver_410harbor98101');
    expect(selectValidationStatus.projector(hydrated)).toBe('valid');
  });

  it('does not pollute canonical selectAccountAddress while user edits unverified draft', () => {
    const hydrated = verificationReducer(
      undefined,
      VerificationActions.loadProfileSuccess({ profile: MOCK_PROFILE })
    );

    const unverifiedDraft: PostalAddress = {
      line1: '999 Half Typed Oak',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
    };

    const duringTyping = verificationReducer(
      hydrated,
      VerificationActions.addressDraftChanged({ address: unverifiedDraft })
    );

    expect(selectDraftAddress.projector(duringTyping)).toEqual(unverifiedDraft);
    // Downstream TaxDeliveryBannerComponent reads selectAccountAddress; must stay on confirmed address
    expect(selectAccountAddress.projector(duringTyping)).toEqual(MOCK_PROFILE.address);

    const afterValidationOnly = verificationReducer(
      duringTyping,
      VerificationActions.validateAddressSuccess({
        normalized: unverifiedDraft,
        verificationToken: 'ver_austin78701',
        validatedAt: '2026-12-05T15:10:00.000Z',
      })
    );

    // Still must not overwrite canonical address until confirmed PUT 200 save
    expect(selectAccountAddress.projector(afterValidationOnly)).toEqual(MOCK_PROFILE.address);

    const afterConfirmedSave = verificationReducer(
      afterValidationOnly,
      VerificationActions.saveAddressSuccess({
        savedAddress: unverifiedDraft,
        updatedAt: '2026-12-05T15:10:05.000Z',
      })
    );

    expect(selectAccountAddress.projector(afterConfirmedSave)).toEqual(unverifiedDraft);
  });
});
