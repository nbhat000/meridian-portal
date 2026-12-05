import { EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { TaxLedgerActions } from './tax-ledger.actions';
import { TaxDocument, TaxLedgerState } from './tax-ledger.models';

export const TAX_LEDGER_FEATURE_KEY = 'taxLedger';

export const taxDocumentAdapter: EntityAdapter<TaxDocument> = createEntityAdapter<TaxDocument>({
  selectId: (doc) => doc.id,
});

export const initialTaxLedgerState: TaxLedgerState = taxDocumentAdapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
  searchQuery: '',
  selectedFormType: 'ALL',
  selectedYear: 'ALL',
  includeArchived: false,
  cachedActiveCount: 0,
  cachedTotalAmount: 0,
});

export const taxLedgerReducer = createReducer(
  initialTaxLedgerState,

  on(TaxLedgerActions.loadTaxDocuments, (state) => ({
    ...state,
    loading: !state.loaded,
    error: null,
  })),

  on(TaxLedgerActions.loadTaxDocumentsSuccess, (state, { documents }) => {
    const activeDocs = documents.filter((d) => !d.archived);
    const totalAmount = activeDocs.reduce((sum, d) => sum + d.reportedAmount, 0);
    return taxDocumentAdapter.setAll(documents, {
      ...state,
      loading: false,
      loaded: true,
      cachedActiveCount: activeDocs.length,
      cachedTotalAmount: totalAmount,
    });
  }),

  on(TaxLedgerActions.loadTaxDocumentsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(TaxLedgerActions.updateFilters, (state, changes) => ({
    ...state,
    searchQuery: changes.searchQuery ?? state.searchQuery,
    selectedFormType: changes.selectedFormType ?? state.selectedFormType,
    selectedYear: changes.selectedYear ?? state.selectedYear,
    includeArchived: changes.includeArchived ?? state.includeArchived,
  })),

  on(TaxLedgerActions.archiveTaxDocument, (state, { id }) =>
    taxDocumentAdapter.updateOne(
      { id, changes: { archived: true, status: 'Archived' } },
      state
    )
  )
);
