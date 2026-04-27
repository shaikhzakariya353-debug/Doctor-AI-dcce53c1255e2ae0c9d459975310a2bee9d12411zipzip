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

## Notes for future changes

- Data access lives entirely in `backend/utils/db.js`. Keep the function
  signatures stable so the route handlers don't need to change.
- JSONB columns (`symptoms`, `diagnosis_results`, `recommended_medicines`,
  `home_remedies`, `old_values`, `new_values`) are JSON-stringified before
  insert in `db.js`.
- `@supabase/supabase-js` is still listed in `package.json` but is no longer
  imported anywhere; it can be removed if desired.
