2. Architecture
 Browser (Next.js, TypeScript, Tailwind, shadcn/ui)
      |  same-origin /api/* (Next rewrites, cookies stay first-party)
      v
 FastAPI (Python 3.11)  ----  APScheduler (bid expiry, auto-confirm, escrow release)
      |        \
      |         \__ Stub services: listing_integrity, defect_check (ML service later)
      v
 PostgreSQL 16      Local media volume (/media)      Mailpit (dev email)
Why this stack: FastAPI keeps backend and the later PyTorch defect model in one language. It generates an OpenAPI schema, which lets the frontend get a typed client automatically (the biggest vibe-coding accuracy win). PostgreSQL gives real transactions and row locks, which escrow needs. Next.js gives fast, good-looking pages and easy routing.
Concern
Choice
Frontend
Next.js (App Router) + TypeScript, Tailwind, shadcn/ui, Framer Motion, TanStack Query, React Hook Form + Zod, lucide-react icons
Backend
FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, argon2-cffi, python-jose or PyJWT, slowapi, APScheduler
DB
PostgreSQL via docker-compose
Typed client
openapi-typescript + openapi-fetch generated from /openapi.json
Auth
Argon2id passwords, 15-minute access JWT plus rotating 7-day refresh token, both in httpOnly SameSite=Lax cookies
Images
Upload to /media, serve statically, store paths in DB (S3 or Cloudinary later)
Tests
pytest for wallet and bid rules (these are the ones that must not break)
Repo layout (monorepo)
unworn/
  docker-compose.yml        # postgres, mailpit
  README.md  AGENTS.md      # project rules for the AI tool (see Prompt 0)
  backend/
    app/
      main.py  config.py  db.py  deps.py
      models/      # user, listing, wallet, bid, swap, exchange, lineage, settings
      schemas/     # pydantic request/response models
      routers/     # auth, me, listings, wallet, offers, exchanges, lineage, admin_dev
      services/    # wallet.py (ledger), offers.py, exchanges.py, integrity.py, defect_stub.py, emailer.py
      jobs/        # scheduler.py (expiry, auto-confirm, escrow release)
      seed.py
    alembic/  tests/
  frontend/
    src/app/       # routes
    src/components/ui/        # shadcn primitives
    src/components/           # ListingCard, TokenBadge, StepTimeline, etc.
    src/lib/api/              # generated client + hooks
    src/lib/mocks/            # mock data for modules not built yet
    src/styles/tokens.css
Rule that saves you tonight: define the API contract first (Section 4), let the backend session and the frontend session work in parallel, and regenerate the typed client whenever the backend changes.
3. Data model (PostgreSQL)
All tables have id (UUID), created_at, updated_at.
• users: email (unique), password_hash, email_verified_at, status (active, suspended), role (user, admin), onboarding_done.
• profiles: user_id, display_name, avatar_path, bio, city, preferences (JSONB: categories, sizes, style tags).
• email_tokens: user_id, type (verify, reset), token_hash, expires_at, used_at.
• refresh_tokens: user_id, token_hash, expires_at, revoked_at, replaced_by.
• wants: user_id, category, size, condition (a user has many rows). Feeds the mutual-match highlight.
• listings: seller_id, title, description, category (tops, bottoms, outerwear, dresses_traditional), size, declared_condition (new, like_new, good, fair), accepts_swap, accepts_bids, starting_bid, min_bid, status (draft, published, reserved, exchanged, removed), integrity_passed, defect_result (JSONB: label, class, confidence, stub flag), ai_badge, like_count, current_owner_id.
• listing_images: listing_id, path, position.
• likes (user_id, listing_id) and wishlist_items (user_id, listing_id).
• wallets: user_id (unique), available, held, locked. Invariant: available + held + locked equals the sum of that user’s ledger entries.
• token_ledger: wallet_id, type (grant, unlock, hold, release, transfer_out, transfer_in, refund), amount, ref_type, ref_id, balance_after. Append-only, never updated.
• bids: listing_id, bidder_id, amount, status (active, withdrawn, expired, lost, won), expires_at. Partial unique index on (listing_id, bidder_id) where status = active.
• swap_offers: listing_id, offerer_id, offered_listing_id, selected_listing_id, status (requested, item_selected, confirmed, declined, cancelled).
• exchanges: listing_id, seller_id, buyer_id, kind (swap, bid), bid_id, swap_offer_id, amount, status (awaiting_handover, one_confirmed, completed, return_requested, disputed, cancelled), seller_confirmed_at, buyer_confirmed_at, return_window_ends_at, auto_confirm_at, escrow_released_at.
• garment_ownership: listing_id, owner_id, from_exchange_id, acquired_at, position. First row is the original seller.
• sustainability_factors: category, co2_kg_low, co2_kg_high, water_l_low, water_l_high, source, displacement_assumption. Seed placeholders, then replace with cited published life-cycle figures (e.g. WRAP, Ellen MacArthur Foundation) and verify them before your defense.
• settings: key, value (welcome_grant=50, bid_window_hours=72, return_window_hours=48, auto_confirm_days=3, max_starting_bid).
• starting_bid_table: category, condition, low, high.
4. API contract
Prefix /api. JSON, errors as {code, message, fields?}. The /api prefix is added by the Next.js rewrite.
Module 1: Auth and profile
• POST /auth/register, POST /auth/verify-email, POST /auth/resend-verification
• POST /auth/login, POST /auth/logout, POST /auth/refresh
• POST /auth/forgot-password, POST /auth/reset-password
• GET /me, PATCH /me/profile, PATCH /me/preferences (onboarding), POST /me/password, DELETE /me (refused with 409 if any open bid, swap offer or exchange)
• GET /me/wants, PUT /me/wants
Module 2 and 3: Listings (with the defect stub)
• GET /listings (q, category, size, condition, accepts, sort, page), GET /listings/feed, GET /listings/{id}
• POST /uploads/images (multipart, returns paths), POST /listings/precheck (images + declared condition returns integrity result, defect result, condition warning, starting-bid range)
• POST /listings, PATCH /listings/{id}, DELETE /listings/{id}
• POST|DELETE /listings/{id}/like, POST|DELETE /listings/{id}/wishlist, GET /me/wishlist, GET /me/listings
Module 4: Wallet and exchange
• GET /wallet, GET /wallet/transactions
• GET /listings/{id}/offers (public bids + the user’s own swap offers; seller sees all)
• POST /listings/{id}/bids, PATCH /bids/{id} (raise), DELETE /bids/{id} (withdraw)
• POST /listings/{id}/swap-offers, POST /swap-offers/{id}/select-item (seller), POST /swap-offers/{id}/confirm (buyer)
• POST /bids/{id}/accept, POST /swap-offers/{id}/accept (seller)
• GET /exchanges, GET /exchanges/{id}, POST /exchanges/{id}/confirm-handover, POST /exchanges/{id}/return-request, POST /exchanges/{id}/dispute
Module 5: Lineage
• GET /listings/{id}/lineage (owner chain, reuse count, CO2 and water ranges with source), GET /me/impact
Admin and dev (needed for the demo)
• GET|PUT /admin/settings, POST /dev/advance-time {hours} (shifts all timers, runs the scheduler once), POST /dev/seed
5. Business rules the AI must implement exactly
Wallet
1.  Registration creates a wallet with locked = 50 (admin setting), ledger type grant. Nothing is spendable.
2.  When the user’s first listing is published (integrity check passed), move locked to available (ledger unlock), once only.
3.  Every wallet change runs in one DB transaction, locks wallet rows with SELECT ... FOR UPDATE, writes a ledger row and fails if any value would go negative.
Bids
1.  Bid amount must be at least the listing’s min_bid or starting_bid and at most available. Placing a bid moves the amount from available to held (ledger hold).
2.  One active bid per user per item. Raising a bid holds only the difference and restarts the 72-hour window.
3.  Bids and bidder names are public on the listing. Seller cannot bid on their own item.
4.  Withdraw or expiry releases the hold. Expiry is done by the scheduler.
5.  Accept (seller, any open offer, any time): lock the listing row, set listing reserved, create the exchange, mark winning bid won, mark all others lost and release their holds, cancel all other swap offers. Two simultaneous accepts must not both succeed.
Swap
requested (buyer proposes their listing) then item_selected (seller picks one of the buyer’s active listings) then confirmed (buyer confirms) creates the exchange. No tokens involved. The item page shows a mutual match banner when the seller’s wants overlap the viewer’s active listings.
Exchange and escrow
1.  awaiting_handover: both users confirm. For a bid exchange, buyer confirms receipt and seller confirms handover.
2.  One party confirms: set auto_confirm_at = now + 3 days. If the other party is silent by then, the exchange completes.
3.  On completed: set return_window_ends_at = now + 48h. When it passes with no open return request, transfer held tokens to the seller (ledger transfer_out / transfer_in), set escrow_released_at, and write garment_ownership rows (swap writes for both garments).
4.  Return request within the window freezes the release. Dispute can be opened and shows as disputed (admin resolution is Phase 2).
5.  No confirmation by day 14 cancels the exchange and returns tokens to the bidder.
Lineage: on completion, current_owner_id changes, listing returns to published for resale only when the new owner re-lists it. The page shows chain length (reuse count) and the estimated saving range from sustainability_factors, always labelled an estimate with its source.
6. Roadmap
A. Tonight: demo slice (two parallel AI sessions, one backend and one frontend)
Hours
Backend session
Frontend session
0 to 1
Repo, docker-compose (Postgres, Mailpit), FastAPI skeleton, Alembic, AGENTS.md, OpenAPI export
Next.js, Tailwind, shadcn, fonts and design tokens, app shell, rewrite proxy
1 to 4
Auth, email verify, profile, wants, onboarding endpoints, wallet creation with grant
Landing, register, login, verify, forgot password, onboarding, profile, wants list
4 to 7
Listings, uploads, likes, wishlist, feed scoring, precheck stub, starting-bid table
Browse and filters, item page, create-listing with defect panel, swipe mode, wishlist
7 to 10
Wallet, bids, swaps, accept, exchange, scheduler, lineage, dev time-travel, pytest for wallet rules
Wallet, offers panel, exchange page with step timeline, lineage timeline, impact page
10 to 12
Seed data (6 users, 30 listings with real-looking photos you collect), bug fixes
Mock-data screens (admin, chat, map, reviews, notifications), de-slop pass, responsive pass
Cut line if you run late (drop from the bottom): mock screens, swipe mode, feed scoring, password reset, avatar upload, swap flow (keep bids). Never cut: auth, create listing, bid, accept, confirm, lineage.
B. Full FYP roadmap (after the demo)
Weeks
Work
1
Review feedback, harden demo slice, deploy (Render or Railway for API and DB, Vercel for frontend)
2 to 4
Module 3 for real: photograph and label about 800 images (stain, tear, crease, clean), labelling guide, split by garment, OpenCV baseline, PyTorch CNN (transfer learning on a small pretrained backbone), evaluation report (precision, recall, F1, confusion matrix) as separate ML service
3 to 5
Module 6: WebSocket chat (FastAPI), map with approximate city circle (Leaflet), handover coordination
5 to 6
Module 7: ratings, reviews, email notifications. Module 8: admin dashboard, report and dispute resolution
7
Turnstile live, rate limits, real email provider, security pass
8
User testing: BO-1 timing study, BO-3 SUS with 20 or more users
9 to 10
Fix, write report, final demo with one full exchange on the deployed system (BO-4)
7. UI and design direction
Theme: warm editorial thrift. Calm, photo-first, trustworthy, a little tactile. It should feel like a good vintage boutique, not a SaaS dashboard.
References to study (pick two, copy specific ideas, not whole layouts):
• Vinted for clarity of the browse grid, filters and trust signals.
• Depop for photo-first cards and a younger, social feel.
• COS or Everlane product pages for editorial typography and whitespace.
• Inspiration and parts: Mobbin (real app flows), Godly and Awwwards (layout ideas), 21st.dev and shadcn/ui blocks (components), tweakcn (generates a shadcn theme from your colours).
Design tokens (put in tokens.css and map to the Tailwind and shadcn theme):
Token
Value
Use
paper
#FAF6EF
Page background
surface
#FFFFFF
Cards, sheets
ink
#1C1A17
Text
muted
#6B655C
Secondary text
line
#E7DFD2
1px borders, dividers
primary (forest)
#1F4D3A
Buttons, links, active states
accent (terracotta)
#C4572F
Highlights, mutual-match banner, sale-like emphasis, sparingly
sage
#DCE6D5
Soft badges, sustainability areas
token gold
#B8892B
Token coin chip and balances only
success / warning / danger
#2E7D4F / #B7791F / #B3382C
Status only
Type: headings in Fraunces (serif, with a little character), UI and body in Instrument Sans. Use tabular numerals for token amounts. Do not use Inter, Roboto or system defaults as the visible face.
Shape and spacing: 8px spacing scale, 10px radius on cards, full pill on chips and badges, 1px borders instead of heavy shadows (shadow only on hover and overlays), photo cards at a 4:5 ratio, content max width 1200px, generous section padding on desktop (80 to 112px), tighter on mobile.
Motion: 150 to 250ms ease-out. Framer Motion for page fades, swipe cards and the bid-confirmation moment. Respect prefers-reduced-motion.
Signature details (what makes it memorable, not generic):
1.  Hang-tag token chip: token prices and bids shown on a small tag shape with a punched hole, in gold.
2.  Garment passport: the lineage timeline on the item page styled like a stamped passport (dashed stitch line, owner stamps, reuse count).
3.  Stitched divider: dashed 1px line used between major sections.
4.  Impact ribbon: a sage strip on item pages with the CO2 and water range and an “estimate” label with an info tooltip showing the source.
Imagery rules: real clothing photos only. For the demo, use your own wardrobe photos or free-licence photos (Unsplash or Pexels), saved locally to seed_images/. Never hotlink, never use broken placeholders.
Page inventory
Route
Purpose and key components
Data
/
Landing: editorial hero with real photo collage, how tokens work in 3 steps, featured listings, impact strip, footer
Real (featured listings)
/register, /login, /verify-email, /forgot-password, /reset-password
Split layout: form on the left, photo panel on the right. Inline validation, password strength, Turnstile slot
Real
/onboarding
3-step stepper: sizes, categories and style, city. Ends with the 50 locked tokens reveal
Real
/browse
Filter sidebar (drawer on mobile), search, sort, listing grid, mutual-match and AI-checked badges, empty and loading states
Real
/swipe
Card stack: like, save, swap, bid buttons, keyboard arrows
Real
/listing/[id]
Gallery, details, seller card, offers panel (bids list, bid form, swap offer), mutual match banner, AI-checked badge, garment passport, impact ribbon
Real
/sell
Create listing: photo dropzone, details, condition, accepts swap/bids, defect check card, starting-bid suggestion, integrity result, publish
Real (defect is a labelled stub)
/wallet
Balance, held, locked states, ledger table with filters, usage summary chart
Real
/exchanges, /exchanges/[id]
List of my offers and incoming offers. Detail: step timeline (accepted, handover, confirmed, return window, released), confirm button, return and dispute buttons, countdown timers
Real
/me, /me/wants, /me/wishlist, /me/listings, /me/impact, /settings
Profile, wants list editor, wishlist, my listings, personal impact totals, account settings
Real
/messages, /map
Chat list and thread, map with city circles
Mock
/notifications, reviews on profile
Notification list, rating stars and review cards
Mock
/admin (dashboard, reports, disputes, settings)
Tables, evidence viewer, economy settings form
Mock (settings tab real)
Every screen needs: loading skeleton, empty state with a helpful action, error state, mobile layout (390px), keyboard focus styles, alt text on images.
8. Prompts for the AI coding tool
How to use: open two sessions. Paste Prompt 0 into both as the project rules file, along with the full scope document and Sections 3 to 5 of this blueprint. Run B-prompts in the backend session and F-prompts in the frontend session, in order. After each prompt: run it, fix errors, commit. Do not give the AI the next prompt until the previous one runs.
Prompt 0: project rules (save as AGENTS.md or CLAUDE.md)
You are a senior full-stack engineer building Unworn, a token-based secondhand
fashion marketplace (final year project). Stack: Next.js (App Router, TypeScript,
Tailwind, shadcn/ui) frontend; FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL backend.
The scope document and the blueprint (data model, API contract, business rules)
are the source of truth. Do not invent features, rename endpoints or change rules
without asking.

Rules:
1. Routers stay thin. Business logic lives in services/. ALL token changes go
   through services/wallet.py inside one DB transaction using SELECT ... FOR UPDATE,
   writing an append-only ledger row. Never update wallet columns elsewhere.
2. Every endpoint has Pydantic request and response schemas and consistent errors:
   {code, message, fields?}.
3. Passwords: Argon2id. Auth cookies: httpOnly, SameSite=Lax. Never log secrets.
4. Anything not built yet (defect model, listing integrity service, real email,
   Turnstile) must sit behind an interface and be clearly marked STUB in code,
   API response (stub: true) and UI.
5. Write pytest tests for wallet, bid and exchange rules before moving on.
6. Frontend never hardcodes API shapes: use the generated typed client from
   the OpenAPI schema. Mock data lives only in src/lib/mocks and is flagged.
7. Small commits, one feature at a time. After each task, run the app and tests, 
   and tell me exactly how to verify it.
8. Prefer clear, boring code over clever code. No placeholder text like lorem ipsum.
Backend prompts
B1: Scaffold and Module 1 (auth)
Create the backend per the blueprint layout. docker-compose with postgres 16 and
mailpit. FastAPI app with config via env, SQLAlchemy models and an Alembic
migration for: users, profiles, email_tokens, refresh_tokens, wants, wallets,
token_ledger, settings. Implement every Module 1 endpoint in the API contract:
register (creates user, profile, wallet with locked=50 from settings and a
'grant' ledger row, sends a verification email to Mailpit), verify-email,
resend, login (rejects unverified? no: allow login but block listing and bidding
until verified, return email_verified in /me), logout, refresh with rotation,
forgot and reset password, /me, profile and preferences patch, change password,
wants GET and PUT, and DELETE /me that returns 409 when any open bid, swap offer
or exchange exists. Add slowapi rate limits on auth routes and a Turnstile
verification dependency that uses Cloudflare test secret keys when
TURNSTILE_ENABLED=false (always pass). Add dependency helpers: current_user,
require_verified, require_admin. Add pytest tests for register, verify, login,
refresh rotation, duplicate email and delete guard. Export openapi.json.
B2: Module 2 and the Module 3 stub
Add listings, listing_images, likes, wishlist_items, starting_bid_table models
and migration. Implement: image upload (validate type and size, save to /media,
return paths), listings CRUD (at least 2 images, category, size, declared
condition, accepts_swap/accepts_bids, starting_bid within admin cap, min_bid),
list with search, filters (category, size, condition, accepts), sort and
pagination, listing detail with seller summary, like and wishlist toggles,
/me/listings, /me/wishlist, and /listings/feed using a simple score: matches
user preference categories and sizes, plus recency, plus like count.
Implement services/integrity.py and services/defect_stub.py as interfaces with
stub implementations: integrity always passes unless header X-Force-Integrity-Fail
is set; defect_stub returns a deterministic pseudo-result from an image hash
(label defect or no_defect, class in stain/tear/crease, confidence) with
stub: true. POST /listings/precheck returns integrity result, defect result,
the condition warning (defect found while declared condition is new or
like_new), and the starting-bid range from the table. Publishing requires
integrity_passed and email verified. On a user's FIRST published listing, call
wallet.unlock_welcome_grant() exactly once. Set ai_badge only when the defect
result is clean and consistent with the declared condition. Seed starting_bid_table.
B3: Module 4 and Module 5
Implement services/wallet.py (hold, release, transfer, refund, unlock) with
row locks and invariants, then bids, swap_offers, exchanges, garment_ownership,
sustainability_factors per the blueprint Section 3 and 5. Implement every Module 4
and Module 5 endpoint in the API contract with the exact bid, swap, accept,
escrow, confirm, return and dispute rules in Section 5. The accept operation must
lock the listing row and be safe against two simultaneous accepts. Raising a bid
holds only the difference and restarts the 72h window. Public offers endpoint
returns bid amounts and bidder names. On exchange completion write
garment_ownership rows and update current_owner_id. The lineage endpoint returns
the chain, reuse count, and CO2 and water ranges with source, displacement
assumption and an 'estimate' flag. Seed sustainability_factors with CLEARLY
MARKED placeholder ranges and a TODO to replace them with cited figures.
Write pytest tests: insufficient balance, one active bid per item, expiry release,
double-accept race, accept cancels others and releases their tokens, escrow
release after return window, return request freezes release, ledger invariant.
B4: Scheduler, dev tools, seed
Add APScheduler jobs (every minute): expire bids past expires_at, auto-confirm
exchanges past auto_confirm_at, release escrow after return_window_ends_at,
cancel exchanges with no confirmation by day 14. All jobs call the same service
functions the endpoints use. Add admin settings endpoints and a time offset
setting used by a clock() helper, then POST /dev/advance-time {hours}, enabled only when
ENV=dev, which bumps the offset and runs all jobs once. Write seed.py: 6 users
(all verified, one admin, passwords in README), 30 listings across all 4 categories
with 2 to 4 images each from seed_images/, a few likes and wishlist items, active
bids, one swap offer, and two completed exchanges with lineage so the passport
and impact ribbon have data on first load. Provide a one-line reset-and-seed command.
Frontend prompts
F1: Design system and shell (paste the Section 7 tokens and rules too)
Build the Unworn frontend foundation. Theme: warm editorial thrift (calm, photo-first,
boutique feel, not a SaaS dashboard). Use Next.js App Router, TypeScript, Tailwind,
shadcn/ui, Framer Motion, lucide-react, TanStack Query, React Hook Form + Zod.

1. tokens.css and Tailwind theme with the exact colours I gave (paper, surface, ink,
   muted, line, forest primary, terracotta accent, sage, token gold, status colours).
   Fonts via next/font: Fraunces for headings, Instrument Sans for UI. Tabular numerals
   for token amounts. Do NOT use Inter, purple or indigo, or gradient backgrounds.
2. Restyle shadcn primitives (Button, Input, Select, Dialog, Sheet, Tabs, Badge,
   Toast, Skeleton) to the theme: 10px radius, 1px line borders, no heavy shadows,
   visible focus rings in forest.
3. Custom components: TokenTag (gold hang-tag with punched hole), ListingCard (4:5
   photo, title, size and condition chips, TokenTag or Swap badge, like and save
   buttons), StatusBadge, StepTimeline, GarmentPassport (timeline with dashed stitch
   line and owner stamps), ImpactRibbon, EmptyState (illustrated with simple line SVG,
   not emoji), PageHeader, StitchedDivider.
4. App shell: top nav (logo wordmark in Fraunces, search, Browse, Sell, wallet balance
   as TokenTag, avatar menu), mobile bottom tab bar, footer. Auth-aware.
5. Typed API client from /openapi.json with openapi-typescript and openapi-fetch,
   a TanStack Query provider, and a Next rewrite of /api/* to the FastAPI server.
6. A /design page showing every component and state (a style guide for my report).
All copy must be real, specific and friendly, no lorem ipsum, no emoji as icons.
Mobile first. Everything keyboard accessible with alt text.
F2: Auth and onboarding (Module 1 UI)
Using the F1 system, build /register, /login, /verify-email, /forgot-password,
/reset-password and /onboarding against the real API. Split layout: form left,
large real clothing photo with a short editorial caption right (hidden on mobile).
Inline Zod validation, password strength meter, show/hide password, a Turnstile
placeholder component (renders the real widget when a site key is set). After
register show a 'check your inbox' screen with resend and a note about Mailpit in
dev. Onboarding is a 3-step stepper (sizes and categories, style tags and wants,
city) with progress and back; the last step reveals '50 welcome tokens, unlocked
when your first listing is approved' with a locked-coin animation. Also build /me,
/me/wants (add and remove wants rows), and /settings (change password, delete
account with the 409 error handled as a friendly message). Protect routes with
middleware that reads the auth cookie. Handle 401 by refreshing once, then redirecting.
F3: Marketplace (Module 2 and 3 UI)
Build /, /browse, /swipe, /listing/[id], /sell, /me/wishlist and /me/listings against
the real API. Browse: filter sidebar (category, size, condition, accepts swap or bids,
search, sort) that becomes a drawer on mobile, URL-synced filters, infinite or
paged grid, skeletons, empty state. Listing page: swipeable gallery with thumbnails,
details, seller card, AI-checked badge with a tooltip saying it is not a guarantee,
mutual-match banner in terracotta, like count, save, and a sticky offers panel
placeholder that F4 will fill. /sell: drag-and-drop photos with previews and reorder,
details form, condition select, accepts toggles, then a 'Condition check' card that
calls /listings/precheck and shows the defect result (class, confidence), the
condition-mismatch warning with 'Correct condition' and 'Contest result' actions, the
integrity result and the suggested starting-bid range. If the result has stub: true,
show a small 'Demo model' chip. Publish button disabled until integrity passes.
/swipe: Framer Motion card stack with drag, buttons and arrow keys for Like, Save,
Swap, Bid. Landing page is editorial: hero with a real photo collage, a 3-step
'how tokens work' section, featured listings, an impact strip, footer.
F4: Exchange, wallet, lineage (Module 4 and 5 UI)
Build the offers panel on /listing/[id], /wallet, /exchanges, /exchanges/[id],
/me/impact. Offers panel: public bids list (name, amount TokenTag, time left
countdown), bid form that shows available balance and blocks overspend, raise and
withdraw, 'Make a swap offer' dialog that lets the buyer choose one of their active
listings; for the seller, accept buttons on every bid and swap offer with a
confirmation dialog explaining that other offers will be cancelled and released.
Wallet: three balance cards (Available, Held, Locked with a lock icon and the unlock
explanation), ledger table with type filters and human-readable descriptions, a small
usage chart. Exchange detail: StepTimeline (Accepted, Handover arranged, Confirmed,
Return window, Tokens released), confirm button, countdowns for auto-confirm and
return window, request return and open dispute dialogs, safety tips card, a mock chat
side panel. Item page gets the GarmentPassport (owners, reuse count) and ImpactRibbon
(CO2 and water range, labelled 'estimate', source tooltip). /me/impact totals with a
simple chart. Add a dev-only floating 'Advance time' panel calling /dev/advance-time.
F5: Mock screens for modules not yet built
Build /messages (list and thread), /map, /notifications, reviews on /profile/[id], and
/admin (overview, users, listings, reports, disputes with an evidence viewer showing
photos, chat log and confirmations, and an economy settings form wired to the real
/admin/settings). Use data from src/lib/mocks with realistic names, dates and
messages. Show a small, tasteful 'Preview' chip on each mocked screen. The map shows a
1 km approximate-area circle per listing (Leaflet with OpenStreetMap tiles) and never
points. Match the design system exactly.
Prompt D: de-slop pass (run after F5, then again after integration)
Audit the entire frontend like a picky art director. Use Playwright to screenshot every
route at 390px and 1280px, and critique each against this checklist, then FIX every
issue, not just list it:

- Fonts: Fraunces headings and Instrument Sans body everywhere; no fallback look.
- No purple, indigo or blue-violet gradients; no glassmorphism; no gradient text.
- No emoji used as icons. Icons are lucide, one stroke width, one size per context.
- Not every card is the same rounded rectangle with a shadow. Use borders, vary scale
  and rhythm, and let photos lead.
- No centered-everything layouts. Left-aligned editorial text, asymmetric hero.
- No fake stats, fake testimonials, fake logos, lorem ipsum, 'Acme', 'John Doe'.
- Copy is specific to secondhand fashion and tokens; remove all generic SaaS phrases
  such as 'seamless', 'unlock the power', 'supercharge', 'revolutionize'.
- Consistent 8px spacing, one container width, aligned baselines, no orphan buttons.
- Every screen has loading, empty and error states, and they look designed.
- Contrast passes WCAG AA, focus rings visible, tap targets at least 44px on mobile.
- No layout shift, no overflowing text, no horizontal scroll at 390px.
- Images: correct aspect ratio, object-fit cover, lazy loaded, meaningful alt text.
- Buttons: one primary action per view, consistent labels, hover and pressed states.
After fixing, re-screenshot and show me a before and after summary per page.
Manual de-slop checks you do yourself (10 minutes): squint at each page, does the eye land on a photo or headline first? Read all copy aloud and delete anything that sounds like a brochure. Remove any section that exists only to fill space. Check the 390px view on a real phone. If two pages look the same, change one.
9. Integration, seeding and demo prep
1.  Regenerate the typed client after every backend change (npm run gen:api).
2.  Run seed, then log in as each seeded user once to confirm every state looks right (empty, active bids, one exchange mid-flow, two completed with lineage).
3.  Create a demo checklist in README.md with login credentials, Mailpit URL, and the command to reset the database in under 30 seconds.
4.  Record a backup screen recording of the full flow. Demos fail at the worst moment.
5.  Deploy only if it is working by hour 10. A local demo that works beats a broken deployment.
Demo script (6 to 7 minutes)
1.  Problem in one sentence and the token idea (30 s).
2.  Register as a new user, open Mailpit, verify, onboard. Point at the 50 locked tokens (60 s).
3.  List a garment: upload photos, show the condition check card and starting-bid suggestion. Say clearly this is the demo model; the trained CNN is Phase 2 (60 s). Publish, show the wallet unlock.
4.  Switch to a second user, place a bid. Show the public bids and held tokens in the wallet (60 s).
5.  Back as seller, accept. Show others released, exchange page and timeline (45 s).
6.  Both confirm. Click Advance time, watch tokens transfer after the return window (60 s).
7.  Open the item: garment passport and impact ribbon (30 s).
8.  Flash the mock screens (chat, map, admin) as “screens ready, backend next” (30 s).
9.  Show one test file running green (wallet invariants) (30 s).
Slide to include: Demo status. Real: Modules 1, 2, 4, 5. Stubbed behind interfaces: defect model, integrity service, Turnstile, email provider. UI only: chat, map, ratings, notifications, admin. Examiners respect honesty far more than discovered smoke and mirrors.
Likely questions and answers
• Why is the defect check a stub? The dataset of about 800 labelled photos is a Phase 2 deliverable. The API contract and UI are final, so the model drops in without changes.
• How do you prevent double spending? Row-level locks, a single transaction per token operation, an append-only ledger and an invariant test.
• Are the sustainability numbers real? They come from a lookup table of ranges, labelled as estimates with sources. (Replace the placeholders with cited figures before the defense.)
• What stops fake accounts? Email verification, Turnstile, rate limits and tokens locked until a listing passes the check.
10. Questions for you (answer when you can; I proceeded with the assumptions above)
1.  How many people are building, and who owns frontend versus backend?
2.  Which AI tool will you use (Claude Code, Cursor, something else)? The prompts work in all, but long prompts are best given in the order above.
3.  Do you have clothing photos ready for seeding (about 30)? If not, collect them first, it takes 20 minutes and makes the demo look real.
4.  Does your supervisor require a specific stack, or any module in the demo that I have not chosen?
5.  Is a deployed link required tomorrow, or is a local demo fine?