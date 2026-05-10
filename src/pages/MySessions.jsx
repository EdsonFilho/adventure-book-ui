import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { getSessions, removeSession } from '../sessions';

function statusBadgeClass(status) {
  if (status === 'DEAD')      return 'badge-DEAD';
  if (status === 'COMPLETED') return 'badge-COMPLETED';
  if (status === 'UNKNOWN')   return '';
  return 'badge-ACTIVE';
}

function statusLabel(status) {
  if (status === 'UNKNOWN') return 'Unavailable';
  return status.replace('_', ' ');
}

function isResumable(status) {
  return status !== 'DEAD' && status !== 'COMPLETED' && status !== 'UNKNOWN';
}

export default function MySessions() {
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    const stored = getSessions();
    if (stored.length === 0) { setSessions([]); return; }
    Promise.all(
      stored.map(s =>
        api.getSession(s.sessionId)
          .then(data => ({ ...s, status: data.status, health: data.health }))
          .catch(() => ({ ...s, status: 'UNKNOWN' }))
      )
    ).then(setSessions);
  }, []);

  const remove = (sessionId) => {
    removeSession(sessionId);
    setSessions(prev => prev.filter(s => s.sessionId !== sessionId));
  };

  if (sessions === null) return <div className="spinner" />;

  return (
    <div className="page-narrow">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '.35rem' }}>My Sessions</h1>
        <p style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>Your ongoing and past adventures.</p>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          No sessions yet. <Link to="/" className="nav-link">Pick a book</Link> to start one.
        </div>
      ) : (
        <div className="stack">
          {sessions.map(s => (
            <div
              key={s.sessionId}
              className="card"
              style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, marginBottom: '.3rem', fontSize: '1rem' }}>{s.bookTitle}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--ink-faint)' }}>
                  Started {new Date(s.startedAt).toLocaleDateString()}
                  {s.health != null && ` · ${s.health} HP`}
                </div>
              </div>
              <span className={`badge ${statusBadgeClass(s.status)}`}>{statusLabel(s.status)}</span>
              {isResumable(s.status) && (
                <Link to={`/sessions/${s.sessionId}`} className="btn btn-sm btn-primary">Resume</Link>
              )}
              <button className="btn btn-sm btn-danger" onClick={() => remove(s.sessionId)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
