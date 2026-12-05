import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { ActivityFeedActions } from './activity-feed.actions';
import { ActivityFeedService } from './activity-feed.service';

@Injectable()
export class ActivityFeedEffects {
  private readonly actions$ = inject(Actions);
  private readonly activityService = inject(ActivityFeedService);

  loadActivityFeed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivityFeedActions.loadActivityFeed),
      mergeMap(() =>
        this.activityService.getActivityFeed().pipe(
          map((items) =>
            ActivityFeedActions.loadActivityFeedSuccess({
              items,
              syncedAt: new Date().toISOString(),
            })
          ),
          catchError((err) =>
            of(ActivityFeedActions.loadActivityFeedFailure({ error: err?.message ?? 'POLL_ERROR' }))
          )
        )
      )
    )
  );

  archiveActivityItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivityFeedActions.archiveActivityItem),
      mergeMap(({ id }) =>
        this.activityService.archiveItem(id).pipe(
          map((item) => ActivityFeedActions.archiveActivityItemSuccess({ item })),
          catchError(() => of({ type: '[Activity Feed] Archive Noop' }))
        )
      )
    )
  );
}
