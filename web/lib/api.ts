// Cliente API sem dependência de axios — usa fetch nativo
const API_BASE = (process.env.NEXT_PUBLIC_API_URL as string) || 'http://localhost:5000'

function getToken(): string {
  if (typeof window === 'undefined') return ''
  
  try {
    const authStorage = localStorage.getItem('auth-storage')
    if (authStorage) {
      const parsed = JSON.parse(authStorage)
      if (parsed.state?.token) return parsed.state.token
    }
  } catch (e) {}

  return localStorage.getItem('adminToken') || ''
}

function authHeaders(extra?: Record<string, string>): HeadersInit {
  const token = getToken()
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  }
}

async function handleRes(res: Response) {
  const text = await res.text()
  console.log(`API Response [${res.status}]:`, text.slice(0, 100))
  let data: any
  try { data = JSON.parse(text) } catch { data = text }
  if (!res.ok) throw { response: { data, status: res.status } }
  return data
}

const api = {
  get: (path: string) =>
    fetch(`${API_BASE}${path}`, { headers: authHeaders() }).then(handleRes),

  post: (path: string, body: any, isFormData = false) => {
    const headers = isFormData ? authHeaders() : authHeaders({ 'Content-Type': 'application/json' })
    return fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers,
      body: isFormData ? body : JSON.stringify(body)
    }).then(handleRes)
  },

  put: (path: string, body: any, isFormData = false) => {
    const headers = isFormData ? authHeaders() : authHeaders({ 'Content-Type': 'application/json' })
    return fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers,
      body: isFormData ? body : JSON.stringify(body)
    }).then(handleRes)
  },

  delete: (path: string) =>
    fetch(`${API_BASE}${path}`, { method: 'DELETE', headers: authHeaders() }).then(handleRes),
}

export default api
