import { useState } from 'react';

export function useCurrentUser() {
  const [user, setUserState] = useState(() =>
    JSON.parse(localStorage.getItem('sdb_user') || 'null')
  );

  function setUser(u) {
    if (u) localStorage.setItem('sdb_user', JSON.stringify(u));
    else localStorage.removeItem('sdb_user');
    setUserState(u);
  }

  return { user, setUser };
}
