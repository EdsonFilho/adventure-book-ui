import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../ToastContext';

function healthColor(hp, max = 10) {
  const pct = hp / max;
  if (pct > .6) return 'var(--green)';
  if (pct > .3) return 'var(--accent)';
  return 'var(--red)';
}

function HealthBar({ hp, maxHp = 10 }) {
  const pct = Math.max(0, Math.min(1, hp / maxHp)) * 100;
  return (
    <div className="health-bar-wrap">
      <div className="health-bar">
        <div
          className="health-bar-fill"
          style={{ width: `${pct}%`, background: healthColor(hp, maxHp) }}
        />
      </div>
      <span className="health-val">{hp}/{maxHp}</span>
    </div>
  );
}

function DeathScreen({ section }) {
  return (
    <div className="end-screen end-death">
      <div className="end-icon">💀</div>
      <h1 className="end-title">You Have Fallen</h1>
      {section?.text && (
        <div className="narrative-box" style={{ maxWidth: '560px', width: '100%', textAlign: 'left' }}>
          <p className="narrative">{section.text}</p>
        </div>
      )}
      <Link to="/" className="btn btn-lg" style={{ marginTop: '.5rem' }}>Return to the Library</Link>
    </div>
  );
}

function VictoryScreen({ section }) {
  return (
    <div className="end-screen end-victory">
      <div className="end-icon">✨</div>
      <h1 className="end-title">Adventure Complete</h1>
      {section?.text && (
        <div className="narrative-box" style={{ maxWidth: '560px', width: '100%', textAlign: 'left' }}>
          <p className="narrative">{section.text}</p>
        </div>
      )}
      <Link to="/" className="btn btn-primary btn-lg" style={{ marginTop: '.5rem' }}>Return to the Library</Link>
    </div>
  );
}

export default function GamePlayer() {
  const { id } = useParams();
  const { showError } = useToast();
  const narrativeRef = useRef(null);

  const [session, setSession]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [moving, setMoving]           = useState(false);
  const [consequence, setConsequence] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api.getSession(id, controller.signal)
      .then(setSession)
      .catch(err => { if (!controller.signal.aborted) showError(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const makeMove = async (optionIndex) => {
    setMoving(true);
    setConsequence(null);
    try {
      const result = await api.makeMove(id, optionIndex);
      // result may contain consequence info before updating session state
      if (result?.consequence) {
        setConsequence(result.consequence);
      }
      // Refresh session state
      const updated = await api.getSession(id);
      setSession(updated);
      // Scroll to narrative
      setTimeout(() => narrativeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    } catch (err) {
      showError(err);
    } finally {
      setMoving(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (!session) return <div className="empty-state">Session not found.</div>;

  const { status, health, currentSection } = session;

  if (status === 'DEAD')      return <div className="page-narrow"><DeathScreen section={currentSection} /></div>;
  if (status === 'COMPLETED') return <div className="page-narrow"><VictoryScreen section={currentSection} /></div>;

  const options = currentSection?.options ?? [];

  return (
    <div className="page-narrow">
      {/* Back link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" className="nav-link">← Library</Link>
      </div>

      {/* Status bar */}
      <div className="game-bar" style={{ marginBottom: '1.75rem' }}>
        <div className="game-bar-item">
          <span className="game-bar-label">Status</span>
          <span className={`badge badge-${status}`}>{status}</span>
        </div>
        <div className="game-bar-item" style={{ flex: 1, minWidth: '160px' }}>
          <span className="game-bar-label">Health</span>
          <HealthBar hp={health} />
        </div>
      </div>

      {/* Consequence banner */}
      {consequence?.text && (
        <div className="consequence" style={{ marginBottom: '1.5rem' }}>
          {consequence.text}
        </div>
      )}

      {/* Narrative */}
      <div ref={narrativeRef} className="narrative-box" style={{ marginBottom: '2rem' }}>
        <p className="narrative">{currentSection?.text ?? 'The page is blank…'}</p>
      </div>

      {/* Choices */}
      {options.length > 0 ? (
        <>
          <div className="section-title">What do you do?</div>
          <div className="choices">
            {options.map((opt, i) => (
              <button
                key={i}
                className="choice-btn"
                disabled={moving}
                onClick={() => makeMove(i)}
              >
                <span className="choice-num">{i + 1}.</span>
                <span>{opt.description}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state" style={{ padding: '1.5rem 0' }}>
          The story has no more paths.
        </div>
      )}
    </div>
  );
}
