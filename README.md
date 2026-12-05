## Getting started

Requirements: Node.js `>=24.22.1` (or `^22.23.4`), pnpm `^12`, and a PostgreSQL database (a Neon `dev` branch works).

```bash
pnpm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Edit `.env`:

- `DATABASE_URL`: connection string for a **development** database, never production.
- `PAYLOAD_SECRET`: a random string of at least 32 characters. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Then apply the migrations and start the app:

```bash
pnpm payload migrate
pnpm dev
```

Open `http://localhost:3000/admin` and create the first user.

## Optional sample content

The sample seeder creates fictional categories, tags, one author profile, and
draft articles. It never creates users, publishes or schedules articles, edits
existing records, or deletes records. It is disabled unless all of these
conditions are met:

- `NODE_ENV=development`
- `SEED_SAMPLE_DATA=true`
- `SEED_SAMPLE_DATABASE_HOST` exactly matches the hostname in `DATABASE_URL`

Set the opt-in values in your local shell only when you intend to seed. The
database host is just the hostname (no scheme, port, or database name). For
PowerShell, replace the placeholder with the hostname from your local
`DATABASE_URL`:

```powershell
$env:NODE_ENV = "development"
$env:SEED_SAMPLE_DATA = "true"
$env:SEED_SAMPLE_DATABASE_HOST = "<DATABASE_URL hostname>"
pnpm seed:sample
```

For Bash or Zsh:

```bash
NODE_ENV=development \
SEED_SAMPLE_DATA=true \
SEED_SAMPLE_DATABASE_HOST='<DATABASE_URL hostname>' \
pnpm seed:sample
```

The script reads the normal local `.env` for `DATABASE_URL` and `PAYLOAD_SECRET`,
checks these guards before connecting, and uses existing records with matching
slugs without changing them. Keep `SEED_SAMPLE_DATA=false` when the seeder is
not in use.

Useful checks: `pnpm lint`, `pnpm typecheck`, `pnpm build`.
