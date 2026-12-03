const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/tasks').replace(/\/$/, '');

async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(`Cannot connect to the API at ${API_BASE_URL}. Check that your backend is running and the URL is correct.`);
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'object' && payload?.message
      ? payload.message
      : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return payload;
}

export const taskApi = {
  getAll: () => request('/'),
  getById: (id) => request(`/${encodeURIComponent(id)}`),
  create: (task) => request('/', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request(`/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(task) }),
  remove: (id) => request(`/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};