// Firebase configuration assembled from environment variables.
// The original firebase-applet-config.json is no longer committed to version control.
export const useFirebaseEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';
export const firebaseConfig = useFirebaseEmulators ? {
  apiKey: 'demo-api-key', authDomain: 'demo-flexoramind.firebaseapp.com', projectId: 'demo-flexoramind',
  storageBucket: 'demo-flexoramind.appspot.com', messagingSenderId: '123456789', appId: '1:123456789:web:demo',
  measurementId: '', firestoreDatabaseId: '(default)',
} : {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)',
};
