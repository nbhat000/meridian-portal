import { Injectable, signal } from '@angular/core';
import { ToastMessage, ToastVariant } from '../models/toast.model';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private sequence = 0;
  readonly toasts = signal<ToastMessage[]>([]);

  push(title: string, detail?: string, variant: ToastVariant = 'info', ttlMs = 4800): void {
    const id = `toast-${++this.sequence}`;
    const next: ToastMessage = {
      id,
      title,
      detail,
      variant,
      createdAt: Date.now(),
    };
    this.toasts.update((items) => [next, ...items].slice(0, 4));

    if (ttlMs > 0) {
      setTimeout(() => this.dismiss(id), ttlMs);
    }
  }

  dismiss(id: string): void {
    this.toasts.update((items) => items.filter((item) => item.id !== id));
  }
}
