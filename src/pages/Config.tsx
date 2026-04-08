import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppContext } from '../context/AppContext';
import { useBetaUpdate } from '../context/BetaUpdateContext';
import { cn, glassCardClass } from '../lib/utils';
import { Moon, Sun, Monitor, Trash2, Save, AlertTriangle, ShieldOff, LogOut, ChevronRight, Palette, BellOff, Download, RefreshCw, Smartphone } from 'lucide-react';
import { auth, updatePassword } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { SupportSections } from '../components/SupportSections';
import { triggerHaptic } from '../utils/haptic';

export function Config({ subTab, setActiveTab }: { subTab?: string | null, setActiveTab: (tab: string) => void }) {
  const { state, updateSettings, updateCustomization, logout, clearHistory, setError, deleteAccount, deactivateAccount } = useAppContext();
  const { status, manifest, currentVersion, channel, hasDirectDownload, error: updateError, checkedAt, isNativeAndroid, isUpdateAvailable, checkForUpdates, openUpdate } = useBetaUpdate();

  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    } else {
      setNotifPermission('unsupported');
    }
  }, []);

  useEffect(() => {
    if (subTab === 'notifications') {
      const el = document.getElementById('notifications-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [subTab]);

  const handleToggleGeneralNotif = async () => {
    const newState = !state.settings.notifications;
    if (newState && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        setNotifPermission(permission);
        if (permission !== 'granted') return;
      } else if (Notification.permission === 'denied') {
        setActiveTab('notificacoes-ajuda');
        return;
      }
    }
    updateSettings({ notifications: newState });
  };

  const handleToggleHydrationNotif = async () => {
    const newState = !state.settings.hydrationReminders;
    if (newState && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        setNotifPermission(permission);
        if (permission !== 'granted') return;
      } else if (Notification.permission === 'denied') {
        setActiveTab('notificacoes-ajuda');
        return;
      }
    }
    updateSettings({ hydrationReminders: newState });
  };

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleClearHistory = async () => {
    try {
      triggerHaptic('medium');
      await clearHistory();
      setShowClearHistoryConfirm(false);
      setActiveTab('dashboard');
    } catch (error: any) {
      setError('Erro ao apagar histórico: ' + error.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'As senhas não coincidem', type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ text: 'A senha deve ter pelo menos 6 caracteres', type: 'error' });
      return;
    }
    setIsChangingPassword(true);
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        setPasswordMessage({ text: 'Senha alterada com sucesso!', type: 'success' });
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordMessage({ text: '', type: '' }), 3000);
      } else {
        setPasswordMessage({ text: 'Usuário não autenticado', type: 'error' });
      }
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        setPasswordMessage({ text: 'Por segurança, faça login novamente para mudar a senha', type: 'error' });
      } else {
        setPasswordMessage({ text: 'Erro ao alterar senha: ' + error.message, type: 'error' });
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      triggerHaptic('medium');
      await deleteAccount();
      setShowDeleteConfirm(false);
      setActiveTab('dashboard');
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        setError('Por segurança, saia e faça login novamente antes de excluir sua conta.');
      } else {
        setError('Erro ao excluir conta: ' + error.message);
      }
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setIsDeactivating(true);
    try {
      triggerHaptic('medium');
      await deactivateAccount(30);
      setShowDeactivateConfirm(false);
    } catch (error: any) {
      setError('Erro ao desativar conta: ' + error.message);
      setShowDeactivateConfirm(false);
    } finally {
      setIsDeactivating(false);
    }
  };

  const Toggle = ({ value, onToggle }: { value: boolean; onToggle: () => void }) => (
    <button
      onClick={() => { triggerHaptic('light'); onToggle(); }}
      className={cn("w-11 h-6 rounded-full transition-colors relative shrink-0", value ? "bg-gd" : "bg-dk/10 dark:bg-white/10")}
    >
      <div className={cn("w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm", value ? "translate-x-6" : "translate-x-1")} />
    </button>
  );

  const SettingRow = ({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-black/5 dark:border-white/5 last:border-0 gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-dk dark:text-white leading-tight">{label}</p>
        {description && <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5 leading-snug">{description}</p>}
      </div>
      {children}
    </div>
  );

  const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-[10px] font-extrabold text-gr/50 dark:text-white/25 uppercase tracking-[0.15em] mb-3">{children}</p>
  );

  const formatCheckedAt = (value: number | null) => {
    if (!value) return 'Ainda nao verificado';
    return new Date(value).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ── Confirmation Overlays ─────────────────────────────────────────────────
  // Rendered via ReactDOM.createPortal so parent motion.div transforms do NOT
  // create a new CSS "containing block" that breaks position:fixed centering.
  const overlays = (
    <AnimatePresence>
      {showClearHistoryConfirm && (
        <motion.div
          key="clear-history-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="theme-overlay-backdrop"
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-black/10 dark:border-white/10"
          >
            <div className="w-16 h-16 bg-gp rounded-2xl flex items-center justify-center text-gd mb-6 mx-auto">
              <Trash2 size={28} />
            </div>
            <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Apagar histórico?</h2>
            <p className="text-sm text-gr dark:text-white/60 text-center mb-8 leading-relaxed">
              Todos os seus dados de treinos, refeições e métricas serão removidos permanentemente.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={handleClearHistory} className="w-full bg-gd text-white font-bold py-3.5 rounded-2xl hover:opacity-90 transition-all">
                Sim, apagar tudo
              </button>
              <button onClick={() => setShowClearHistoryConfirm(false)} className="w-full bg-black/5 dark:bg-white/5 text-dk dark:text-white font-bold py-3.5 rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all">
                Cancelar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {showDeleteConfirm && (
        <motion.div
          key="delete-account-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="theme-overlay-backdrop"
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-red-200 dark:border-red-900/40"
          >
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center text-red-500 mb-6 mx-auto">
              <AlertTriangle size={28} />
            </div>
            <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Excluir Conta?</h2>
            <p className="text-sm text-gr dark:text-white/60 text-center mb-8 leading-relaxed">
              Isso apagará permanentemente todo o seu progresso. Esta ação é irreversível.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={handleDeleteAccount} disabled={isDeleting} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-2xl transition-all disabled:opacity-50">
                {isDeleting ? 'Excluindo...' : 'Sim, excluir permanentemente'}
              </button>
              <button onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting} className="w-full bg-black/5 dark:bg-white/5 text-dk dark:text-white font-bold py-3.5 rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all">
                Cancelar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {showDeactivateConfirm && (
        <motion.div
          key="deactivate-account-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="theme-overlay-backdrop"
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-black/10 dark:border-white/10"
          >
            <div className="w-16 h-16 bg-gp rounded-2xl flex items-center justify-center text-gd mb-6 mx-auto">
              <ShieldOff size={28} />
            </div>
            <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Desativar conta?</h2>
            <p className="text-sm text-gr dark:text-white/60 text-center mb-8 leading-relaxed">
              Sua conta ficará inativa por 30 dias. Você poderá reativá-la fazendo login novamente.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={handleDeactivateAccount} disabled={isDeactivating} className="w-full bg-gd text-white font-bold py-3.5 rounded-2xl hover:opacity-90 transition-all disabled:opacity-50">
                {isDeactivating ? 'Desativando...' : 'Sim, desativar agora'}
              </button>
              <button onClick={() => setShowDeactivateConfirm(false)} disabled={isDeactivating} className="w-full bg-black/5 dark:bg-white/5 text-dk dark:text-white font-bold py-3.5 rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all">
                Cancelar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ── Shared Section Components ─────────────────────────────────────────────

  const AppearanceSection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Aparência</SectionLabel>
      <div className="grid grid-cols-4 gap-2 mb-4">
        {(['light', 'dark', 'system'] as const).map(t => (
          <button
            key={t}
            onClick={() => {
              triggerHaptic('light');
              updateSettings({ theme: t });
              if (state.customization?.themeId !== 'default') updateCustomization({ themeId: 'default' });
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all",
              state.settings.theme === t && state.customization?.themeId === 'default'
                ? "border-gd bg-gp text-gd"
                : "border-transparent bg-cr dark:bg-white/5 text-gr hover:bg-cd dark:hover:bg-white/10"
            )}
          >
            {t === 'light' && <Sun size={18} />}
            {t === 'dark' && <Moon size={18} />}
            {t === 'system' && <Monitor size={18} />}
            <span className="text-[9px] font-bold uppercase tracking-wide">
              {t === 'light' ? 'Solar' : t === 'dark' ? 'Lunar' : 'Sistema'}
            </span>
          </button>
        ))}
        <button
          onClick={() => { triggerHaptic('light'); setActiveTab('customizacao'); }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all",
            state.customization?.themeId && state.customization.themeId !== 'default'
              ? "border-gd bg-gp text-gd"
              : "border-transparent bg-cr dark:bg-white/5 text-gr hover:bg-cd dark:hover:bg-white/10"
          )}
        >
          <Palette size={18} />
          <span className="text-[9px] font-bold uppercase tracking-wide">Exclusivo</span>
        </button>
      </div>

      <button
        onClick={() => { triggerHaptic('medium'); setActiveTab('customizacao'); }}
        className="w-full flex items-center justify-between p-3.5 bg-gp/50 hover:bg-gp rounded-xl border border-gd/10 hover:border-gd/30 transition-all group"
      >
        <div className="flex items-center gap-3">
          <Palette size={16} className="text-gd" />
          <span className="text-sm font-bold text-gd">Editar Temas e Badges</span>
        </div>
        <ChevronRight size={16} className="text-gd/40 group-hover:translate-x-0.5 transition-transform" />
      </button>

      <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
        <SectionLabel>Animações</SectionLabel>
        <SettingRow label="Animações Globais" description="Ativa efeitos visuais e transições em todo o app">
          <Toggle value={!!state.settings.allAnimations} onToggle={() => updateSettings({ allAnimations: !state.settings.allAnimations })} />
        </SettingRow>
        <SettingRow label="Perfil de desempenho" description="Auto adapta animações para celulares mais lentos, mantendo o mesmo layout.">
          <div
            className={cn(
              "flex items-center gap-1 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1",
              !state.settings.allAnimations && "opacity-60"
            )}
          >
            {([
              { value: 'auto', label: 'Auto' },
              { value: 'lite', label: 'Leve' },
              { value: 'full', label: 'Completo' },
            ] as const).map((option) => (
              <button
                key={option.value}
                disabled={!state.settings.allAnimations}
                onClick={() => {
                  triggerHaptic('light');
                  updateSettings({ animationProfile: option.value });
                }}
                className={cn(
                  'px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-colors disabled:cursor-not-allowed',
                  (state.settings.animationProfile || 'auto') === option.value
                    ? 'bg-gd text-white'
                    : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </SettingRow>
      </div>
    </div>
  );

  const NotificationsSection = () => (
    <div id="notifications-section" className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Notificações</SectionLabel>

      {notifPermission === 'denied' && (
        <button
          onClick={() => setActiveTab('notificacoes-ajuda')}
          className="w-full flex items-center gap-3 p-3.5 mb-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-xl text-left group hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-all"
        >
          <BellOff size={18} className="text-amber-500 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900 dark:text-amber-100">Notificações bloqueadas</p>
            <p className="text-[11px] text-amber-700 dark:text-amber-300/70">Toque aqui para ver como ativar</p>
          </div>
          <ChevronRight size={16} className="text-amber-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      )}

      <SettingRow label="Lembrete diário" description="Notificação para registrar tarefas do dia">
        <Toggle value={!!state.settings.notifications} onToggle={handleToggleGeneralNotif} />
      </SettingRow>
      <SettingRow label="Lembrete de Hidratação" description="Alertas periódicos para beber água">
        <Toggle value={!!state.settings.hydrationReminders} onToggle={handleToggleHydrationNotif} />
      </SettingRow>
      <SettingRow label="Vibração" description="Feedback tátil nas notificações">
        <Toggle value={!!state.settings.notificationVibration} onToggle={() => updateSettings({ notificationVibration: !state.settings.notificationVibration })} />
      </SettingRow>
      <SettingRow label="Rastreio em segundo plano" description="Define se passos e rota devem pausar ou tentar continuar quando o app fica em segundo plano.">
        <div className="flex items-center gap-1 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1">
          <button
            onClick={() => {
              triggerHaptic('light');
              updateSettings({ stepTrackingBackgroundMode: 'pause' });
            }}
            className={cn(
              'px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors',
              (state.settings.stepTrackingBackgroundMode || 'pause') === 'pause'
                ? 'bg-gd text-white'
                : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
            )}
          >
            Pausar
          </button>
          <button
            onClick={() => {
              triggerHaptic('light');
              updateSettings({ stepTrackingBackgroundMode: 'continue' });
            }}
            className={cn(
              'px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors',
              state.settings.stepTrackingBackgroundMode === 'continue'
                ? 'bg-gd text-white'
                : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
            )}
          >
            Continuar
          </button>
        </div>
      </SettingRow>
    </div>
  );

  const BetaUpdatesSection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Atualizacoes Beta</SectionLabel>

      <div className="rounded-2xl border border-black/6 bg-black/5 p-4 dark:border-white/8 dark:bg-white/5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3A86FF]/20 bg-[#3A86FF]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#3A86FF]">
              <Smartphone size={12} />
              Canal {channel}
            </div>
            <h3 className="mt-3 text-base font-black text-dk dark:text-white">Atualizacao para beta-testers</h3>
            <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/60">
              O app abre a pagina oficial de atualizacao beta e, de la, voce baixa o APK mais recente no Google Drive.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void checkForUpdates()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-dk transition hover:border-[#3A86FF]/20 hover:bg-[#3A86FF]/5 dark:border-white/10 dark:bg-white/5 dark:text-white"
          >
            <RefreshCw size={14} />
            Verificar
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-black/6 bg-white/60 px-3 py-3 dark:border-white/8 dark:bg-black/20">
            <div className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/70 dark:text-white/35">Versao atual</div>
            <div className="mt-1 text-sm font-bold text-dk dark:text-white">{currentVersion}</div>
          </div>
          <div className="rounded-xl border border-black/6 bg-white/60 px-3 py-3 dark:border-white/8 dark:bg-black/20">
            <div className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/70 dark:text-white/35">Ultima checagem</div>
            <div className="mt-1 text-sm font-bold text-dk dark:text-white">{formatCheckedAt(checkedAt)}</div>
          </div>
        </div>

        {!isNativeAndroid && (
          <p className="mt-4 rounded-xl bg-amber-50 px-3 py-3 text-xs font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
            Esta area funciona apenas no app Android beta.
          </p>
        )}

        {status === 'disabled' && isNativeAndroid && (
          <p className="mt-4 rounded-xl bg-black/5 px-3 py-3 text-xs font-semibold text-gr dark:bg-white/5 dark:text-white/55">
            Configure `VITE_MOBILE_UPDATE_PAGE_URL` para abrir a pagina de atualizacao ou `VITE_MOBILE_UPDATE_DOWNLOAD_URL` para fallback direto de APK.
          </p>
        )}

        {isNativeAndroid && !manifest && hasDirectDownload && (
          <div className="mt-4 rounded-2xl border border-[#3A86FF]/12 bg-[#3A86FF]/5 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.16em] text-[#3A86FF]">Pagina de atualizacao ativa</div>
                <h4 className="mt-1 text-sm font-black text-dk dark:text-white">Canal beta com Google Drive</h4>
                <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/60">
                  Sem manifesto remoto, o app nao compara versoes automaticamente, mas abre uma pagina web com a versao atual e botao de download.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void openUpdate()}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white shadow-[0_12px_28px_rgba(58,134,255,0.2)] transition hover:opacity-95"
              >
                Abrir atualizacao
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {updateError && (
          <p className="mt-4 rounded-xl bg-red-50 px-3 py-3 text-xs font-semibold text-red-600 dark:bg-red-900/20 dark:text-red-300">
            {updateError}
          </p>
        )}

        {manifest && (
          <div className="mt-4 rounded-2xl border border-[#3A86FF]/12 bg-[#3A86FF]/5 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-[0.16em] text-[#3A86FF]">
                  {isUpdateAvailable ? 'Nova build encontrada' : 'Beta atual em dia'}
                </div>
                <h4 className="mt-1 text-sm font-black text-dk dark:text-white">
                  {manifest.title || `Build ${manifest.version}`}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/60">
                  {manifest.summary || manifest.notes?.[0] || 'Sem observacoes adicionais nesta build.'}
                </p>
              </div>
              {isUpdateAvailable && (
                <button
                  type="button"
                  onClick={() => void openUpdate()}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white shadow-[0_12px_28px_rgba(58,134,255,0.2)] transition hover:opacity-95"
                >
                  Atualizar
                  <Download size={14} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const SecuritySection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Segurança — Alterar Senha</SectionLabel>
      <form onSubmit={handleChangePassword} className="space-y-3">
        <input
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          className="w-full p-3 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40"
          placeholder="Nova senha (mínimo 6 caracteres)"
        />
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          className="w-full p-3 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40"
          placeholder="Confirmar nova senha"
        />
        {passwordMessage.text && (
          <p className={cn("text-xs font-bold text-center p-2.5 rounded-xl", passwordMessage.type === 'success' ? "bg-gp text-gd" : "bg-red-50 dark:bg-red-900/20 text-red-500")}>
            {passwordMessage.text}
          </p>
        )}
        <button
          type="submit"
          disabled={isChangingPassword}
          onClick={() => triggerHaptic('medium')}
          className="w-full bg-gd disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 hover:opacity-90"
        >
          <Save size={16} /> {isChangingPassword ? 'Alterando...' : 'Atualizar Senha'}
        </button>
      </form>
    </div>
  );

  const SupportSection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Suporte</SectionLabel>
      <button
        onClick={() => setActiveTab('ajuda')}
        className="w-full flex items-center justify-between p-3.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all group"
      >
        <span className="text-[13.5px] font-semibold text-dk dark:text-white">Ajuda e Privacidade</span>
        <ChevronRight size={16} className="text-gr group-hover:text-gd group-hover:translate-x-0.5 transition-all" />
      </button>
      <div className="border-t border-black/5 dark:border-white/5 pt-4 mt-1">
        <SupportSections initialSection="bugs" hideOtherSections={true} />
      </div>
    </div>
  );

  const AccountSection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionLabel>Conta</SectionLabel>
      <div className="space-y-2">
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <LogOut size={16} className="shrink-0" />
          <span className="text-[13.5px] font-semibold">Sair da conta</span>
        </button>
        <button
          onClick={() => setShowClearHistoryConfirm(true)}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <Trash2 size={16} className="shrink-0" />
          <span className="text-[13.5px] font-semibold">Apagar histórico de dados</span>
        </button>
        <button
          onClick={() => setShowDeactivateConfirm(true)}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <ShieldOff size={16} className="shrink-0" />
          <span className="text-[13.5px] font-semibold">Desativar conta temporariamente</span>
        </button>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all text-left"
        >
          <Trash2 size={16} className="shrink-0" />
          <span className="text-[13.5px] font-bold">Excluir conta permanentemente</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {ReactDOM.createPortal(overlays, document.body)}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="pb-20"
      >
        {/* ── Mobile layout: single column ─────────────────────────────── */}
        <div className="md:hidden space-y-6">
          <BetaUpdatesSection />
          <AppearanceSection />
          <NotificationsSection />
          <SecuritySection />
          <SupportSection />
          <AccountSection />
        </div>

        {/* ── Desktop / Tablet layout: two columns ─────────────────────── */}
        <div className="hidden md:grid md:grid-cols-2 md:gap-6 md:items-start">
          {/* Left column */}
          <div className="space-y-6">
            <BetaUpdatesSection />
            <AppearanceSection />
            <NotificationsSection />
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <SecuritySection />
            <SupportSection />
            <AccountSection />
          </div>
        </div>
      </motion.div>
    </>
  );
}
