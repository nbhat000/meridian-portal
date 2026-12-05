import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ACTIVITY_FEED_FEATURE_KEY, activityAdapter } from './activity-feed.reducer';
import { ActivityFeedState } from './activity-feed.models';

export const selectActivityFeedState =
  createFeatureSelector<ActivityFeedState>(ACTIVITY_FEED_FEATURE_KEY);

const { selectAll } = activityAdapter.getSelectors(selectActivityFeedState);

export const selectAllActivityItems = selectAll;

export const selectSelectedActivityCategory = createSelector(
  selectActivityFeedState,
  (state) => state.selectedCategory
);

export const selectVisibleActivityItems = createSelector(
  selectAllActivityItems,
  selectSelectedActivityCategory,
  (items, category) =>
    items.filter(
      (item) => !item.archived && (category === 'ALL' || item.category === category)
    )
);

export const selectUnreadNotificationCount = createSelector(
  selectActivityFeedState,
  (state) => state.unreadCount
);

export const selectLastSyncedAt = createSelector(
  selectActivityFeedState,
  (state) => state.lastSyncedAt
);
