// Fails when the committed migrations no longer match the collection config.
//
// Payload compares the latest migration snapshot (the .json next to each migration) with the
// current config. If they differ, `payload migrate:create` writes a corrective migration; this
// script treats that as a failure and prints it, then restores the working tree.
// Needs DATABASE_URL and PAYLOAD_SECRET, like every other Payload command.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const dir = 'src/migrations'
const indexPath = path.join(dir, 'index.ts')
const filesBefore = new Set(readdirSync(dir))
const indexBefore = readFileSync(indexPath, 'utf8')

// "n" declines the blank migration Payload offers when it finds no schema changes.
const result = spawnSync('pnpm', ['payload', 'migrate:create', 'drift_check'], {
  input: 'n\n',
  encoding: 'utf8',
  shell: true,
  env: process.env,
})

const created = readdirSync(dir).filter((file) => !filesBefore.has(file))
const migration = created.find((file) => file.endsWith('.ts'))
const generatedSql = migration ? readFileSync(path.join(dir, migration), 'utf8') : ''

for (const file of created) rmSync(path.join(dir, file))
writeFileSync(indexPath, indexBefore)

if (migration) {
  console.error('Schema drift: the migrations do not match the collection config.')
  console.error('Payload would generate this migration; add it with `pnpm payload migrate:create <name>`:\n')
  console.error(generatedSql)
  process.exit(1)
}

if (result.status !== 0) {
  console.error('Could not run the drift check:\n' + (result.stdout ?? '') + (result.stderr ?? ''))
  process.exit(1)
}

console.log('Migrations match the collection config.')
