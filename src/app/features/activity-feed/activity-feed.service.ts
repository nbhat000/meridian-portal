import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ActivityItem } from './activity-feed.models';

@Injectable({ providedIn: 'root' })
export class ActivityFeedService {
  private readonly http = inject(HttpClient);

  getActivityFeed(): Observable<ActivityItem[]> {
    return this.http.get<ActivityItem[]>('/api/v1/activity-feed');
  }

  archiveItem(id: string): Observable<ActivityItem> {
    return this.http.patch<ActivityItem>(`/api/v1/activity-feed/${encodeURIComponent(id)}/archive`, {});
  }
}
