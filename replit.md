# AI Doctor – Medical Symptom Analyzer

AI-powered medical symptom analyzer with user authentication, cart, and order
management. Originally built for Supabase; on Replit it has been migrated to
the built-in PostgreSQL database so it runs out of the box.

## Stack

- **Backend:** Node.js 20 + Express 4 (ESM, `type: module`)
- **Database:** Replit PostgreSQL (via `pg` driver)
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Frontend:** Static HTML/CSS/vanilla JS in `frontend/`

## Layout

```
backend/
  server.js              Express app, serves /api/* and static frontend
  config.js              pg Pool, query() helper, app config & constants
  routes/
    auth.js              Email + password registration / login / profile
    analysis.js          Save / list / fetch symptom analyses
    cart.js              Cart CRUD
    orders.js            Checkout (COD), order history
  utils/
    db.js                pg-backed data access layer (function names match the
                         original Supabase API so routes are unchanged)
    password.js          bcrypt helpers
    token.js             JWT issue / verify / authenticateToken middleware
    validation.js        Input validators
database/
  schema.sql             Original Supabase schema (reference)
  schema_migration.sql   Original Supabase migration (reference)
frontend/
  index.html, style.css, js/  Single-page UI served by Express
```

The root-level `index.html`, `style.css`, and `app.js` are leftovers from the
original archive and are not served — Express serves `frontend/` only.

## Running

A workflow named **"Start application"** runs `npm start` on port 5000.
The Express server reads:

- `DATABASE_URL` (auto-set by Replit when the PG database is provisioned)
- `PORT` (5000), `HOST` (0.0.0.0)
- `JWT_SECRET`, `JWT_EXPIRY`
- `CORS_ORIGIN`, `ALLOWED_ORIGINS`
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`

`app.set('trust proxy', 1)` is enabled so `express-rate-limit` works correctly
behind Replit's proxy.

## Database

Tables: `users`, `symptom_records`, `analyses`, `cart_items`, `orders`,
`order_items`, `order_analyses`, `audit_logs`. Schema was applied directly
through the database tool. The Supabase RLS policies in `database/schema.sql`
are intentionally not used here — security is enforced at the application
layer via JWT and `WHERE user_id = $1` filters.

## Added features

These are layered on top of the original symptom analyzer:

### 1. Back button
- Header now shows a `← Back` button (left of the logo) whenever the router has
  history. `frontend/js/router.js` keeps a `history` stack and exposes `back()`.

### 2. Report scanning (`/api/reports/scan`)
- Authenticated endpoint. Accepts `{ text, save? }` and runs keyword matching
  against `backend/utils/medical-knowledge.js`, returning detected symptoms,
  ranked possible conditions, mentioned medicines, and an emergency flag.
- If `save=true`, it also persists the result as an `analyses` row.
- Frontend page: **📄 Scan Report** in the navbar → `frontend/js/reports.js`.
  Pasted text works best; image upload is accepted but text extraction is the
  user's responsibility (no OCR dependency).

### 3. AI chatbot (`/api/chat`)
- Public, rule-based endpoint that detects greetings, emergencies, symptom
  queries (matched against the same knowledge base) and medicine questions.
- Floating widget in the bottom-right of every page —
  `frontend/js/chatbot.js`. History is kept in `localStorage`.

### 4. Admin login (`/api/auth/admin/login`)
- Same credentials API as `/login` but rejects users without `is_admin = true`.
- Issues a JWT that includes `isAdmin: true`.
- `requireAdmin` middleware (`backend/utils/token.js`) gates all `/api/admin/*`
  routes and checks the JWT claim.

### 5. Admin dashboard (`/api/admin/*`)
- Endpoints: `/stats`, `/users`, `/users/:id/active`, `/orders`,
  `/orders/:id/status`, `/orders/:id/items`, `/analyses`.
- Frontend: dashboard page with Users / Orders / Analyses tabs and stat cards
  — `frontend/js/admin.js`.
- Default seeded admin: `admin@aidoctor.local` / `Admin@1234`. Re-run with:
  ```
  node backend/seed-admin.js
  ```
  Override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars.

### Schema changes
- Added `is_admin BOOLEAN NOT NULL DEFAULT false` to the `users` table.
  Applied via a one-off `ALTER TABLE`; no migration tool is in use.

## Cart & Checkout flow

The cart lives in `localStorage`; orders are persisted in the `orders` /
`order_items` tables so they show up in the admin dashboard with revenue.

1. **Add to Cart** (`addMedicineToCart` in `frontend/js/app.js`)
   - Pushes/updates the item in `appState.cart`.
   - Persists the cart to `localStorage` under key `aiDoctorCart`.
   - Then automatically navigates to the cart page after ~350 ms.
2. **Cart page** (`displayCart`)
   - Lists every saved item with quantity controls and remove button.
   - Each mutation re-saves the cart to `localStorage` and updates the
     navbar badge.
   - "Proceed to Checkout" only navigates — it does **not** place an order.
3. **Checkout page** (`initializeCheckoutPage`)
   - Renders the order summary on the right.
   - Renders a delivery form on the left with Full Name, Address (textarea),
     Phone Number (10 digits), pre-filled from the user account or the last
     checkout (key `aiDoctorCheckoutInfo`).
4. **Place Order** (`placeOrderFromForm`)
   - Validates the form, then `POST /api/orders` with delivery info and
     the cart items in the request body. The backend writes a row to
     `orders` (with `total_amount`, `status='pending'`, `payment_method='cod'`,
     a `5–7 day` estimated delivery date) plus one `order_items` row per
     line item.
   - On success: saves delivery info, **clears the cart**, renders the
     confirmation page using the server's order number + ETA, and navigates.
   - The order now appears immediately in the **admin dashboard** under
     "Orders" and contributes to "Revenue" (`SUM(total_amount)` over all
     non-cancelled orders).
   - The POST endpoint accepts `items` in the request body (preferred,
     localStorage cart) and falls back to the DB `cart_items` table if no
     items are sent.

Cross-module bridges: `displayCart` and `initializeCheckoutPage` are exposed
on `window` from `app.js` so the ES-module `router.js` can call them.

## UI theme

`frontend/style.css` ends with a "Medical Healthcare Theme" block that
re-skins the whole app:

- Soft blue + white palette (CSS variables prefixed `--med-*`).
- Body background = blurred Unsplash doctor photo + a translucent blue
  gradient overlay so text stays readable.
- Frosted-glass cards (`backdrop-filter: blur`) for every page section.
- Header is a saturated medical blue with a subtle blur.
- Cart, checkout, and confirmation pages all share consistent card styling,
  with a responsive 2-column grid on the checkout page that collapses to
  a single column under 800 px.

## Notes for future changes

- Data access lives entirely in `backend/utils/db.js`. Keep the function
  signatures stable so the route handlers don't need to change.
- JSONB columns (`symptoms`, `diagnosis_results`, `recommended_medicines`,
  `home_remedies`, `old_values`, `new_values`) are JSON-stringified before
  insert in `db.js`.
- `backend/utils/medical-knowledge.js` is the server-side mirror of the
  symptoms / diseases / medicines used by the chatbot and report scanner.
  Keep the keys in sync with `frontend/js/utils/medical-data.js`.
- `@supabase/supabase-js` is still listed in `package.json` but is no longer
  imported anywhere; it can be removed if desired.
- All frontend code uses **relative** API URLs (`/api/...`). The earlier hard-
  coded `http://localhost:3000/api/...` in `frontend/js/api.js` and
  `frontend/js/app.js` has been fixed.
