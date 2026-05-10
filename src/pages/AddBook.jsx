import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const PLACEHOLDER = JSON.stringify(
  {
    title: "The Lost Temple",
    author: "J. Explorer",
    difficulty: "MEDIUM",
    categories: ["adventure", "mystery"],
    sections: [
      {
        id: "1",
        text: "You stand before the temple entrance.",
        type: "BEGIN",
        options: [
          { description: "Enter the temple", gotoId: 2 },
          { description: "Turn back",        gotoId: 3 },
        ],
      },
      { id: "2", text: "You find treasure!",      type: "END", options: [] },
      { id: "3", text: "You walk away safely.",   type: "END", options: [] },
    ],
  },
  null,
  2
);

function errorMessage(err) {
  if (err?.status === 422 && err?.message) return err.message;
  if (err?.status === 400) return 'The submitted JSON is invalid. Please check the format and try again.';
  return 'Something went wrong on the server. Please try again later.';
}

export default function AddBook() {
  const [json, setJson]             = useState('');
  const [fileName, setFileName]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]       = useState(null);
  const [error, setError]           = useState(null);
  const fileInputRef                = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    const reader = new FileReader();
    reader.onload = (ev) => setJson(ev.target.result);
    reader.onerror = () => setError('Could not read the file. Please try again.');
    reader.readAsText(file);
  };

  const clearFile = () => {
    setFileName('');
    setJson('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    let payload;
    try {
      payload = JSON.parse(json);
    } catch {
      setError('Invalid JSON — could not parse the input. Please check brackets, commas, and quotes.');
      return;
    }

    setSubmitting(true);
    try {
      const book = await api.createBook(payload);
      setSuccess(book);
      setJson('');
      setFileName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-narrow">
      <div style={{ marginBottom: '1.75rem' }}>
        <Link to="/" className="nav-link">← Library</Link>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '.35rem' }}>Add a Book</h1>
        <p style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>
          Choose a JSON file from your computer, or paste the content directly.
        </p>
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <span>
            Book added! ID:{' '}
            <Link to={`/books/${success.id}`} className="nav-link" style={{ fontFamily: 'monospace', fontSize: '.85rem' }}>
              {success.id}
            </Link>
            {success.title && ` · "${success.title}"`}
          </span>
          <button className="btn btn-sm" onClick={() => setSuccess(null)} aria-label="Dismiss">✕</button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          <span>{error}</span>
          <button className="btn btn-sm" onClick={() => setError(null)} aria-label="Dismiss">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1.25rem' }}>
          <label>JSON File</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="book-file"
            />
            <label htmlFor="book-file" className="btn btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
              Choose file
            </label>
            {fileName ? (
              <span style={{ fontSize: '.85rem', color: 'var(--ink-dim)', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                {fileName}
                <button type="button" onClick={clearFile} className="btn btn-sm btn-danger" aria-label="Clear file">✕</button>
              </span>
            ) : (
              <span style={{ fontSize: '.82rem', color: 'var(--ink-faint)', fontStyle: 'italic' }}>No file chosen</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label htmlFor="book-json">
            {fileName ? 'Preview / Edit' : 'Or paste JSON directly'}
          </label>
          <textarea
            id="book-json"
            value={json}
            onChange={e => { setJson(e.target.value); setError(null); }}
            placeholder={PLACEHOLDER}
            rows={22}
            style={{ width: '100%' }}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || !json.trim()}
        >
          {submitting ? 'Submitting…' : 'Add Book'}
        </button>
      </form>
    </div>
  );
}
