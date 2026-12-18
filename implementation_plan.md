# Unworn — Implementation Plan

Based on [AGENTS.md](file:///c:/Users/HP/Desktop/Unworn/AGENTS.md) and [prompt.md](file:///c:/Users/HP/Desktop/Unworn/prompt.md).

## Full Blueprint Roadmap

| Phase | Scope | Key Deliverables |
| --- | --- | --- |
| **Phase 1 (B1)** | Backend scaffold & Module 1 (Auth, Profile, Wallet Grant) | `docker-compose.yml` (Postgres 16 + Mailpit), FastAPI skeleton, SQLAlchemy 2.0 models + Alembic migration, Argon2id + httpOnly JWT/refresh rotation, Turnstile & Mailpit stubs, `slowapi` rate limits, `services/wallet.py`, pytest suite, `openapi.json` export |
| **Phase 2 (F1)** | Frontend foundation & Design system | Next.js App Router + Tailwind + shadcn/ui + Framer Motion + TanStack Query + RHF/Zod, `tokens.css` (exact warm editorial thrift palette, Fraunces + Instrument Sans), restyled primitives, signature custom components, auth-aware App Shell, `openapi-typescript`/`openapi-fetch` client + `/api/*` rewrite, `/design` style guide |
| **Phase 3 (B2 + F2)** | Listings + Defect Stub & Auth/Onboarding UI | Listings, media upload, feed scoring, `integrity`/`defect_stub`, `/register`, `/login`, `/verify-email`, `/onboarding`, `/me`, `/me/wants`, `/settings` |
| **Phase 4 (B3 + F3)** | Wallet/Bids/Swaps/Exchanges/Lineage & Marketplace UI | Row-locked escrow & ledger transfers, `/browse`, `/swipe`, `/listing/[id]`, `/sell`, `/me/wishlist` |
| **Phase 5 (B4 + F4 + F5 + D)** | Scheduler, Seed, Exchange UI, Mock Screens & De-slop Audit | APScheduler jobs, `/dev/advance-time`, `seed.py`, `/wallet`, `/exchanges`, `/me/impact`, mock screens (`/messages`, `/map`, `/notifications`, `/admin`), Playwright 390px/1280px audit |

---

## Current Execution Scope: Phase 1 (B1) + Phase 2 (F1)

### Phase 1: Backend Scaffold & Module 1 (`B1`)
1. **Infrastructure & Docs**:
   - `docker-compose.yml` with `postgres:16-alpine` (port 5432, healthcheck) and `axllent/mailpit` (SMTP 1025, UI 8025).
   - `README.md` with setup, test, migration, and verification instructions.
   - `backend/pyproject.toml` & `backend/requirements.txt` + `.env.example`.
2. **Database & Models (`backend/app/models/`)**:
   - Base mixin with UUID `id`, `created_at`, `updated_at` (tz-aware).
   - `users`, `profiles`, `email_tokens`, `refresh_tokens`, `wants`, `wallets`, `token_ledger`, `settings`.
   - Alembic config + `0001_module1_initial.py` migration seeding default economy settings (`welcome_grant=50`, `bid_window_hours=72`, `return_window_hours=48`, `auto_confirm_days=3`, `max_starting_bid=200`).
3. **Core Infrastructure & Dependencies (`backend/app/`)**:
   - `config.py` (`pydantic-settings`), `db.py` (SQLAlchemy 2.0 engine/session), `errors.py` (`{code, message, fields?}` error envelope).
   - `services/security.py` (Argon2id via `argon2-cffi`, JWT access tokens, SHA-256 hashed opaque tokens).
   - `services/turnstile.py` (`STUB` dependency using Cloudflare test secret `1x0000000000000000000000000000000AA` when `TURNSTILE_ENABLED=false`).
   - `services/emailer.py` (`Emailer` interface + `SMTPEmailer` for Mailpit + `InMemoryEmailer` for tests).
   - `services/wallet.py` (`SELECT ... FOR UPDATE` transactions, `create_wallet_with_grant` creating `locked=50` + `'grant'` ledger row, invariant verification).
   - `deps.py` (`current_user`, `require_verified`, `require_admin`, `get_emailer`, `verify_turnstile`).
4. **Module 1 Routers & Services**:
   - `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-verification`, `POST /auth/login` (allows unverified login; sets httpOnly `SameSite=Lax` cookies), `POST /auth/logout`, `POST /auth/refresh` (rotation + replay family revocation), `POST /auth/forgot-password`, `POST /auth/reset-password`.
   - `GET /me` (includes `email_verified`), `PATCH /me/profile`, `PATCH /me/preferences`, `POST /me/password`, `DELETE /me` (409 guard when any open bid, swap offer, or exchange exists), `GET /me/wants`, `PUT /me/wants`.
   - `slowapi` rate limiting on auth routes.
5. **Verification & OpenAPI**:
   - `pytest` suite covering register, duplicate email, email verify, unverified login & `require_verified` guard, refresh rotation & replay revocation, forgot/reset password, profile/preferences/wants, and `DELETE /me` 409 guard.
   - Export `backend/openapi.json`.

### Phase 2: Frontend Foundation (`F1`)
1. **Scaffold & Dependencies (`frontend/`)**:
   - Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Lucide React + TanStack Query + React Hook Form + Zod + `openapi-typescript` + `openapi-fetch`.
   - `next.config.ts` with `/api/*` rewrite to `API_ORIGIN` (`http://127.0.0.1:8000` default).
2. **Design Tokens & Typography**:
   - `src/styles/tokens.css` and Tailwind theme mapped to exact hex palette (`#FAF6EF`, `#FFFFFF`, `#1C1A17`, `#6B655C`, `#E7DFD2`, `#1F4D3A`, `#C4572F`, `#DCE6D5`, `#B8892B`, `#2E7D4F`, `#B7791F`, `#B3382C`).
   - `Fraunces` (headings) + `Instrument_Sans` (UI/body) via `next/font/google`, `tabular-nums` for token numbers.
3. **Restyled shadcn/ui Primitives (`src/components/ui/`)**:
   - `Button`, `Input`, `Select`, `Dialog`, `Sheet`, `Tabs`, `Badge`, `Toast` (+ `Toaster`), `Skeleton` with 10px radius, 1px `line` borders, no heavy shadows, forest focus rings.
4. **Signature Custom Components (`src/components/`)**:
   - `TokenTag`, `ListingCard`, `StatusBadge`, `StepTimeline`, `GarmentPassport`, `ImpactRibbon`, `EmptyState` (custom line SVG), `PageHeader`, `StitchedDivider`.
5. **App Shell & Typed API Client**:
   - `TopNav`, `MobileBottomNav`, `Footer` (auth-aware via `useMe` query).
   - `npm run gen:api` generating `src/lib/api/schema.d.ts` from `../backend/openapi.json`.
   - `src/lib/api/client.ts` & `src/lib/api/hooks.ts` + `QueryClientProvider`.
6. **Style Guide & Verification**:
   - `/design` page displaying every token, primitive, state, custom component, and shell layout; plus clean `/` landing entry.
   - Generate local demo garment images for `/design` (no hotlinks or broken placeholders), run `npm run gen:api`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
