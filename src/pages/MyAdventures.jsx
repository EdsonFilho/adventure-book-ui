import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { usePlayer } from '../PlayerContext';
import { useToast } from '../ToastContext';

function statusBadgeClass(status) {
  if (status === 'DEAD')      return 'badge-DEAD';
  if (status === 'COMPLETED') return 'badge-COMPLETED';
  return 'badge-ACTIVE';
}

export default function MyAdventures() {
  const { playerName } = usePlayer();
  const { showError }  = useToast();
  const showErrorRef   = useRef(showError);
  useEffect(() => { showErrorRef.current = showError; });

  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    if (!playerName) { setSessions([]); return; }

    const controller = new AbortController();

    api.getSessions(playerName, controller.signal)
      .then(async (list) => {
        const uniqueBookIds = [...new Set(list.map(s => s.bookId))];
        const titleEntries  = await Promise.all(
          uniqueBookIds.map(id =>
            api.getBook(id)
              .then(b => [id, b.title])
              .catch(() => [id, null])
          )
        );
        const titleMap = Object.fromEntries(titleEntries);
        setSessions(list.map(s => ({ ...s, bookTitle: titleMap[s.bookId] ?? s.bookId })));
      })
      .catch(err => { if (!controller.signal.aborted) showErrorRef.current(err); });

    return () => controller.abort();
  }, [playerName]);

  if (sessions === null) return <div className="spinner" />;

  return (
    <div className="page-narrow">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '.35rem' }}>My Adventures</h1>
        <p style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>
          {playerName ? `Adventures for ${playerName}.` : 'No player set.'}
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          No adventures yet. <Link to="/" className="nav-link">Pick a book</Link> to start one.
        </div>
      ) : (
        <div className="stack">
          {sessions.map(s => (
            <div
              key={s.sessionId}
              className="card"
              style={{
                padding: '1.25rem 1.5rem',
                display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap',
                opacity: s.status === 'ACTIVE' ? 1 : 0.6,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, marginBottom: '.25rem' }}>{s.bookTitle}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--ink-faint)' }}>{s.health} HP</div>
              </div>
              <span className={`badge ${statusBadgeClass(s.status)}`}>
                {s.status.replace('_', ' ')}
              </span>
              {s.status === 'ACTIVE' ? (
                <Link to={`/sessions/${s.sessionId}`} className="btn btn-sm btn-primary">Resume</Link>
              ) : (
                <Link to={`/sessions/${s.sessionId}`} className="btn btn-sm">View Outcome</Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
