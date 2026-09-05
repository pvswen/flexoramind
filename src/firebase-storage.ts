import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from './firebase';
import { connectStorageEmulator } from 'firebase/storage';
import { useFirebaseEmulators } from './firebase-config';

export const storage = getStorage(app);
if (useFirebaseEmulators) connectStorageEmulator(storage, '127.0.0.1', 9199);
export { storageRef, uploadBytes, getDownloadURL };
