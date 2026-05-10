import { createContext, useContext, useState } from 'react';
import { getPlayerName, setPlayerName, clearPlayerName } from './player';

const PlayerContext = createContext(null);

export function usePlayer() {
  return useContext(PlayerContext);
}

export function PlayerProvider({ children }) {
  const [playerName, setPlayer] = useState(() => getPlayerName());
  const [input, setInput]       = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (!name) return;
    setPlayerName(name);
    setPlayer(name);
    setInput('');
  };

  const switchPlayer = () => {
    clearPlayerName();
    setPlayer(null);
    setInput('');
  };

  return (
    <PlayerContext.Provider value={{ playerName, switchPlayer }}>
      {children}

      {!playerName && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: '.35rem' }}>Who is playing?</h2>
            <p style={{ color: 'var(--ink-faint)', fontStyle: 'italic', marginBottom: '1.5rem', fontSize: '.9rem' }}>
              Enter your name to track your adventures.
            </p>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Your name…"
                value={input}
                onChange={e => setInput(e.target.value)}
                autoFocus
                style={{ marginBottom: '1rem' }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={!input.trim()}
              >
                Begin
              </button>
            </form>
          </div>
        </div>
      )}
    </PlayerContext.Provider>
  );
}
