import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export const SESSION_TTL_SECONDS = 60 * 60 * 12

function secret() {
  const name = ['SUPERADMIN_SESSION_SECRET', 'SESSION_SECRET'].find(
    (key) => typeof process.env[key] === 'string' && process.env[key].trim(),
  )
  const value = name ? process.env[name].trim() : ''
  if (value.length < 32) {
    throw new Error(`${name ?? 'SESSION_SECRET'} is missing or shorter than 32 characters.`)
  }
  return value
}

function sign(body) {
  return createHmac('sha256', secret()).update(body).digest('base64url')
}

export function issueSession(email) {
  const now = Math.floor(Date.now() / 1000)
  const body = Buffer.from(
    JSON.stringify({ email, iat: now, exp: now + SESSION_TTL_SECONDS }),
  ).toString('base64url')
  return { token: `${body}.${sign(body)}`, maxAge: SESSION_TTL_SECONDS }
}

export function readSession(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null
  const [body, signature] = token.split('.')
  if (!body || !signature) return null
  let expected
  try {
    expected = sign(body)
  } catch {
    return null
  }
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (!payload?.exp || payload.exp * 1000 < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = scryptSync(String(password), salt, 64)
  return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`
}

export function verifyPassword(password, stored) {
  if (!stored) return false
  const [scheme, salt, hash] = String(stored).split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  try {
    const candidate = scryptSync(String(password), Buffer.from(salt, 'base64url'), 64)
    const expected = Buffer.from(hash, 'base64url')
    return candidate.length === expected.length && timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

function constantEqual(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  return left.length === right.length && timingSafeEqual(left, right)
}

export function verifyCredentials(email, password) {
  const expectedEmail = (process.env.SUPERADMIN_EMAIL || '').trim()
  if (!expectedEmail) {
    throw new Error('SUPERADMIN_EMAIL is not configured. Set it in the environment.')
  }
  if (!constantEqual(String(email).trim().toLowerCase(), expectedEmail.toLowerCase())) return false

  const hash = (process.env.SUPERADMIN_PASSWORD_HASH || '').trim()
  if (hash) return verifyPassword(password, hash)

  const plain = process.env.SUPERADMIN_PASSWORD
  if (typeof plain === 'string' && plain.length) return constantEqual(password, plain)

  throw new Error('No superadmin password is configured. Set SUPERADMIN_PASSWORD_HASH.')
}
