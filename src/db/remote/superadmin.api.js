const ENDPOINT = '/api/superadmin'

export class SuperadminApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'SuperadminApiError'
    this.status = status
  }
}

async function call(action, payload = {}) {
  let response
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
    })
  } catch {
    throw new SuperadminApiError('Could not reach the server. Check your connection and try again.', 0)
  }

  let result = null
  try {
    result = await response.json()
  } catch {
    result = null
  }
  if (!response.ok) {
    throw new SuperadminApiError(result?.error || 'The request could not be completed.', response.status)
  }
  return result
}

export function session() {
  return call('session')
}

export function login(email, password) {
  return call('login', { email, password })
}

export function logout() {
  return call('logout')
}

export function status() {
  return call('status')
}

export function approve(values) {
  return call('approve', values)
}

export function deactivate(values) {
  return call('deactivate', values)
}

export function restart(values) {
  return call('restart', values)
}
