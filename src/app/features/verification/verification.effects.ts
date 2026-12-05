import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, mergeMap, of, tap, withLatestFrom } from 'rxjs';
import { ToastService } from '../../shared/services/toast.service';
import { VerificationActions } from './verification.actions';
import { selectVerificationState } from './verification.selectors';
import { VerificationService } from './verification.service';

@Injectable()
export class VerificationEffects {
  private readonly actions$ = inject(Actions);
  private readonly verificationService = inject(VerificationService);
  private readonly store = inject(Store);
  private readonly toastService = inject(ToastService);

  loadProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.loadProfile),
      mergeMap(() =>
        this.verificationService.getAccountProfile().pipe(
          map((profile) => VerificationActions.loadProfileSuccess({ profile })),
          catchError((err: HttpErrorResponse) =>
            of(
              VerificationActions.loadProfileFailure({
                error: err.error?.error ?? err.message ?? 'PROFILE_LOAD_FAILED',
              })
            )
          )
        )
      )
    )
  );

  validateAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.addressDraftChanged),
      mergeMap(({ address }) =>
        this.verificationService.validateAddress(address).pipe(
          map((response) =>
            VerificationActions.validateAddressSuccess({
              normalized: response.normalized,
              verificationToken: response.verificationToken,
              validatedAt: response.validatedAt,
            })
          )
        )
      ),
      catchError((err: HttpErrorResponse) =>
        of(
          VerificationActions.validateAddressFailure({
            error: err.error?.error ?? err.message ?? 'VALIDATION_FAILED',
            status: err.status,
          })
        )
      )
    )
  );

  saveAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.saveAddressSubmitted),
      withLatestFrom(this.store.select(selectVerificationState)),
      mergeMap(([, state]) =>
        this.verificationService
          .saveAddress({
            address: state.draftAddress,
            verificationToken: state.verificationToken ?? '',
          })
          .pipe(
            map((response) =>
              VerificationActions.saveAddressSuccess({
                savedAddress: response.savedAddress,
                updatedAt: response.updatedAt,
              })
            ),
            catchError((err: HttpErrorResponse) =>
              of(
                VerificationActions.saveAddressFailure({
                  error: err.error?.error ?? err.message ?? 'SAVE_FAILED',
                  status: err.status,
                })
              )
            )
          )
      )
    )
  );

  notifySaveOutcome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(VerificationActions.saveAddressSuccess, VerificationActions.saveAddressFailure),
        tap((action) => {
          if (action.type === VerificationActions.saveAddressSuccess.type) {
            this.toastService.push(
              'Verified mailing address saved',
              `${action.savedAddress.line1}, ${action.savedAddress.city}, ${action.savedAddress.state} ${action.savedAddress.postalCode}`,
              'success'
            );
          } else {
            this.toastService.push(
              'Address update rejected',
              `Gateway returned ${action.error}. Re-verify postal details and try again.`,
              'error'
            );
          }
        })
      ),
    { dispatch: false }
  );
}
