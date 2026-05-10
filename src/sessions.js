const KEY = 'adventure_book_sessions';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; }
  catch { return []; }
}

function persist(sessions) {
  localStorage.setItem(KEY, JSON.stringify(sessions));
}

export function saveSession({ sessionId, bookId, bookTitle }) {
  const sessions = load().filter(s => s.sessionId !== sessionId);
  sessions.unshift({ sessionId, bookId, bookTitle, startedAt: new Date().toISOString() });
  persist(sessions);
}

export function getSessions() {
  return load();
}

export function removeSession(sessionId) {
  persist(load().filter(s => s.sessionId !== sessionId));
}
