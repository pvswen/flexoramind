import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from './firebase';

export const storage = getStorage(app);
export { storageRef, uploadBytes, getDownloadURL };
