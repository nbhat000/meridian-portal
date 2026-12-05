import { EntityState } from '@ngrx/entity';

export type ActivityCategory = 'ALL' | 'TAX' | 'COMPLIANCE' | 'CUSTODY' | 'SECURITY';

export interface ActivityItem {
  id: string;
  category: Exclude<ActivityCategory, 'ALL'>;
  severity: 'info' | 'warning' | 'error';
  title: string;
  detail: string;
  actor: string;
  timestamp: string;
  unread: boolean;
  archived: boolean;
}

export interface ActivityFeedState extends EntityState<ActivityItem> {
  selectedCategory: ActivityCategory;
  unreadCount: number;
  lastSyncedAt: string | null;
  loading: boolean;
}
