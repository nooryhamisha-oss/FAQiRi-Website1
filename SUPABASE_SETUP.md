# Supabase store setup

The project can read the public catalog from Supabase and protects store-management writes with Postgres Row Level Security. Contact and AI requests remain on the existing Node server. The project uses Supabase Auth, PostgREST, and Storage HTTPS APIs through `src/shop/supabase.js`; no service-role key is sent to the browser.

## 1. Create and configure the Supabase project

1. Create a Supabase project and keep its database password and API keys private.
2. In the SQL Editor, run [`supabase/migrations/202612090001_store_management.sql`](supabase/migrations/202612090001_store_management.sql). It creates product/category/settings tables, RLS policies, update timestamps, and the public product image bucket.
3. Run [`supabase/migrations/202612110001_update_store_whatsapp.sql`](supabase/migrations/202612110001_update_store_whatsapp.sql) to set the order destination to `+93706673585`.
4. In Authentication settings, enable email/password sign-in. Disable public sign-ups if only owner-created administrator accounts are needed.
5. Create the administrator account in Supabase Auth. Then grant its trusted `app_metadata` role from the SQL Editor, replacing the email:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"store_admin"}'::jsonb
   where email = 'owner@example.com';
   ```

   Do not set this role in user-editable metadata. Sign out and sign back in after changing the role so Auth issues a token with the new claim.

## 2. Configure environment variables

Copy `.env.example` to `.env` and fill in:

- `VITE_SUPABASE_URL`: project URL, used by the browser.
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key. It is public by design; RLS must remain enabled.
- `SUPABASE_URL`: project URL for the one-time import script.
- `SUPABASE_SERVICE_ROLE_KEY`: private import-only key. Keep it in the ignored `.env`, never use a `VITE_` prefix, never paste it into the Admin page, and never commit it.

The root `.gitignore` excludes `.env` and `.env.*` while allowing `.env.example`. The existing Resend/Groq variables remain server-only and are still used by `server/index.js`.

## 3. Import the existing catalog

After running the SQL migration, import the current 48 products and store settings:

```powershell
node --env-file=.env scripts/import-seed-catalog.js
```

The script upserts rows by legacy product ID, so rerunning it does not assign old cart IDs to different products. It copies current names, descriptions, prices, minimum quantities, deals, availability, image arrays, and the WhatsApp/hero settings from `src/shop/seed.json`. It preserves the existing Dari strings verbatim and sets `translation_review_required` for suspiciously encoded values; it does not translate them. Category IDs remain `electronics`, `care`, `decor`, `beauty`, and `home`.

Review and correct flagged Dari fields in `/admin` after import. Do not replace a legacy ID with another product. New products use database UUIDs and have no legacy ID unless one is explicitly imported.

## 4. Run and use the Admin Dashboard

Set the two `VITE_SUPABASE_*` values, then restart Vite because Vite reads these at startup:

```powershell
npm.cmd run dev
```

Open `/admin` and sign in with the Auth account granted the `store_admin` `app_metadata` role. The dashboard uses the same site language and theme providers. RLS checks the role in the signed Auth token, so hiding the route or Admin controls is not the security boundary.

The Products tab supports create/edit, archive, confirmed permanent delete, pricing, stock, minimum quantity, package deals, localized descriptions, JSON specifications/variants, and image upload/order/removal. Images are restricted to JPEG, PNG, WebP, and AVIF, up to 5 MB each. The Categories tab supports add/edit/activate and order; category IDs are immutable while editing and the database prevents deleting referenced categories. Store settings let an administrator change the WhatsApp destination and hero image. The public shop reads that setting from the same database row.

## 5. Current operational limits

- No live project URL or keys are committed/configured here. The integration stays on the seed catalog until public Supabase variables are provided.
- Existing WhatsApp checkout is preserved; orders are not recorded in a database. The client opens WhatsApp after checkout.
- The current product dataset has no product images. Admin image uploads populate Storage and the public catalog URLs.
- Old cart entries retain numeric IDs and resolve through `legacy_id`. Archived or missing products are kept in the stored cart and shown as unavailable rather than silently reassigned.
- A local build can validate the app bundle, but real Auth, RLS, Storage uploads, and settings changes require a configured Supabase project and must be verified there before deployment.
