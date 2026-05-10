const KEY = 'adventure_book_player';

export const getPlayerName  = ()     => localStorage.getItem(KEY);
export const setPlayerName  = (name) => localStorage.setItem(KEY, name);
export const clearPlayerName = ()    => localStorage.removeItem(KEY);
