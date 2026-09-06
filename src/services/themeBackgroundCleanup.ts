import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from '../firebase';
import { deleteThemeBackground } from './themeStorage';
import type { CustomTheme } from '../context/appState';

interface CleanupJob { themeId: string; objectId: string; url: string }
const key = (uid: string) => `flexoramind:theme-cleanup:${uid}`;
const running = new Set<string>();
function jobs(uid: string): CleanupJob[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(uid)) || '[]');
    return Array.isArray(value) ? value.filter((job): job is CleanupJob => job && typeof job.themeId === 'string' && typeof job.objectId === 'string' && /^[\w-]{1,100}$/.test(job.objectId) && typeof job.url === 'string') : [];
  } catch { return []; }
}
/** Deletion is deferred until the server no longer references the old image. */
export function retireThemeBackground(uid: string, theme: CustomTheme): boolean {
  if (!theme.bgImageUrl) return true;
  try {
    const pending = jobs(uid);
    const objectId = theme.bgStorageId || theme.id;
    if (!pending.some(job => job.objectId === objectId)) pending.push({ themeId: theme.id, objectId, url: theme.bgImageUrl });
    localStorage.setItem(key(uid), JSON.stringify(pending));
    return true;
  } catch { return false; }
}
export async function cleanupRetiredThemeBackgrounds(uid: string): Promise<void> {
  if (running.has(uid) || !navigator.onLine) return;
  running.add(uid);
  try {
    for (const job of jobs(uid)) {
      const snapshot = await getDocFromServer(doc(db, 'users', uid));
      if (!snapshot.exists()) continue;
      const themes = snapshot.data().customization?.customThemes as CustomTheme[] | undefined;
      if (!Array.isArray(themes)) continue;
      if (themes.some(theme => theme.bgImageUrl === job.url || (theme.bgImageUrl && (theme.bgStorageId || theme.id) === job.objectId))) continue;
      await deleteThemeBackground(uid, job.objectId);
      localStorage.setItem(key(uid), JSON.stringify(jobs(uid).filter(item => item.objectId !== job.objectId)));
    }
  } catch { /* Retain exact-object jobs for the next successful sync/reload. */ }
  finally { running.delete(uid); }
}
