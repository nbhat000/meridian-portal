import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PostalAddress } from '../../../features/verification/verification.models';

@Component({
  selector: 'app-confirmation-drawer',
  standalone: true,
  templateUrl: './confirmation-drawer.component.html',
  styleUrl: './confirmation-drawer.component.scss',
})
export class ConfirmationDrawerComponent {
  @Input() open = false;
  @Input() currentAddress: PostalAddress | null = null;
  @Input() candidateAddress: PostalAddress | null = null;
  @Input() verificationToken: string | null = null;

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly confirmed = new EventEmitter<void>();

  onBackdropClick(): void {
    this.closed.emit();
  }

  onConfirm(): void {
    this.confirmed.emit();
    this.closed.emit();
  }
}
