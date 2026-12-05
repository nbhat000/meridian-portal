import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TAX_LEDGER_FEATURE_KEY, taxDocumentAdapter } from './tax-ledger.reducer';
import { TaxLedgerState } from './tax-ledger.models';

export const selectTaxLedgerState =
  createFeatureSelector<TaxLedgerState>(TAX_LEDGER_FEATURE_KEY);

const { selectAll, selectTotal } = taxDocumentAdapter.getSelectors(selectTaxLedgerState);

export const selectAllTaxDocuments = selectAll;
export const selectTotalTaxDocumentCount = selectTotal;

export const selectTaxLedgerLoading = createSelector(
  selectTaxLedgerState,
  (state) => state.loading
);

export const selectTaxLedgerLoaded = createSelector(
  selectTaxLedgerState,
  (state) => state.loaded
);

export const selectTaxLedgerFilters = createSelector(selectTaxLedgerState, (state) => ({
  searchQuery: state.searchQuery,
  selectedFormType: state.selectedFormType,
  selectedYear: state.selectedYear,
  includeArchived: state.includeArchived,
}));

export const selectTaxLedgerSummary = createSelector(selectTaxLedgerState, (state) => ({
  cachedActiveCount: state.cachedActiveCount,
  cachedTotalAmount: state.cachedTotalAmount,
}));
