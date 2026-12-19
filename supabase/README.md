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
