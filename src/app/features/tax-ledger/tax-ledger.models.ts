import { EntityState } from '@ngrx/entity';

export type TaxFormType = '1099-INT' | '1099-DIV' | '1099-B' | '1099-MISC' | 'W-2' | '1098';
export type TaxDocStatus = 'Issued' | 'Corrected' | 'Pending Review' | 'Archived';

export interface TaxDocument {
  id: string;
  taxYear: number;
  formType: TaxFormType;
  accountMask: string;
  recipientName: string;
  recipientTinMasked: string;
  reportedAmount: number;
  deliveryMethod: 'Certified Mail' | 'Electronic Vault' | 'Dual Delivery';
  status: TaxDocStatus;
  archived: boolean;
  issuedAt: string;
}

export interface TaxLedgerState extends EntityState<TaxDocument> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
  searchQuery: string;
  selectedFormType: string;
  selectedYear: string;
  includeArchived: boolean;
  cachedActiveCount: number;
  cachedTotalAmount: number;
}
