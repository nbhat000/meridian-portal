import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { TaxDocument } from './tax-ledger.models';

export const TaxLedgerActions = createActionGroup({
  source: 'Tax Ledger',
  events: {
    'Load Tax Documents': emptyProps(),
    'Load Tax Documents Success': props<{ documents: TaxDocument[] }>(),
    'Load Tax Documents Failure': props<{ error: string }>(),

    'Update Filters': props<{
      searchQuery?: string;
      selectedFormType?: string;
      selectedYear?: string;
      includeArchived?: boolean;
    }>(),

    'Archive Tax Document': props<{ id: string }>(),
    'Archive Tax Document Success': props<{ document: TaxDocument }>(),
  },
});
