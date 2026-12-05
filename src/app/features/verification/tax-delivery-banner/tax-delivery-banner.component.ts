import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  selectAccountAddress,
  selectAccountSummary,
  selectLastSavedAt,
} from '../verification.selectors';

@Component({
  selector: 'app-tax-delivery-banner',
  standalone: true,
  templateUrl: './tax-delivery-banner.component.html',
  styleUrl: './tax-delivery-banner.component.scss',
})
export class TaxDeliveryBannerComponent {
  private readonly store = inject(Store);

  protected readonly accountAddress = this.store.selectSignal(selectAccountAddress);
  protected readonly accountSummary = this.store.selectSignal(selectAccountSummary);
  protected readonly lastSavedAt = this.store.selectSignal(selectLastSavedAt);
}
