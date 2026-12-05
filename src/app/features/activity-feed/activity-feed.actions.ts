import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ActivityCategory, ActivityItem } from './activity-feed.models';

export const ActivityFeedActions = createActionGroup({
  source: 'Activity Feed',
  events: {
    'Load Activity Feed': emptyProps(),
    'Load Activity Feed Success': props<{ items: ActivityItem[]; syncedAt: string }>(),
    'Load Activity Feed Failure': props<{ error: string }>(),
    'Set Category Filter': props<{ category: ActivityCategory }>(),
    'Archive Activity Item': props<{ id: string }>(),
    'Archive Activity Item Success': props<{ item: ActivityItem }>(),
    'Mark All Read': emptyProps(),
  },
});
