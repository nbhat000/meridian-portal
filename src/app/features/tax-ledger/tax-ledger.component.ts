import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TaxDeliveryBannerComponent } from '../verification/tax-delivery-banner/tax-delivery-banner.component';
import { TaxLedgerActions } from './tax-ledger.actions';
import { TaxDocument } from './tax-ledger.models';
import {
  selectAllTaxDocuments,
  selectTaxLedgerFilters,
  selectTaxLedgerLoading,
  selectTaxLedgerSummary,
  selectTotalTaxDocumentCount,
} from './tax-ledger.selectors';

@Component({
  selector: 'app-tax-ledger',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, TaxDeliveryBannerComponent],
  templateUrl: './tax-ledger.component.html',
  styleUrl: './tax-ledger.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TaxLedgerComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly allDocuments = this.store.selectSignal(selectAllTaxDocuments);
  protected readonly totalLoaded = this.store.selectSignal(selectTotalTaxDocumentCount);
  protected readonly loading = this.store.selectSignal(selectTaxLedgerLoading);
  protected readonly filters = this.store.selectSignal(selectTaxLedgerFilters);
  protected readonly summary = this.store.selectSignal(selectTaxLedgerSummary);

  protected readonly formTypes = ['ALL', '1099-INT', '1099-DIV', '1099-B', '1099-MISC', 'W-2', '1098'];
  protected readonly taxYears = ['ALL', '2025', '2024', '2023', '2022', '2021'];

  ngOnInit(): void {
    this.store.dispatch(TaxLedgerActions.loadTaxDocuments());
  }

  protected get filteredDocuments(): TaxDocument[] {
    const docs = this.allDocuments();
    const { searchQuery, selectedFormType, selectedYear, includeArchived } = this.filters();
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return docs.filter((doc) => {
      if (!includeArchived && doc.archived) {
        return false;
      }
      if (selectedFormType !== 'ALL' && doc.formType !== selectedFormType) {
        return false;
      }
      if (selectedYear !== 'ALL' && String(doc.taxYear) !== selectedYear) {
        return false;
      }
      if (normalizedQuery) {
        const haystack =
          `${doc.id} ${doc.recipientName} ${doc.accountMask} ${doc.formType} ${doc.status}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });
  }

  protected formatAmount(amount: number): string {
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  protected onSearchChange(searchQuery: string): void {
    this.store.dispatch(TaxLedgerActions.updateFilters({ searchQuery }));
  }

  protected onFormTypeChange(selectedFormType: string): void {
    this.store.dispatch(TaxLedgerActions.updateFilters({ selectedFormType }));
  }

  protected onYearChange(selectedYear: string): void {
    this.store.dispatch(TaxLedgerActions.updateFilters({ selectedYear }));
  }

  protected onIncludeArchivedChange(includeArchived: boolean): void {
    this.store.dispatch(TaxLedgerActions.updateFilters({ includeArchived }));
  }

  protected archiveRow(id: string): void {
    this.store.dispatch(TaxLedgerActions.archiveTaxDocument({ id }));
  }
}
