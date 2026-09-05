import { useEffect, useRef } from 'react';
import { type User, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { uploadProfilePhoto } from '../services/profilePhoto';

export function useLegacyPhotoMigration(user: User | null, photoURL: string, onError: (message: string) => void): void {
  const attempted = useRef<string | null>(null);
  useEffect(() => {
    if (!user || !photoURL.startsWith('data:') || attempted.current === user.uid) return;
    attempted.current = user.uid;
    void uploadProfilePhoto(user.uid, photoURL).then(async url => {
      await setDoc(doc(db, 'users', user.uid), { photoURL: url }, { merge: true });
      await updateProfile(user, { photoURL: url });
    }).catch(() => onError('Não foi possível atualizar sua foto antiga. Selecione uma nova foto no perfil para retomar a sincronização.'));
  }, [user, photoURL, onError]);
}
