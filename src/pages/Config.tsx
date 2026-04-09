import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppContext } from '../context/AppContext';
import { useBetaUpdate } from '../context/BetaUpdateContext';
import { cn, glassCardClass } from '../lib/utils';
import { Moon, Sun, Monitor, Trash2, Save, AlertTriangle, ShieldOff, LogOut, ChevronRight, Palette, BellOff, Download, RefreshCw, Smartphone, Bell, Lock, Shield, Zap, HelpCircle, Eye, EyeOff } from 'lucide-react';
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
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      className={cn('w-11 h-6 rounded-full transition-colors relative shrink-0', value ? 'bg-gd' : 'bg-dk/10 dark:bg-white/10')}
    >
      <div className={cn('w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm', value ? 'translate-x-6' : 'translate-x-1')} />
    </button>
  );

  const SectionHeader = ({
    icon: Icon,
    label,
    iconColor = 'text-gd',
    iconBg = 'bg-gd/10',
  }: {
    icon: React.ElementType;
    label: string;
    iconColor?: string;
    iconBg?: string;
  }) => (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0', iconBg)}>
        <Icon size={14} className={iconColor} />
      </div>
      <p className="text-[10px] font-extrabold text-gr/50 dark:text-white/25 uppercase tracking-[0.15em]">{label}</p>
    </div>
  );

  const SettingRow = ({
    label,
    description,
    icon: Icon,
    children,
  }: {
    label: string;
    description?: string;
    icon?: React.ElementType;
    children: React.ReactNode;
  }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-black/5 dark:border-white/5 last:border-0 gap-3">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {Icon && (
          <div className="w-8 h-8 rounded-xl bg-cr dark:bg-white/[0.03] flex items-center justify-center shrink-0">
            <Icon size={14} className="text-gr/70 dark:text-white/30" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] font-semibold text-dk dark:text-white leading-tight">{label}</p>
          {description && <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5 leading-snug">{description}</p>}
        </div>
      </div>
      {children}
    </div>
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
      <SectionHeader icon={Palette} label="Aparência" />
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
              {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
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
        className="w-full flex items-center justify-between p-3.5 bg-gp/50 hover:bg-gp rounded-xl border border-gd/10 hover:border-gd/30 transition-all group mb-5"
      >
        <div className="flex items-center gap-3">
          <Palette size={16} className="text-gd" />
          <span className="text-sm font-bold text-gd">Editar Temas e Badges</span>
        </div>
        <ChevronRight size={16} className="text-gd/40 group-hover:translate-x-0.5 transition-transform" />
      </button>

      <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
        <SectionHeader icon={Zap} label="Animações" iconColor="text-amber-500" iconBg="bg-amber-500/10" />
        <SettingRow label="Animações Globais" description="Ativa efeitos visuais e transições em todo o app" icon={Zap}>
          <Toggle value={!!state.settings.allAnimations} onToggle={() => updateSettings({ allAnimations: !state.settings.allAnimations })} />
        </SettingRow>
        <SettingRow label="Perfil de desempenho" description="Auto adapta animações para celulares mais lentos, mantendo o mesmo layout." icon={Smartphone}>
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
      <SectionHeader icon={Bell} label="Notificações" iconColor="text-blue-500" iconBg="bg-blue-500/10" />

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

      <SettingRow label="Lembrete diário" description="Notificação para registrar tarefas do dia" icon={Bell}>
        <Toggle value={!!state.settings.notifications} onToggle={handleToggleGeneralNotif} />
      </SettingRow>
      <SettingRow label="Lembrete de Hidratação" description="Alertas periódicos para beber água" icon={Bell}>
        <Toggle value={!!state.settings.hydrationReminders} onToggle={handleToggleHydrationNotif} />
      </SettingRow>
      {isNativeAndroid && (
        <SettingRow label="Vibração" description="Feedback tátil nas notificações">
          <Toggle value={!!state.settings.notificationVibration} onToggle={() => updateSettings({ notificationVibration: !state.settings.notificationVibration })} />
        </SettingRow>
      )}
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

  const BetaUpdatesSection = () => {
    const statusDot = status === 'available'
      ? 'bg-emerald-400 animate-pulse'
      : status === 'checking'
      ? 'bg-amber-400 animate-pulse'
      : status === 'error'
      ? 'bg-rose-400'
      : 'bg-white/20';

    const statusLabel = status === 'available'
      ? 'Nova versão disponível'
      : status === 'checking'
      ? 'Verificando...'
      : status === 'current'
      ? 'App atualizado'
      : status === 'error'
      ? 'Falha ao verificar'
      : 'Canal beta';

    return (
      <div className={cn(glassCardClass, 'overflow-hidden p-0')}>
        {/* Header gradient */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0d1117] via-[#0f1623] to-[#0d1829] px-5 py-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#3A86FF]/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#3A86FF]/12 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#3A86FF] ring-1 ring-[#3A86FF]/20">
                  <Smartphone size={11} />
                  Canal {channel}
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 ring-1 ring-white/10">
                  <span className={`size-1.5 rounded-full ${statusDot}`} />
                  <span className="text-[10px] font-semibold text-white/60">{statusLabel}</span>
                </div>
              </div>
              <h3 className="text-base font-black text-white">Atualizações Beta</h3>
              <p className="text-xs leading-relaxed text-white/50">
                Receba as versões mais recentes do app diretamente pelo Firebase Hosting. Atualizações automáticas para beta-testers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void checkForUpdates()}
              disabled={status === 'checking'}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/8 px-3 py-2 text-[11px] font-bold text-white/70 ring-1 ring-white/10 transition hover:bg-white/12 disabled:opacity-50"
            >
              <RefreshCw size={13} className={status === 'checking' ? 'animate-spin' : ''} />
              Verificar
            </button>
          </div>

          {/* Version row */}
          <div className="relative mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8">
              <div className="text-[10px] font-black uppercase tracking-widest text-white/35">Versão instalada</div>
              <div className="mt-0.5 text-sm font-black text-white">{currentVersion}</div>
            </div>
            <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8">
              <div className="text-[10px] font-black uppercase tracking-widest text-white/35">Última verificação</div>
              <div className="mt-0.5 text-sm font-black text-white">{formatCheckedAt(checkedAt)}</div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-3 p-5">
          {/* Not on Android */}
          {!isNativeAndroid && (
            <div className="flex items-start gap-3 rounded-2xl bg-amber-400/8 p-4 ring-1 ring-amber-400/15">
              <span className="mt-0.5 text-base">⚠️</span>
              <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                Esta área funciona apenas no app Android instalado.
              </p>
            </div>
          )}

          {/* Error */}
          {updateError && (
            <div className="flex items-start gap-3 rounded-2xl bg-rose-500/8 p-4 ring-1 ring-rose-500/15">
              <Download size={14} className="mt-0.5 shrink-0 text-rose-400" />
              <p className="text-xs leading-relaxed text-rose-400">{updateError}</p>
            </div>
          )}

          {/* Manifest info */}
          {manifest && (
            <div className="rounded-2xl bg-black/5 p-4 dark:bg-white/5">
              <div className={cn(
                'mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest',
                isUpdateAvailable
                  ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                  : 'bg-white/6 text-white/40 ring-1 ring-white/10',
              )}>
                {isUpdateAvailable ? '✦ Nova build disponível' : '✓ Em dia'}
              </div>
              <div className="text-sm font-black text-dk dark:text-white">
                {manifest.title || `Build ${manifest.version}`}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/55">
                {manifest.summary || manifest.notes?.[0] || 'Sem observações nesta build.'}
              </p>
            </div>
          )}

          {/* Direct download (no manifest) */}
          {isNativeAndroid && !manifest && hasDirectDownload && (
            <div className="rounded-2xl bg-[#3A86FF]/5 p-4 ring-1 ring-[#3A86FF]/12">
              <p className="text-xs leading-relaxed text-gr dark:text-white/55">
                Sem manifesto configurado. O link abaixo abre sempre a versão mais recente disponível.
              </p>
            </div>
          )}

          {/* CTA button */}
          {isNativeAndroid && (hasDirectDownload || isUpdateAvailable || (manifest && !isUpdateAvailable)) && (
            <button
              type="button"
              onClick={() => void openUpdate()}
              className={cn(
                'flex w-full items-center justify-center gap-2.5 rounded-[18px] py-4 text-sm font-black uppercase tracking-widest text-white shadow-[0_12px_32px_rgba(58,134,255,0.22)] transition active:scale-[0.98]',
                isUpdateAvailable
                  ? 'bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] hover:opacity-95'
                  : 'bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:opacity-95',
              )}
            >
              <Download size={16} />
              {isUpdateAvailable ? 'Baixar atualização' : 'Baixar APK'}
            </button>
          )}
        </div>
      </div>
    );
  };

  const SecuritySection = () => (
    <div className={cn(glassCardClass, "p-5")}>
      <SectionHeader icon={Lock} label="Segurança — Alterar Senha" iconColor="text-emerald-500" iconBg="bg-emerald-500/10" />
      <form onSubmit={handleChangePassword} className="space-y-3">
        <div className="relative">
          <input
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            className="w-full p-3 pr-10 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40"
            placeholder="Nova senha (mínimo 6 caracteres)"
          />
          <button
            type="button"
            onClick={() => setShowNewPassword(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gr/50 hover:text-gr transition-colors"
          >
            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <div className="relative">
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            className="w-full p-3 pr-10 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40"
            placeholder="Confirmar nova senha"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gr/50 hover:text-gr transition-colors"
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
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
      <SectionHeader icon={HelpCircle} label="Suporte" iconColor="text-violet-500" iconBg="bg-violet-500/10" />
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
      <SectionHeader icon={Shield} label="Conta" iconColor="text-gr dark:text-white/40" iconBg="bg-black/5 dark:bg-white/5" />
      <div className="space-y-1">
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-cr dark:bg-white/[0.03] flex items-center justify-center shrink-0">
            <LogOut size={15} />
          </div>
          <span className="text-[13.5px] font-semibold">Sair da conta</span>
        </button>
        <button
          onClick={() => setShowClearHistoryConfirm(true)}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-cr dark:bg-white/[0.03] flex items-center justify-center shrink-0">
            <Trash2 size={15} />
          </div>
          <span className="text-[13.5px] font-semibold">Apagar histórico de dados</span>
        </button>
        <button
          onClick={() => setShowDeactivateConfirm(true)}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl text-gr dark:text-white/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-cr dark:bg-white/[0.03] flex items-center justify-center shrink-0">
            <ShieldOff size={15} />
          </div>
          <span className="text-[13.5px] font-semibold">Desativar conta temporariamente</span>
        </button>
        <div className="pt-2 mt-1 border-t border-red-500/10">
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center shrink-0">
              <Trash2 size={15} className="text-red-500" />
            </div>
            <span className="text-[13.5px] font-bold">Excluir conta permanentemente</span>
          </button>
        </div>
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
