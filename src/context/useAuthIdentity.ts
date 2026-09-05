import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../firebase';

export function useAuthIdentity() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  useEffect(() => onAuthStateChanged(auth, current => {
    try {
      const provider = current?.providerData.find(item => item.providerId !== 'firebase')?.providerId;
      if (provider) localStorage.setItem('flexoramind:last_auth_provider', provider);
      if (current?.email) localStorage.setItem('flexoramind:last_auth_email', current.email.toLowerCase());
    } catch { /* Private browsing must not prevent sign-in. */ }
    setUser(current);
    setIsAuthReady(true);
  }), []);
  return { user, isAuthReady };
}
