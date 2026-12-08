# Supabase Database Setup

The visitor API stores records in Supabase's case-sensitive `public."visitor_ID"` table. The SQLite files in `db/` are retained for reference but are no longer used by the API.

## 1. Create the table

Open the Supabase project's SQL Editor and run [`supabase/schema.sql`](./supabase/schema.sql). If `public.visits` from the earlier setup exists, the script renames it to `public."visitor_ID"` and preserves its data. Row Level Security is enabled without public policies; the server-only secret key is used by the API.

## 2. Configure server credentials

Set these values in the root `.env.local` file:

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SECRET_KEY=<server-only-secret-key>
```

Use the project URL from Supabase's project settings. Do not prefix the secret key with `NEXT_PUBLIC_`, commit it, or use it in browser code. The key bypasses Row Level Security and must remain server-side.

Restart `npm run dev` after changing environment variables.

## 3. API behavior

- `POST /api/visits` checks `creation_key` for an existing record, generates a hanakotoba phrase, and inserts the visitor record into `public."visitor_ID"`.
- `GET /api/visits?code=<visitor-code>` looks up a saved record.
- Quiz selections are stored as JSONB. The Gemini API receives the selected quiz profile, not the visitor's name.

## Existing SQLite data

This change does not copy records from `visitor-id.db` into Supabase. Existing records must be migrated separately if they need to be retained.

## Remove the old `ID` table

If Supabase has a separate `public."ID"` table, run [`supabase/drop-old-id-table.sql`](./supabase/drop-old-id-table.sql) once in the SQL Editor. It permanently deletes rows in `generated-poems` that reference `ID`, removes that foreign key, then drops `ID`. It preserves `visitor_ID` and does not use `CASCADE`; it stops if `visitor_ID` or `generated-poems` is missing. The reusable `schema.sql` does not drop tables.

## Validation

Run `npm run type-check` and `npm run build`. After setting up the Supabase table and credentials, create a visitor in the app and confirm its record appears in `public."visitor_ID"`.
