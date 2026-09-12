import { useAppContext } from '../context/AppContext';

export function SyncStatus() {
  const { syncStatus, user } = useAppContext();
  if (!user || !syncStatus || syncStatus === 'saved') return null;
  const message = syncStatus === 'offline' ? 'Sem conexão. Alterações salvas neste dispositivo.'
    : syncStatus === 'error' ? 'Sincronização pendente. Tentaremos novamente automaticamente.'
      : 'Salvando alterações…';
  return <div role="status" aria-live="polite" className="fixed bottom-24 left-1/2 z-[100] max-w-[90vw] -translate-x-1/2 rounded-xl bg-zinc-900 px-4 py-2 text-center text-xs text-white shadow-lg">{message}</div>;
}
