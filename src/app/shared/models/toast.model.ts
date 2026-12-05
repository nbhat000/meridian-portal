export type ToastVariant = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  variant: ToastVariant;
  createdAt: number;
}
