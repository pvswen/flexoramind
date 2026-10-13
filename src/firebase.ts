import { initializeApp } from 'firebase/app';
import { Capacitor } from '@capacitor/core';
import { getAuth, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, persistentSingleTabManager, terminate, clearIndexedDbPersistence, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, addDoc, getDocs, deleteDoc, getDocFromServer, deleteField, serverTimestamp } from 'firebase/firestore';
import { recordDiagnostic } from './services/diagnostics';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { firebaseConfig, useFirebaseEmulators } from './firebase-config';
import { connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

export const app = initializeApp(firebaseConfig);
let auth: ReturnType<typeof getAuth>;
try {
  auth = initializeAuth(app, {
    // Explicit fallback chain to avoid in-memory auth sessions on some Android WebView updates.
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    // Native Google login uses the Capacitor credential flow. The web resolver
    // proactively loads a remote iframe on iOS, delaying even signed-out startup.
    ...(Capacitor.isNativePlatform() ? {} : { popupRedirectResolver: browserPopupRedirectResolver }),
  });
} catch {
  auth = getAuth(app);
}
export { auth };

// App Check na web: só liga com a chave configurada e fora dos emuladores. Nos apps nativos precisa de
// um provedor próprio (Play Integrity / App Attest), por isso fica desligado lá por enquanto.
if (import.meta.env.VITE_APP_CHECK_SITE_KEY && !useFirebaseEmulators && !Capacitor.isNativePlatform()) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(import.meta.env.VITE_APP_CHECK_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
  } catch { /* já iniciado (recarga do Vite) */ }
}
// Use modern persistentLocalCache (replaces deprecated enableIndexedDbPersistence).
// Supports multi-tab via persistentMultipleTabManager.
// Wrapped in try/catch so Vite HMR re-imports don't crash with "already initialized" error.
let db: ReturnType<typeof getFirestore>;
try {
  db = initializeFirestore(app, {
    // Nativo tem uma única WebView; no navegador, várias abas dividem o mesmo cache (B18).
    localCache: persistentLocalCache({
      tabManager: Capacitor.isNativePlatform() ? persistentSingleTabManager(undefined) : persistentMultipleTabManager(),
    }),
  }, firebaseConfig.firestoreDatabaseId);
} catch {
  db = getFirestore(app);
}
export { db };
if (useFirebaseEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(getFunctions(app), '127.0.0.1', 5001);
}

export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function getFirebaseErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

export function getFriendlyFirestoreErrorMessage(error: unknown, operationType: OperationType, path: string | null) {
  const code = getFirebaseErrorCode(error);

  switch (code) {
    case 'permission-denied':
      if (operationType === OperationType.GET) {
        return 'Não foi possível sincronizar com a nuvem agora. Você pode continuar usando os dados já salvos neste dispositivo.';
      }
      return 'Você não tem permissão para sincronizar esta informação agora.';
    case 'unauthenticated':
      return 'Sua sessão expirou. Faça login novamente para continuar sincronizando.';
    case 'unavailable':
      return 'A sincronização em nuvem está indisponível no momento. Tente novamente em instantes.';
    case 'failed-precondition':
      return path?.includes('/private/')
        ? 'Alguns dados privados não puderam ser sincronizados agora.'
        : 'A sincronização não pôde ser concluída neste momento.';
    default:
      return 'Ocorreu um erro inesperado na sincronização. Tente novamente.';
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  options?: { suppressUserEvent?: boolean; messageOverride?: string }
) {
  const friendlyMessage = options?.messageOverride || getFriendlyFirestoreErrorMessage(error, operationType, path);
  recordDiagnostic(error);
  
  // Dispatch a custom event so AppContext can catch it and show a simple error message
  if (typeof window !== 'undefined' && !options?.suppressUserEvent) {
    window.dispatchEvent(new CustomEvent('app-error', { detail: friendlyMessage }));
  }
}

export { terminate, clearIndexedDbPersistence };
export { signInWithPopup, signInWithRedirect, getRedirectResult, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, addDoc, getDocs, deleteDoc, getDocFromServer, deleteField, serverTimestamp };
