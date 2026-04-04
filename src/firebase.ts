import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentSingleTabManager, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, getDocs, deleteDoc, getDocFromServer, deleteField } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Use modern persistentLocalCache (replaces deprecated enableIndexedDbPersistence).
// Supports multi-tab via persistentMultipleTabManager for a PWA-ready setup.
export const db = initializeFirestore(app, {
  // persistentSingleTabManager evita o bloqueio de "primary tab election"
  // que ocorre no mobile quando um Service Worker antigo ainda está ativo.
  // O multi-tab manager causava loading infinito em PWA com cache desatualizado.
  localCache: persistentLocalCache({ tabManager: persistentSingleTabManager(undefined) }),
  ...(firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? { databaseId: firebaseConfig.firestoreDatabaseId }
    : {})
});

export const googleProvider = new GoogleAuthProvider();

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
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
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('app-error', { detail: errInfo.error }));
  }
}

export { signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword, getAdditionalUserInfo, sendPasswordResetEmail, sendEmailVerification, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, getDocs, deleteDoc, getDocFromServer, deleteField };
