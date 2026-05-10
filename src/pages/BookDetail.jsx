import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { usePlayer } from '../PlayerContext';
import { useToast } from '../ToastContext';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError } = useToast();
  const { playerName } = usePlayer();

  const [book, setBook]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [newCat, setNewCat]       = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [starting, setStarting]   = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.getBook(id, controller.signal)
      .then(setBook)
      .catch(err => { if (!controller.signal.aborted) showError(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const removeCategory = async (name) => {
    try {
      await api.removeCategory(id, name);
      setBook(b => ({ ...b, categories: b.categories.filter(c => c !== name) }));
    } catch (err) {
      showError(err);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    const cat = newCat.trim();
    if (!cat) return;
    setAddingCat(true);
    try {
      await api.addCategory(id, cat);
      setBook(b => ({ ...b, categories: [...(b.categories || []), cat] }));
      setNewCat('');
    } catch (err) {
      showError(err);
    } finally {
      setAddingCat(false);
    }
  };

  const startGame = async () => {
    setStarting(true);
    try {
      const session = await api.createSession(id, playerName);
      navigate(`/sessions/${session.sessionId}`);
    } catch (err) {
      showError(err);
      setStarting(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (!book)   return <div className="empty-state">Book not found.</div>;

  return (
    <div className="page-narrow">
      {/* Breadcrumb */}
      <div style={{ marginBottom: '1.75rem' }}>
        <Link to="/" className="nav-link">← Library</Link>
      </div>

      {/* Header */}
      <div className="stack" style={{ gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '.4rem' }}>{book.title}</h1>
          <p style={{ fontStyle: 'italic', color: 'var(--ink-dim)', fontSize: '1.05rem' }}>
            by {book.author}
          </p>
        </div>
        {book.difficulty && (
          <div>
            <span className={`badge badge-${book.difficulty}`}>{book.difficulty}</span>
          </div>
        )}
      </div>

      <hr className="divider" />

      {/* Categories */}
      <div style={{ marginBottom: '2rem' }}>
        <div className="section-title">Categories</div>
        <div className="tag-list" style={{ marginBottom: '1rem' }}>
          {(book.categories || []).length === 0 && (
            <span style={{ color: 'var(--ink-faint)', fontSize: '.85rem', fontStyle: 'italic' }}>
              No categories yet.
            </span>
          )}
          {(book.categories || []).map(c => (
            <span key={c} className="tag">
              {c}
              <button
                onClick={() => removeCategory(c)}
                title={`Remove "${c}"`}
                aria-label={`Remove category ${c}`}
              >
                ✕
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={addCategory} style={{ display: 'flex', gap: '.6rem' }}>
          <input
            type="text"
            placeholder="Add a category…"
            value={newCat}
            onChange={e => setNewCat(e.target.value)}
            style={{ maxWidth: '280px' }}
          />
          <button
            type="submit"
            className="btn btn-sm"
            disabled={addingCat || !newCat.trim()}
          >
            {addingCat ? '…' : '+ Add'}
          </button>
        </form>
      </div>

      <hr className="divider" />

      {/* Play button */}
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <p style={{ marginBottom: '1.5rem', fontStyle: 'italic', color: 'var(--ink-faint)' }}>
          Ready to begin your journey?
        </p>
        <button
          className="btn btn-primary btn-lg"
          onClick={startGame}
          disabled={starting}
        >
          {starting ? 'Opening the book…' : '⚔ Play this Book'}
        </button>
      </div>
    </div>
  );
}
