import { useAppContext } from '../context/AppContext';

export function SyncStatus() {
  const { syncStatus, user } = useAppContext();
  if (!user || !syncStatus || syncStatus === 'saved') return null;
  const message = syncStatus === 'offline' ? 'Sem conexão. Alterações salvas neste dispositivo.'
    : syncStatus === 'error' ? 'Sincronização pendente. Tentaremos novamente automaticamente.'
      : 'Salvando alterações…';
  return <div role="status" aria-live="polite" className="ui-sync-notice">{message}</div>;
}
