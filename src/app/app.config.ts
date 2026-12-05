import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { ActivityFeedEffects } from './features/activity-feed/activity-feed.effects';
import {
  ACTIVITY_FEED_FEATURE_KEY,
  activityFeedReducer,
} from './features/activity-feed/activity-feed.reducer';
import { TaxLedgerEffects } from './features/tax-ledger/tax-ledger.effects';
import {
  TAX_LEDGER_FEATURE_KEY,
  taxLedgerReducer,
} from './features/tax-ledger/tax-ledger.reducer';
import { VerificationEffects } from './features/verification/verification.effects';
import {
  VERIFICATION_FEATURE_KEY,
  verificationReducer,
} from './features/verification/verification.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    provideStore({
      [VERIFICATION_FEATURE_KEY]: verificationReducer,
      [TAX_LEDGER_FEATURE_KEY]: taxLedgerReducer,
      [ACTIVITY_FEED_FEATURE_KEY]: activityFeedReducer,
    }),
    provideEffects([VerificationEffects, TaxLedgerEffects, ActivityFeedEffects]),
    provideStoreDevtools({
      maxAge: 30,
      logOnly: !isDevMode(),
      name: 'Meridian Custody Portal',
    }),
  ],
};
