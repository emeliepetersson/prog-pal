# Supabase

Two projects, both in North EU (Stockholm):

| Environment | Project ref            | Used by                                   |
| ----------- | ---------------------- | ----------------------------------------- |
| dev         | `affwaibqllxqwgycejxu` | dev server, development and preview builds |
| prod        | `mrtlcydbqittctgxmytb` | production builds (channel `production`)  |

The app picks the project at runtime from the EAS Update channel, see `src/lib/env.ts`.

## Rules

- Schema changes are SQL migrations in `supabase/migrations/`, never manual edits in the dashboard.
- Every table has RLS enabled, and access is granted explicitly in the migration (`grant ... to authenticated`). Automatic API grants are turned off in both projects.
- Migrations run against dev first and against prod only on release.
- Never commit the secret key (`sb_secret_...`) or the database password.
- No real client data in dev.

## How migrations are applied

`.github/workflows/supabase-migrations.yml`:

- **dev**: automatically on push to `main` when `supabase/migrations/` changes. Uses the session pooler URL in the `SUPABASE_DB_URL_DEV` secret.
- **prod**: manually, GitHub → Actions → *Supabase migrations* → *Run workflow* → target `prod`.

## Auth setup (per project, in the Supabase dashboard)

- Sign-in: email + one-time code (no passwords). Same flow for PTs and clients.
- Custom SMTP must be configured (the built-in sender only reaches team members and can't use custom templates on the free plan).
- Email templates *Magic link* and *Confirm sign up* must contain `{{ .Token }}` and no link.
