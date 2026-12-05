import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AccountProfileResponse,
  PostalAddress,
  SaveAddressPayload,
  SaveAddressResponse,
  ValidateAddressResponse,
} from './verification.models';

@Injectable({ providedIn: 'root' })
export class VerificationService {
  private readonly http = inject(HttpClient);

  getAccountProfile(): Observable<AccountProfileResponse> {
    return this.http.get<AccountProfileResponse>('/api/v1/account/profile');
  }

  validateAddress(address: PostalAddress): Observable<ValidateAddressResponse> {
    return this.http.post<ValidateAddressResponse>('/api/v1/address/validate', address);
  }

  saveAddress(
    payload: SaveAddressPayload,
    idempotencyKey?: string
  ): Observable<SaveAddressResponse> {
    const headers = idempotencyKey
      ? new HttpHeaders({ 'Idempotency-Key': idempotencyKey })
      : undefined;
    return this.http.put<SaveAddressResponse>('/api/v1/account/address', payload, { headers });
  }
}
