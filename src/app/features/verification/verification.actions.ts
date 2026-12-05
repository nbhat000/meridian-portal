import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AccountProfileResponse, PostalAddress } from './verification.models';

export const VerificationActions = createActionGroup({
  source: 'Verification',
  events: {
    'Load Profile': emptyProps(),
    'Load Profile Success': props<{ profile: AccountProfileResponse }>(),
    'Load Profile Failure': props<{ error: string }>(),

    'Address Draft Changed': props<{ address: PostalAddress }>(),
    'Validate Address Success': props<{
      normalized: PostalAddress;
      verificationToken: string;
      validatedAt: string;
    }>(),
    'Validate Address Failure': props<{ error: string; status?: number }>(),

    'Save Address Submitted': emptyProps(),
    'Save Address Success': props<{ savedAddress: PostalAddress; updatedAt: string }>(),
    'Save Address Failure': props<{ error: string; status?: number }>(),
  },
});
