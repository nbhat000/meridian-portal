import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { TaxLedgerActions } from './tax-ledger.actions';
import { TaxLedgerService } from './tax-ledger.service';

@Injectable()
export class TaxLedgerEffects {
  private readonly actions$ = inject(Actions);
  private readonly taxLedgerService = inject(TaxLedgerService);

  loadTaxDocuments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaxLedgerActions.loadTaxDocuments),
      mergeMap(() =>
        this.taxLedgerService.getTaxDocuments().pipe(
          map((documents) => TaxLedgerActions.loadTaxDocumentsSuccess({ documents })),
          catchError((err) =>
            of(TaxLedgerActions.loadTaxDocumentsFailure({ error: err?.message ?? 'LEDGER_ERROR' }))
          )
        )
      )
    )
  );

  archiveTaxDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaxLedgerActions.archiveTaxDocument),
      mergeMap(({ id }) =>
        this.taxLedgerService.archiveDocument(id).pipe(
          map((document) => TaxLedgerActions.archiveTaxDocumentSuccess({ document })),
          catchError(() => of({ type: '[Tax Ledger] Archive Noop' }))
        )
      )
    )
  );
}
