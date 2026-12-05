import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectUnreadNotificationCount } from './features/activity-feed/activity-feed.selectors';
import { selectAccountSummary } from './features/verification/verification.selectors';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly store = inject(Store);
  private readonly document = inject(DOCUMENT);

  protected readonly theme = signal<'light' | 'dark'>('light');
  protected readonly accountSummary = this.store.selectSignal(selectAccountSummary);
  protected readonly unreadNotifications = this.store.selectSignal(selectUnreadNotificationCount);

  protected toggleTheme(): void {
    const next = this.theme() === 'light' ? 'dark' : 'light';
    this.theme.set(next);
    this.document.documentElement.setAttribute('data-theme', next);
  }
}
