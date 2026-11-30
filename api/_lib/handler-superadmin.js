import { approve, deactivate, history, readAccess, restart } from './access.js'
import { issueSession, readSession, verifyCredentials } from './auth.js'
import {
  SESSION_COOKIE,
  clearSessionCookie,
  fail,
  json,
  parseCookies,
  readBody,
  sessionCookie,
} from './http.js'

class ApiError extends Error {
  constructor(message, statusCode = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

async function requireSession(event) {
  const session = readSession(parseCookies(event)[SESSION_COOKIE])
  if (!session?.email) throw new ApiError('Sign in as superadmin to continue.', 401)
  return session
}

async function view() {
  return { access: await readAccess(), history: await history() }
}

const ACTIONS = {
  async session(event) {
    const session = readSession(parseCookies(event)[SESSION_COOKIE])
    if (!session?.email) return { authenticated: false }
    return { authenticated: true, email: session.email, ...(await view()) }
  },

  async login(payload, event) {
    const email = String(payload.email || '').trim()
    const password = String(payload.password || '')
    if (!email || !password) throw new ApiError('Enter your email address and password.')
    let valid
    try {
      valid = verifyCredentials(email, password)
    } catch (error) {
      throw new ApiError(error.message, 500)
    }
    if (!valid) throw new ApiError('Incorrect superadmin credentials.', 401)

    const { token } = issueSession(email)
    return {
      authenticated: true,
      email,
      ...(await view()),
      cookie: sessionCookie(event, token),
    }
  },

  async logout(_payload, event) {
    return { cookie: clearSessionCookie(event) }
  },

  async status(_payload, event) {
    await requireSession(event)
    return view()
  },

  async approve(payload, event) {
    const session = await requireSession(event)
    await approve({
      until: payload.until ? String(payload.until).trim() : null,
      note: payload.note ? String(payload.note).trim().slice(0, 500) : null,
      actor: session.email,
    })
    return view()
  },

  async deactivate(payload, event) {
    const session = await requireSession(event)
    await deactivate({
      note: payload.note ? String(payload.note).trim().slice(0, 500) : null,
      actor: session.email,
    })
    return view()
  },

  async restart(payload, event) {
    const session = await requireSession(event)
    await restart({
      startedAt: payload.startedAt ? String(payload.startedAt).trim() : null,
      note: payload.note ? String(payload.note).trim().slice(0, 500) : null,
      actor: session.email,
    })
    return view()
  },
}

export default async function handler(event) {
  if (event.httpMethod !== 'POST') return fail('Method not allowed.', 405)

  let payload
  try {
    payload = readBody(event)
  } catch (error) {
    return fail(error.message, error.statusCode || 400)
  }

  const action = typeof payload.action === 'string' ? payload.action : ''
  const run = ACTIONS[action]
  if (!run) return fail('Unknown action.', 404)

  try {
    const result = await run(payload, event)
    const { cookie, ...body } = result
    const headers = cookie ? { 'set-cookie': cookie } : {}
    return json({ ...body, ok: true }, 200, headers)
  } catch (error) {
    if (error instanceof ApiError) return fail(error.message, error.statusCode)
    console.error('[superadmin]', error)
    return fail(error.message || 'The request could not be completed.', 500)
  }
}
