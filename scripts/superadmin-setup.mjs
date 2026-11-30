/**
 * Creates the shared access tables and seeds the 23 November 2026 start date.
 * Safe to run repeatedly.
 *
 * Usage: npm run db:setup
 */
import { closePool } from '../api/_lib/db.js'
import { ensureSchema, readAccess } from '../api/_lib/access.js'

try {
  await ensureSchema()
  const access = await readAccess()
  console.log('Superadmin access tables are ready.')
  console.log(`  Started   : ${access.startedAt}`)
  console.log(`  Expires   : ${access.expiresAt}`)
  console.log(`  Status    : ${access.locked ? `LOCKED (${access.reason})` : 'active'}`)
  console.log(`  Contacts  : ${access.contacts.join(' / ')}`)
} catch (error) {
  console.error('Database setup failed:', error.message)
  process.exitCode = 1
} finally {
  await closePool()
}
