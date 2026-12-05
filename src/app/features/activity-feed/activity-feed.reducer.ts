import { EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { ActivityFeedActions } from './activity-feed.actions';
import { ActivityFeedState, ActivityItem } from './activity-feed.models';

export const ACTIVITY_FEED_FEATURE_KEY = 'activityFeed';

export const activityAdapter: EntityAdapter<ActivityItem> = createEntityAdapter<ActivityItem>({
  selectId: (item) => item.id,
  sortComparer: (a, b) => b.timestamp.localeCompare(a.timestamp),
});

export const initialActivityFeedState: ActivityFeedState = activityAdapter.getInitialState({
  selectedCategory: 'ALL',
  unreadCount: 0,
  lastSyncedAt: null,
  loading: false,
});

export const activityFeedReducer = createReducer(
  initialActivityFeedState,

  on(ActivityFeedActions.loadActivityFeed, (state) => ({
    ...state,
    loading: true,
  })),

  on(ActivityFeedActions.loadActivityFeedSuccess, (state, { items, syncedAt }) =>
    activityAdapter.upsertMany(items, {
      ...state,
      loading: false,
      lastSyncedAt: syncedAt,
      unreadCount: items.filter((item) => item.unread && !item.archived).length,
    })
  ),

  on(ActivityFeedActions.loadActivityFeedFailure, (state) => ({
    ...state,
    loading: false,
  })),

  on(ActivityFeedActions.setCategoryFilter, (state, { category }) => ({
    ...state,
    selectedCategory: category,
  })),

  on(ActivityFeedActions.archiveActivityItem, (state, { id }) =>
    activityAdapter.updateOne(
      { id, changes: { archived: true, unread: false } },
      {
        ...state,
        unreadCount: Math.max(0, state.unreadCount - 1),
      }
    )
  ),

  on(ActivityFeedActions.markAllRead, (state) => {
    const updates = (state.ids as string[]).map((id) => ({
      id,
      changes: { unread: false },
    }));
    return activityAdapter.updateMany(updates, {
      ...state,
      unreadCount: 0,
    });
  })
);
