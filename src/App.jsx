import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { ToastProvider }  from './ToastContext';
import { PlayerProvider, usePlayer } from './PlayerContext';
import Catalogue    from './pages/Catalogue';
import BookDetail   from './pages/BookDetail';
import GamePlayer   from './pages/GamePlayer';
import MyAdventures from './pages/MyAdventures';
import AddBook      from './pages/AddBook';

function Nav() {
  const { playerName, switchPlayer } = usePlayer();
  return (
    <nav>
      <div className="nav-inner">
        <Link to="/" className="nav-logo">&#9876; Adventure Book</Link>
        <Link to="/books/new"   className="nav-link" style={{ fontSize: '.8rem' }}>+ Add Book</Link>
        <Link to="/adventures"  className="nav-link" style={{ fontSize: '.8rem' }}>My Adventures</Link>
        {playerName && (
          <div className="nav-player">
            <span>Playing as <strong>{playerName}</strong></span>
            <span>·</span>
            <button onClick={switchPlayer}>Switch</button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PlayerProvider>
          <Nav />
          <Routes>
            <Route path="/"              element={<Catalogue />} />
            <Route path="/books/new"     element={<AddBook />} />
            <Route path="/books/:id"     element={<BookDetail />} />
            <Route path="/adventures"    element={<MyAdventures />} />
            <Route path="/sessions/:id"  element={<GamePlayer />} />
          </Routes>
        </PlayerProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
