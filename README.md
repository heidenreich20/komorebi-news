# K-Culture Files

K-Culture Files is an independent Spanish-language publication with a public
website and an editorial CMS. The application is built with Next.js, Payload
CMS, PostgreSQL, and Cloudflare R2 for media storage.

## Requirements

- Node.js `>=24.22.1` (or `^22.23.4`)
- pnpm `^12`
- PostgreSQL database (a Neon development branch is suitable)

## Local development

Install dependencies and create a local environment file:

```powershell
pnpm install
Copy-Item .env.example .env
```

Edit `.env`:

- `DATABASE_URL`: connection string for a **development** database, never production.
- `PAYLOAD_SECRET`: a random string of at least 32 characters. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `SITE_URL`: public base URL used for canonical links and social metadata.
- `R2_*`: optional as a group for Cloudflare R2 media storage.

Apply migrations and start the app:

```powershell
pnpm payload migrate
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the publication or
[http://localhost:3000/admin](http://localhost:3000/admin) for the editorial CMS.
Create the first administrator through the Payload admin interface.

## Optional sample content

The sample seeder creates fictional categories, tags, one author profile, and
draft articles. It never creates users, publishes or schedules articles, edits
existing records, or deletes records. It is disabled unless all of these
conditions are met:

- `NODE_ENV=development`
- `SEED_SAMPLE_DATA=true`
- `SEED_SAMPLE_DATABASE_HOST` exactly matches the hostname in `DATABASE_URL`

Set the opt-in values in your PowerShell session only when you intend to seed.
The database host is just the hostname (no scheme, port, or database name):

```powershell
$env:NODE_ENV = "development"
$env:SEED_SAMPLE_DATA = "true"
$env:SEED_SAMPLE_DATABASE_HOST = "<DATABASE_URL hostname>"
pnpm seed:sample
```

The script reads the normal local `.env` for `DATABASE_URL` and
`PAYLOAD_SECRET`, checks these guards before connecting, and reuses existing
records with matching slugs without changing them. Keep
`SEED_SAMPLE_DATA=false` when the seeder is not in use.

## Validation

```powershell
pnpm lint
pnpm typecheck
pnpm test:int
pnpm test:e2e
pnpm build
```

See `docs/` for architecture, content model, editorial rules, brand guidelines,
security decisions, and testing/deployment notes.
