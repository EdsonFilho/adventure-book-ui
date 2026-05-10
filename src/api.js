const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) throw { status: res.status, ...json };
  return json;
}

export const api = {
  // Books
  getBooks: (params = {}, signal) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return request(`/books${qs ? '?' + qs : ''}`, { signal });
  },
  getBook:    (id, signal) => request(`/books/${id}`, { signal }),
  createBook: (body)      => request('/books', { method: 'POST', body: JSON.stringify(body) }),
  addCategory: (id, category) =>
    request(`/books/${id}/categories`, {
      method: 'POST',
      body: JSON.stringify({ category }),
    }),
  removeCategory: (id, name) =>
    request(`/books/${id}/categories/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    }),

  // Sessions
  createSession: (bookId, playerName) =>
    request('/sessions', { method: 'POST', body: JSON.stringify({ bookId, playerName }) }),
  getSessions: (playerName, signal) =>
    request(`/sessions?playerName=${encodeURIComponent(playerName)}`, { signal }),
  getSession: (id, signal) => request(`/sessions/${id}`, { signal }),
  makeMove: (id, optionIndex) =>
    request(`/sessions/${id}/moves`, {
      method: 'POST',
      body: JSON.stringify({ optionIndex }),
    }),
};
