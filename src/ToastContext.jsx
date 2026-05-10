import { createContext, useContext, useState, useCallback } from 'react';

const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, title = 'Error', type = 'error') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, title, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  }, []);

  const showError = useCallback((err) => {
    const title = err?.error ?? 'Error';
    const msg   = err?.message ?? String(err);
    addToast(msg, title, 'error');
  }, [addToast]);

  return (
    <ToastCtx.Provider value={{ addToast, showError }}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span className="toast-icon">{t.type === 'error' ? '⚠' : 'ℹ'}</span>
            <div className="toast-body">
              <div className="toast-title">{t.title}</div>
              <div className="toast-msg">{t.msg}</div>
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
