# TICKET-4182: Out-of-order address verification overwrites, silent validation freeze after 503, and unverified addresses leaking into Tax Delivery banner

| Field | Value |
| --- | --- |
| **Key** | `MFS-4182` |
| **Severity** | SEV-2 (Tax Season Readiness Blocker) |
| **Component** | `meridian-portal` / `features/verification` (NgRx Slice + Effects) |
| **Reported By** | Jordan Taylor (`jordan.taylor@meridian.example`) — Client Servicing Operations |
| **Assigned To** | Core Portal Engineering |
| **Status** | Open — Reproducible in `main` |

---

## Summary

During pre-tax-season servicing drills on `meridian-portal`, operators editing client mailing addresses in **Account & Address Verification** encountered four interrelated state-management defects:

1. **Stale out-of-order validation responses overwrite newer edits:** When an operator types quickly across variable postal gateway latency, an earlier slower `POST /api/v1/address/validate` response resolves *after* a newer faster response and overwrites `validatedAddress` and `verificationToken`. Subsequent submission (`PUT /api/v1/account/address`) fails with `HTTP 409 VERIFICATION_TOKEN_MISMATCH`.
2. **Validation pipeline permanently freezes after a single `503`:** A transient `HTTP 503 UPSTREAM_UNAVAILABLE` from `/api/v1/address/validate` causes the `validateAddress$` NgRx effect stream to terminate silently. All subsequent edits stay stuck in `Validating...` until a full browser reload.
3. **Unverified half-typed addresses leak into the 1099-INT Tax Delivery Banner:** Editing any character in the draft form immediately mutates the canonical `selectAccountAddress` selector consumed by `TaxDeliveryBannerComponent` in the right-hand rail before the operator confirms or saves.
4. **Unsafe concurrent / stale submissions on Save:** Double-clicking **Confirm & Save Address** dispatches parallel `PUT /api/v1/account/address` requests with no in-flight guard, and triggering save after modifying the draft post-validation still transmits the stale `verificationToken`.

---

## Production / Staging Evidence

### 1. Chrome DevTools Network Waterfall (Incident Capture)

```text
T+000ms   POST /api/v1/address/validate   body: { line1: "88 Slow Creek Blvd", ... }       [pending 1400ms]
T+110ms   POST /api/v1/address/validate   body: { line1: "885 Oakridge Way", ... }         [pending  200ms]
T+310ms   <-- 200 OK (885 Oakridge Way)   token: ver_9d41e0a8b21c   (UI shows Valid)
T+1400ms  <-- 200 OK (88 Slow Creek Blvd) token: ver_31a7c0994f12   (OVERWRITES token in store!)
T+1850ms  PUT  /api/v1/account/address    body: { address: "885 Oakridge Way", verificationToken: "ver_31a7c0994f12" }
T+2010ms  <-- 409 Conflict                { error: "VERIFICATION_TOKEN_MISMATCH" }
```

### 2. Effect Stream Termination Trace

```text
POST /api/v1/address/validate (postalCode: "99999") --> 503 UPSTREAM_UNAVAILABLE
[NgRx] VerificationActions.validateAddressFailure dispatched
[NgRx] Subsequent VerificationActions.addressDraftChanged dispatched (postalCode: "98101")
       --> 0 network requests issued; validateAddress$ outer observable completed on catchError.
```

---

## Strict Engineering Constraints

Any fix to `src/app/features/verification/` **must** satisfy all four constraints below:

1. **Constraint 1 — Backend API contract cannot be changed:** `mock-api/server.mjs` represents an external upstream servicing gateway. No ETags, sequence numbers, or server-side session headers may be added to the backend endpoints.
2. **Constraint 2 — Non-blocking form editing:** All address inputs must remain interactive and responsive while validation requests are in flight (do not disable form inputs during background validation).
3. **Constraint 3 — Selective transient retry policy:** Transient `HTTP 503` and `HTTP 429` responses from `/api/v1/address/validate` must retry up to **2 times** with backoff while keeping the effect alive on exhaustion. Deterministic client errors (`HTTP 400` and `HTTP 422`) must fail immediately with **zero** retries.
4. **Constraint 4 — Canonical address isolation:** `selectAccountAddress` (consumed by `TaxDeliveryBannerComponent` and downstream tax ledger views) must **only** reflect the initial loaded profile address or a confirmed `HTTP 200` response from `PUT /api/v1/account/address` — never unverified draft edits or unsaved validation previews.

---

## Acceptance Criteria & Existing Regression Suite

Failing regression specs reproducing this incident have already been checked into the repository:

- Unit tests: `npm test`
  - `src/app/features/verification/verification.effects.spec.ts`
  - `src/app/features/verification/verification.reducer.spec.ts`
- End-to-end test: `npm run test:e2e`
  - `e2e/address-verification.spec.ts`
