const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export function getStoredToken() {
  return localStorage.getItem('onit_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('onit_token', token);
  } else {
    localStorage.removeItem('onit_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
