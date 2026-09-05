import { afterEach, expect, test, vi } from 'vitest';
import { deleteApp } from 'firebase/app';
import { onAuthStateChanged } from 'firebase/auth';

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock('../firebase-config', () => ({
  useFirebaseEmulators: true,
  firebaseConfig: { apiKey: 'demo-api-key', projectId: 'demo-flexoramind', appId: '1:123456789:web:demo', authDomain: 'demo-flexoramind.firebaseapp.com', firestoreDatabaseId: '(default)' },
}));
vi.mock('firebase/firestore', async importOriginal => ({
  ...await importOriginal<typeof import('firebase/firestore')>(),
  initializeFirestore: vi.fn(() => ({})),
  connectFirestoreEmulator: vi.fn(),
}));

afterEach(() => vi.restoreAllMocks());

test('native iOS restores a signed-out session without waiting for a web OAuth iframe', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148');
  const { app, auth } = await import('../firebase');
  try {
    const user = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Native auth startup waited for an external dependency')), 2000);
      const unsubscribe = onAuthStateChanged(auth, current => { clearTimeout(timeout); unsubscribe(); resolve(current); }, reject);
    });
    expect(user).toBeNull();
    expect(document.querySelector('iframe')).toBeNull();
  } finally { await deleteApp(app); }
});
