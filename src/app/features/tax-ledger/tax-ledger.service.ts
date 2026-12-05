import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TaxDocument } from './tax-ledger.models';

@Injectable({ providedIn: 'root' })
export class TaxLedgerService {
  private readonly http = inject(HttpClient);

  getTaxDocuments(): Observable<TaxDocument[]> {
    return this.http.get<TaxDocument[]>('/api/v1/tax-documents');
  }

  archiveDocument(id: string): Observable<TaxDocument> {
    return this.http.patch<TaxDocument>(`/api/v1/tax-documents/${encodeURIComponent(id)}/archive`, {});
  }
}
