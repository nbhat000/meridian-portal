import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { interval } from 'rxjs';
import { ActivityFeedActions } from './activity-feed.actions';
import { ActivityCategory } from './activity-feed.models';
import {
  selectLastSyncedAt,
  selectSelectedActivityCategory,
  selectUnreadNotificationCount,
  selectVisibleActivityItems,
} from './activity-feed.selectors';

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './activity-feed.component.html',
  styleUrl: './activity-feed.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ActivityFeedComponent implements OnInit {
  private readonly store = inject(Store);

  @Input() compact = false;

  protected readonly categories: ActivityCategory[] = [
    'ALL',
    'TAX',
    'COMPLIANCE',
    'CUSTODY',
    'SECURITY',
  ];

  protected readonly items = this.store.selectSignal(selectVisibleActivityItems);
  protected readonly selectedCategory = this.store.selectSignal(selectSelectedActivityCategory);
  protected readonly unreadCount = this.store.selectSignal(selectUnreadNotificationCount);
  protected readonly lastSyncedAt = this.store.selectSignal(selectLastSyncedAt);

  protected pollTick = 0;

  ngOnInit(): void {
    this.store.dispatch(ActivityFeedActions.loadActivityFeed());

    interval(1000).subscribe((tick) => {
      this.pollTick = tick + 1;
      this.store.dispatch(ActivityFeedActions.loadActivityFeed());
    });
  }

  protected selectCategory(category: ActivityCategory): void {
    this.store.dispatch(ActivityFeedActions.setCategoryFilter({ category }));
  }

  protected archive(id: string): void {
    this.store.dispatch(ActivityFeedActions.archiveActivityItem({ id }));
  }

  protected markAllRead(): void {
    this.store.dispatch(ActivityFeedActions.markAllRead());
  }
}
