import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, isDevMode, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ActivityFeedComponent } from '../activity-feed/activity-feed.component';
import { ConfirmationDrawerComponent } from '../../shared/components/confirmation-drawer/confirmation-drawer.component';
import { TaxDeliveryBannerComponent } from './tax-delivery-banner/tax-delivery-banner.component';
import { VerificationActions } from './verification.actions';
import {
  selectAccountAddress,
  selectAccountSummary,
  selectDraftAddress,
  selectLastSavedAt,
  selectProfileLoaded,
  selectSaveError,
  selectSaveStatus,
  selectValidatedAddress,
  selectValidationError,
  selectValidationStatus,
  selectVerificationToken,
} from './verification.selectors';

@Component({
  selector: 'app-address-verification',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    TaxDeliveryBannerComponent,
    ConfirmationDrawerComponent,
    ActivityFeedComponent,
  ],
  templateUrl: './address-verification.component.html',
  styleUrl: './address-verification.component.scss',
})
export class AddressVerificationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly devMode = isDevMode();
  protected readonly drawerOpen = signal(false);

  protected readonly accountSummary = this.store.selectSignal(selectAccountSummary);
  protected readonly accountAddress = this.store.selectSignal(selectAccountAddress);
  protected readonly draftAddress = this.store.selectSignal(selectDraftAddress);
  protected readonly validatedAddress = this.store.selectSignal(selectValidatedAddress);
  protected readonly verificationToken = this.store.selectSignal(selectVerificationToken);
  protected readonly validationStatus = this.store.selectSignal(selectValidationStatus);
  protected readonly validationError = this.store.selectSignal(selectValidationError);
  protected readonly saveStatus = this.store.selectSignal(selectSaveStatus);
  protected readonly saveError = this.store.selectSignal(selectSaveError);
  protected readonly lastSavedAt = this.store.selectSignal(selectLastSavedAt);
  private readonly profileLoaded = this.store.selectSignal(selectProfileLoaded);

  protected readonly addressForm = this.fb.nonNullable.group({
    line1: [this.draftAddress().line1, [Validators.required]],
    city: [this.draftAddress().city, [Validators.required]],
    state: [this.draftAddress().state, [Validators.required, Validators.maxLength(2)]],
    postalCode: [this.draftAddress().postalCode, [Validators.required]],
  });

  protected readonly jitterProfileLabel = computed(() => {
    const draft = this.draftAddress();
    if (draft.postalCode.trim() === '99999') {
      return '503 Fault Injection (ZIP 99999)';
    }
    if (draft.postalCode.trim() === '00000') {
      return '422 Unprocessable (ZIP 00000)';
    }
    const slowPath = draft.line1.includes('Slow') || draft.line1.length % 2 === 0;
    return slowPath ? '1400ms Slow Path (even len / "Slow")' : '200ms Fast Path (odd len)';
  });

  ngOnInit(): void {
    if (!this.profileLoaded()) {
      this.store.dispatch(VerificationActions.loadProfile());
    }

    this.actions$
      .pipe(
        ofType(VerificationActions.loadProfileSuccess, VerificationActions.saveAddressSuccess),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((action) => {
        const nextAddress =
          action.type === VerificationActions.loadProfileSuccess.type
            ? action.profile.address
            : action.savedAddress;
        this.addressForm.patchValue(nextAddress, { emitEvent: false });
      });

    this.addressForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((raw) => {
      this.store.dispatch(
        VerificationActions.addressDraftChanged({
          address: {
            line1: raw.line1 ?? '',
            city: raw.city ?? '',
            state: raw.state ?? '',
            postalCode: raw.postalCode ?? '',
          },
        })
      );
    });
  }

  protected onSubmitSave(): void {
    this.store.dispatch(VerificationActions.saveAddressSubmitted());
  }

  protected openConfirmationDrawer(): void {
    this.drawerOpen.set(true);
  }

  protected closeConfirmationDrawer(): void {
    this.drawerOpen.set(false);
  }
}
