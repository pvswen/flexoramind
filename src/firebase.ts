import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, getDocs, deleteDoc, getDocFromServer, deleteField } from 'firebase/firestore';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from './firebase-config';

const app = initializeApp(firebaseConfig);
let auth: ReturnType<typeof getAuth>;
try {
  auth = initializeAuth(app, {
    // Explicit fallback chain to avoid in-memory auth sessions on some Android WebView updates.
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    // Required for signInWithPopup/signInWithRedirect when initializeAuth is used manually.
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch {
  auth = getAuth(app);
}
export { auth };
// Use modern persistentLocalCache (replaces deprecated enableIndexedDbPersistence).
// Supports multi-tab via persistentMultipleTabManager.
// Wrapped in try/catch so Vite HMR re-imports don't crash with "already initialized" error.
let db: ReturnType<typeof getFirestore>;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    ...(firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
      ? { databaseId: firebaseConfig.firestoreDatabaseId }
      : {})
  });
} catch {
  db = getFirestore(app);
}
export { db };

export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export { storageRef, uploadBytes, getDownloadURL };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  code?: string;
  friendlyMessage: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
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
      return error instanceof Error ? error.message : 'Ocorreu um erro inesperado na sincronização.';
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  options?: { suppressUserEvent?: boolean; messageOverride?: string }
) {
  const friendlyMessage = options?.messageOverride || getFriendlyFirestoreErrorMessage(error, operationType, path);
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    code: getFirebaseErrorCode(error),
    friendlyMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  
  // Dispatch a custom event so AppContext can catch it and show a simple error message
  if (typeof window !== 'undefined' && !options?.suppressUserEvent) {
    window.dispatchEvent(new CustomEvent('app-error', { detail: friendlyMessage }));
  }
}

export { signInWithPopup, signInWithRedirect, getRedirectResult, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, getDocs, deleteDoc, getDocFromServer, deleteField };
