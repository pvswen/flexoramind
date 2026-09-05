import { getIdTokenResult, signOut, type User } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app, auth } from '../firebase';

async function requireRecentLogin(user: User): Promise<void> {
  const token = await getIdTokenResult(user, true);
  const age = Date.now() - new Date(token.authTime).getTime();
  if (!Number.isFinite(age) || age < -60_000 || age > 5 * 60_000) {
    throw Object.assign(new Error('Faça login novamente antes de continuar.'), { code: 'auth/requires-recent-login' });
  }
}

export async function requestAccountDeletion(user: User): Promise<void> {
  await requireRecentLogin(user);
  const callable = httpsCallable<void, { status: 'completed' | 'pending' }>(getFunctions(app), 'deleteAccount');
  await callable();
  // A pending response means the durable backend job owns the remaining cleanup.
  try {
    localStorage.removeItem(`flexoramind_bootstrap_v1:${user.uid}`);
    localStorage.removeItem(`flexoramind:sync:${user.uid}`);
  } catch { /* Local storage restrictions must not prevent sign-out. */ }
  await signOut(auth);
}

export async function requestAccountDeactivation(user: User, days: number): Promise<void> {
  await requireRecentLogin(user);
  await httpsCallable(getFunctions(app), 'deactivateAccount')({ days });
  await signOut(auth);
}

export async function reactivateAccount(): Promise<void> {
  await httpsCallable(getFunctions(app), 'reactivateAccount')();
}
