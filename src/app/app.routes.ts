import { Routes } from '@angular/router';
import { ActivityFeedComponent } from './features/activity-feed/activity-feed.component';
import { TaxLedgerComponent } from './features/tax-ledger/tax-ledger.component';
import { AddressVerificationComponent } from './features/verification/address-verification.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'verification',
  },
  {
    path: 'verification',
    component: AddressVerificationComponent,
    title: 'Address Verification — Meridian Financial Services',
  },
  {
    path: 'tax-ledger',
    component: TaxLedgerComponent,
    title: 'Tax Document Ledger — Meridian Financial Services',
  },
  {
    path: 'activity',
    component: ActivityFeedComponent,
    title: 'Servicing Activity Feed — Meridian Financial Services',
  },
  {
    path: '**',
    redirectTo: 'verification',
  },
];
