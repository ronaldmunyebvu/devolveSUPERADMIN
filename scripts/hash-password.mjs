/**
 * Prints a scrypt hash for SUPERADMIN_PASSWORD_HASH.
 *
 * Usage: npm run hash-password "your-password"
 */
import { hashPassword } from '../api/_lib/auth.js'

const password = process.argv[2]
if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "your-password"')
  process.exit(1)
}
console.log(hashPassword(password))
