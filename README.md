# Meridian Portal

Client custody servicing, postal address verification, and year-end tax document portal for **Meridian Financial Services**.

Licensed under the [MIT License](./LICENSE).

## Tech Stack

- **Application:** Angular 21 LTS (Standalone Components, Reactive Forms, SCSS, Strict TypeScript)
- **State Management:** NgRx 21 (`@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/store-devtools`) & RxJS 7.8
- **Local Servicing API:** Express 5 (`mock-api/server.mjs` on port `4300`, proxied via `proxy.conf.json`)
- **Testing:** Vitest (`@angular/build:unit-test`, `@ngrx/effects/testing`) and Playwright (`@playwright/test`)

## Local Development

```bash
npm install
npm run dev
```

- Web portal: `http://localhost:4200`
- Mock servicing API: `http://127.0.0.1:4300/api/v1/health`

## NPM Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Runs `mock-api/server.mjs` (`:4300`) and `ng serve` (`:4200`) concurrently |
| `npm run build` | Builds production bundle with strict TypeScript and template checks |
| `npm test` | Runs Vitest unit tests (`ng test --watch=false`) |
| `npm run test:e2e` | Runs Playwright E2E suite (`e2e/address-verification.spec.ts`) |

## Workspace Overview

- `src/app/features/verification/` — Account profile & mailing address verification workflow, NgRx state slice, and downstream `TaxDeliveryBannerComponent`.
- `src/app/features/tax-ledger/` — 5-year regulatory filing ledger (`1099-INT`, `1099-DIV`, `1099-B`, `1099-MISC`, `W-2`, `1098`) backed by `@ngrx/entity`.
- `src/app/features/activity-feed/` — Live custody servicing and compliance audit stream.
- `src/app/shared/` — Light/dark SCSS theme tokens (`_tokens.scss`), slide-over confirmation drawer, and toast notifications.
- `docs/TICKET-4182-address-verification-race.md` — Active incident report and constraints for `MFS-4182`.
