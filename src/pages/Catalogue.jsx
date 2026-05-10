import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../ToastContext';

const DIFFICULTIES = ['', 'EASY', 'MEDIUM', 'HARD'];

export default function Catalogue() {
  const { showError } = useToast();
  const showErrorRef = useRef(showError);
  useEffect(() => { showErrorRef.current = showError; });

  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ title: '', author: '', category: '', difficulty: '' });
  const [applied, setApplied] = useState({});

  const fetchBooks = useCallback(async (params, signal) => {
    setLoading(true);
    try {
      const data = await api.getBooks(params, signal);
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!signal?.aborted) showErrorRef.current(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks({}, controller.signal);
    return () => controller.abort();
  }, [fetchBooks]);

  const handleSearch = (e) => {
    e.preventDefault();
    setApplied(filters);
    fetchBooks(filters);
  };

  const handleReset = () => {
    const empty = { title: '', author: '', category: '', difficulty: '' };
    setFilters(empty);
    setApplied(empty);
    fetchBooks({});
  };

  const set = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="page">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '.35rem' }}>The Library</h1>
        <p style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>Choose your adventure, traveller.</p>
      </div>

      <form className="filter-bar" onSubmit={handleSearch}>
        <div>
          <label htmlFor="f-title">Title</label>
          <input id="f-title" type="text" placeholder="Search title…" value={filters.title} onChange={set('title')} />
        </div>
        <div>
          <label htmlFor="f-author">Author</label>
          <input id="f-author" type="text" placeholder="Search author…" value={filters.author} onChange={set('author')} />
        </div>
        <div>
          <label htmlFor="f-cat">Category</label>
          <input id="f-cat" type="text" placeholder="e.g. Fantasy…" value={filters.category} onChange={set('category')} />
        </div>
        <div>
          <label htmlFor="f-diff">Difficulty</label>
          <select id="f-diff" value={filters.difficulty} onChange={set('difficulty')}>
            {DIFFICULTIES.map(d => (
              <option key={d} value={d}>{d || 'Any difficulty'}</option>
            ))}
          </select>
        </div>
        <div className="filter-action" style={{ display: 'flex', gap: '.5rem', alignItems: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-sm" style={{ height: '2.25rem' }}>Search</button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={handleReset} style={{ height: '2.25rem' }}>Reset</button>
        </div>
      </form>

      {loading ? (
        <div className="spinner" />
      ) : books.length === 0 ? (
        <div className="empty-state">No books found. Try different filters.</div>
      ) : (
        <div className="book-grid">
          {books.map(book => (
            <Link key={book.id} to={`/books/${book.id}`} className="card book-card">
              <div className="book-card-title">{book.title}</div>
              <div className="book-card-author">by {book.author}</div>
              <div className="book-card-footer">
                {book.difficulty && (
                  <span className={`badge badge-${book.difficulty}`}>{book.difficulty}</span>
                )}
                {(book.categories || []).slice(0, 3).map(c => (
                  <span key={c} className="tag">{c}</span>
                ))}
                {(book.categories || []).length > 3 && (
                  <span className="tag">+{book.categories.length - 3}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
