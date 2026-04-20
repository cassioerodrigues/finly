const BASE = '/api'

const req = (path, opts = {}) =>
  fetch(`${BASE}${path}`, { headers: { 'Content-Type': 'application/json' }, ...opts })
    .then(r => r.json())

export const get  = (path, params) => req(`${path}${params ? '?' + new URLSearchParams(params) : ''}`)
export const post = (path, body)   => req(path, { method: 'POST',   body: JSON.stringify(body) })
export const put  = (path, body)   => req(path, { method: 'PUT',    body: JSON.stringify(body) })
export const del  = (path)         => req(path, { method: 'DELETE' })
