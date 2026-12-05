import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store, provideStore } from '@ngrx/store';
import { Subject, defer, of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VerificationActions } from './verification.actions';
import { VerificationEffects } from './verification.effects';
import {
  AccountProfileResponse,
  PostalAddress,
  SaveAddressResponse,
  ValidateAddressResponse,
} from './verification.models';
import { VERIFICATION_FEATURE_KEY, verificationReducer } from './verification.reducer';
import {
  selectValidatedAddress,
  selectVerificationToken,
} from './verification.selectors';
import { VerificationService } from './verification.service';

const BASE_PROFILE: AccountProfileResponse = {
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

describe('VerificationEffects', () => {
  let actions$: Subject<Action>;
  let effects: VerificationEffects;
  let store: Store;
  let verificationServiceMock: {
    getAccountProfile: ReturnType<typeof vi.fn>;
    validateAddress: ReturnType<typeof vi.fn>;
    saveAddress: ReturnType<typeof vi.fn>;
  };

  const dispatchInput = (action: Action): void => {
    store.dispatch(action);
    actions$.next(action);
  };

  beforeEach(() => {
    actions$ = new Subject<Action>();
    verificationServiceMock = {
      getAccountProfile: vi.fn(),
      validateAddress: vi.fn(),
      saveAddress: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideStore({ [VERIFICATION_FEATURE_KEY]: verificationReducer }),
        provideMockActions(() => actions$),
        VerificationEffects,
        { provide: VerificationService, useValue: verificationServiceMock },
      ],
    });

    store = TestBed.inject(Store);
    effects = TestBed.inject(VerificationEffects);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('validates a single address edit on happy path and emits validateAddressSuccess', () => {
    const candidate: PostalAddress = {
      line1: '1250 Oakridge Way',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
    };
    const apiResponse: ValidateAddressResponse = {
      normalized: candidate,
      verificationToken: 'ver_oakridge78701',
      validatedAt: '2026-12-05T15:00:00.000Z',
    };
    verificationServiceMock.validateAddress.mockReturnValue(of(apiResponse));

    const emitted: Action[] = [];
    const sub = effects.validateAddress$.subscribe((action) => {
      emitted.push(action);
      store.dispatch(action);
    });

    dispatchInput(VerificationActions.addressDraftChanged({ address: candidate }));

    expect(verificationServiceMock.validateAddress).toHaveBeenCalledTimes(1);
    expect(emitted).toEqual([
      VerificationActions.validateAddressSuccess({
        normalized: candidate,
        verificationToken: 'ver_oakridge78701',
        validatedAt: '2026-12-05T15:00:00.000Z',
      }),
    ]);

    sub.unsubscribe();
  });

  it('saves verified address on happy path and emits saveAddressSuccess', () => {
    store.dispatch(VerificationActions.loadProfileSuccess({ profile: BASE_PROFILE }));

    const saveResponse: SaveAddressResponse = {
      savedAddress: BASE_PROFILE.address,
      updatedAt: '2026-12-05T15:02:00.000Z',
    };
    verificationServiceMock.saveAddress.mockReturnValue(of(saveResponse));

    const emitted: Action[] = [];
    const sub = effects.saveAddress$.subscribe((action) => {
      emitted.push(action);
      store.dispatch(action);
    });

    dispatchInput(VerificationActions.saveAddressSubmitted());

    expect(verificationServiceMock.saveAddress).toHaveBeenCalledTimes(1);
    expect(verificationServiceMock.saveAddress).toHaveBeenCalledWith({
      address: BASE_PROFILE.address,
      verificationToken: 'ver_410harbor98101',
    });
    expect(emitted).toEqual([
      VerificationActions.saveAddressSuccess({
        savedAddress: BASE_PROFILE.address,
        updatedAt: '2026-12-05T15:02:00.000Z',
      }),
    ]);

    sub.unsubscribe();
  });

  it('discards stale out-of-order validation response when newer edit resolves first', async () => {
    vi.useFakeTimers();

    const slowFirstDraft: PostalAddress = {
      line1: '88 Slow Creek Blvd',
      city: 'Denver',
      state: 'CO',
      postalCode: '80202',
    };
    const fastSecondDraft: PostalAddress = {
      line1: '885 Oakridge Way',
      city: 'Denver',
      state: 'CO',
      postalCode: '80202',
    };

    const slowFirstResponse$ = new Subject<ValidateAddressResponse>();
    const fastSecondResponse$ = new Subject<ValidateAddressResponse>();

    verificationServiceMock.validateAddress.mockImplementation((addr: PostalAddress) => {
      return addr.line1 === slowFirstDraft.line1 ? slowFirstResponse$ : fastSecondResponse$;
    });

    const emitted: Action[] = [];
    const sub = effects.validateAddress$.subscribe((action) => {
      emitted.push(action);
      store.dispatch(action);
    });

    dispatchInput(VerificationActions.addressDraftChanged({ address: slowFirstDraft }));
    await vi.advanceTimersByTimeAsync(350);

    dispatchInput(VerificationActions.addressDraftChanged({ address: fastSecondDraft }));
    await vi.advanceTimersByTimeAsync(350);

    // Newer validation finishes first (200ms fast path)
    fastSecondResponse$.next({
      normalized: fastSecondDraft,
      verificationToken: 'ver_fast_885oakridge',
      validatedAt: '2026-12-05T15:03:00.200Z',
    });
    fastSecondResponse$.complete();

    // Earlier validation finishes later (1400ms slow path) and MUST NOT overwrite newer state
    slowFirstResponse$.next({
      normalized: slowFirstDraft,
      verificationToken: 'ver_stale_88slow',
      validatedAt: '2026-12-05T15:03:01.400Z',
    });
    slowFirstResponse$.complete();

    expect(store.selectSignal(selectVerificationToken)()).toBe('ver_fast_885oakridge');
    expect(store.selectSignal(selectValidatedAddress)()).toEqual(fastSecondDraft);

    sub.unsubscribe();
  });

  it('keeps validateAddress$ effect alive after transient 503 error and retries transient failures without retrying 422', async () => {
    vi.useFakeTimers();

    const attemptsByZip: Record<string, number> = {
      '99999': 0,
      '00000': 0,
      '98101': 0,
    };

    verificationServiceMock.validateAddress.mockImplementation((addr: PostalAddress) =>
      defer(() => {
        attemptsByZip[addr.postalCode] = (attemptsByZip[addr.postalCode] ?? 0) + 1;

        if (addr.postalCode === '99999') {
          return throwError(
            () =>
              new HttpErrorResponse({
                status: 503,
                error: { error: 'UPSTREAM_UNAVAILABLE' },
              })
          );
        }

        if (addr.postalCode === '00000') {
          return throwError(
            () =>
              new HttpErrorResponse({
                status: 422,
                error: { error: 'INVALID_POSTAL_CODE' },
              })
          );
        }

        // For 98101: first attempt fails with transient 503, retry #1 succeeds with 200
        if (attemptsByZip['98101'] === 1) {
          return throwError(
            () =>
              new HttpErrorResponse({
                status: 503,
                error: { error: 'UPSTREAM_UNAVAILABLE' },
              })
          );
        }

        return of({
          normalized: addr,
          verificationToken: 'ver_recovered_98101',
          validatedAt: '2026-12-05T15:04:00.000Z',
        });
      })
    );

    const sub = effects.validateAddress$.subscribe((action) => {
      store.dispatch(action);
    });

    // 1. Exhaust transient 503 (1 initial + 2 backoff retries = 3 calls), effect must stay alive
    dispatchInput(
      VerificationActions.addressDraftChanged({
        address: { line1: '215 Pinecrest Ave', city: 'Seattle', state: 'WA', postalCode: '99999' },
      })
    );
    await vi.advanceTimersByTimeAsync(10_000);
    expect(attemptsByZip['99999']).toBe(3);

    // 2. Deterministic 422 must fail immediately with 0 retries (1 call total)
    dispatchInput(
      VerificationActions.addressDraftChanged({
        address: { line1: '215 Pinecrest Ave', city: 'Seattle', state: 'WA', postalCode: '00000' },
      })
    );
    await vi.advanceTimersByTimeAsync(10_000);
    expect(attemptsByZip['00000']).toBe(1);

    // 3. Subsequent valid edit recovers after a single transient 503 retry
    const validRecovery: PostalAddress = {
      line1: '215 Pinecrest Ave',
      city: 'Seattle',
      state: 'WA',
      postalCode: '98101',
    };
    dispatchInput(VerificationActions.addressDraftChanged({ address: validRecovery }));
    await vi.advanceTimersByTimeAsync(10_000);

    expect(attemptsByZip['98101']).toBe(2);
    expect(store.selectSignal(selectVerificationToken)()).toBe('ver_recovered_98101');

    sub.unsubscribe();
  });

  it('prevents duplicate concurrent saves and rejects save if draft changed after validation token was issued', () => {
    store.dispatch(VerificationActions.loadProfileSuccess({ profile: BASE_PROFILE }));

    const pendingPut$ = new Subject<SaveAddressResponse>();
    verificationServiceMock.saveAddress.mockReturnValue(pendingPut$);

    const emitted: Action[] = [];
    const sub = effects.saveAddress$.subscribe((action) => {
      emitted.push(action);
      store.dispatch(action);
    });

    // Simulate rapid double-click while PUT request is in flight
    dispatchInput(VerificationActions.saveAddressSubmitted());
    dispatchInput(VerificationActions.saveAddressSubmitted());

    expect(verificationServiceMock.saveAddress).toHaveBeenCalledTimes(1);

    pendingPut$.next({
      savedAddress: BASE_PROFILE.address,
      updatedAt: '2026-12-05T15:05:00.000Z',
    });
    pendingPut$.complete();

    // Now mutate draft after validation without completing a fresh validation cycle
    verificationServiceMock.saveAddress.mockClear();
    dispatchInput(
      VerificationActions.addressDraftChanged({
        address: {
          line1: '410 Harborview Plaza Suite 900',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
        },
      })
    );

    dispatchInput(VerificationActions.saveAddressSubmitted());

    // Must not transmit PUT with stale token from previous address
    expect(verificationServiceMock.saveAddress).not.toHaveBeenCalled();

    sub.unsubscribe();
  });
});
