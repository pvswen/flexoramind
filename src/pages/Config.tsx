import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppContext, type AppSettings, type CustomizationState } from '../context/AppContext';
import { DESKTOP_GROUPS } from '../components/Sidebar';
import { THEMES } from '../constants';
import { useBetaUpdate } from '../context/BetaUpdateContext';
import { cn, glassCardClass } from '../lib/utils';
import {
  Moon, Sun, Monitor, Trash2, Save, AlertTriangle, ShieldOff, LogOut,
  ChevronRight, Palette, BellOff, Download, RefreshCw, Smartphone, Bell,
  Lock, Shield, Zap, HelpCircle, Eye, EyeOff, User, Rocket, CheckCircle2,
  XCircle, Vibrate, Activity, WifiOff, Package,
} from 'lucide-react';
import { auth, updatePassword } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { SupportSections } from '../components/SupportSections';
import { triggerHaptic } from '../utils/haptic';
import { openSystemNotificationSettings } from '../utils/notificationSettings';
import { PageHero, PageMetaPill, PagePanel, PageSectionLabel } from '../components/PageScaffold';

// ✓ Config mobile — redesign completo (v0.43.0)

export function Config({ subTab, setActiveTab }: { subTab?: string | null; setActiveTab: (tab: string) => void }) {
  const {
    state, updateSettings, updateCustomization, persistPublicState, logout,
    clearHistory, setError, deleteAccount, deactivateAccount,
  } = useAppContext();
  const {
    status, manifest, currentVersion, channel, error: updateError,
    checkedAt, isNativeAndroid, isUpdateAvailable, checkForUpdates, openUpdate, dismissUpdate,
  } = useBetaUpdate();

  // ── Local UI state ─────────────────────────────────────────────────────────
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [quickAccessOpen, setQuickAccessOpen] = useState(false);
  const [bottomNavOpen, setBottomNavOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswordSheet, setShowPasswordSheet] = useState(false);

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

  const applySettingsPatch = React.useCallback((patch: Partial<AppSettings>) => {
    updateSettings(patch);
    void persistPublicState({ settings: patch });
  }, [persistPublicState, updateSettings]);

  const applyCustomizationPatch = React.useCallback((patch: Partial<CustomizationState>) => {
    updateCustomization(patch);
    void persistPublicState({ customization: patch });
  }, [persistPublicState, updateCustomization]);

  // ── Notification helpers ───────────────────────────────────────────────────
  const openNotificationSettingsAndRefresh = React.useCallback(async () => {
    await openSystemNotificationSettings();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  const requestAndToggleNotif = async (key: 'notifications' | 'hydrationReminders') => {
    const newState = !state.settings[key];
    if (newState && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        setNotifPermission(permission);
        if (permission !== 'granted') return;
      } else if (Notification.permission === 'denied') {
        await openNotificationSettingsAndRefresh();
        return;
      }
    }
    applySettingsPatch({ [key]: newState } as Partial<AppSettings>);
  };

  // ── Password change ────────────────────────────────────────────────────────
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

  // ── Destructive actions ────────────────────────────────────────────────────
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

  // ── Utility ────────────────────────────────────────────────────────────────
  const formatCheckedAt = (value: number | null) => {
    if (!value) return 'Ainda não verificado';
    return new Date(value).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });
  };

  const userInitials = (() => {
    const name = state.name || state.email || '?';
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  })();
  const activeThemeId = state.customization?.themeId || 'default';
  const currentAnimationProfile =
    state.settings.animationProfile === 'lite' || state.settings.animationProfile === 'off'
      ? state.settings.animationProfile
      : 'full';
  const activeThemeName = (THEMES as Record<string, { name?: string }>)[activeThemeId]?.name || 'Padrão';
  const syncThemePreference = React.useCallback((theme: AppSettings['theme']) => {
    const themeModes = {
      ...(state.customization?.themeModes || {}),
    };

    // Keep default theme bound to the global app setting.
    delete themeModes.default;

    if (activeThemeId !== 'default') {
      if (theme === 'system') {
        delete themeModes[activeThemeId];
      } else {
        themeModes[activeThemeId] = theme;
      }
    }

    updateSettings({ theme });
    updateCustomization({ themeModes });
    void persistPublicState({
      settings: { theme },
      customization: { themeModes },
    });
  }, [
    activeThemeId,
    persistPublicState,
    state.customization?.themeModes,
    updateCustomization,
    updateSettings,
  ]);

  // ── Micro-components ───────────────────────────────────────────────────────
  const Toggle = ({ value, onToggle, disabled }: { value: boolean; onToggle: () => void; disabled?: boolean }) => (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={value ? 'Desativar' : 'Ativar'}
      disabled={disabled}
      onClick={() => { triggerHaptic('light'); onToggle(); }}
      className={cn(
        'w-12 h-6 rounded-full relative shrink-0 transition-all duration-200 ease-out active:scale-95',
        value ? 'bg-gd shadow-[0_4px_12px_rgba(58,134,255,0.35)]' : 'bg-gray-300 dark:bg-gray-600',
        disabled && 'opacity-40 cursor-not-allowed',
      )}
    >
      <div className={cn(
        'w-4 h-4 bg-white rounded-full absolute top-1 transition-transform duration-200 ease-out shadow',
        value ? 'translate-x-7' : 'translate-x-1',
      )} />
    </button>
  );

  const SectionLabel = ({ label, color = 'text-gr/50 dark:text-white/25' }: { label: string; color?: string }) => (
    <PageSectionLabel label={label} colorClassName={color} className="mb-3" />
  );

  const Row = ({
    icon: Icon,
    iconBg = 'bg-black/5 dark:bg-white/5',
    iconColor = 'text-gr dark:text-white/40',
    label,
    description,
    children,
    onPress,
    danger = false,
  }: {
    icon: React.ElementType;
    iconBg?: string;
    iconColor?: string;
    label: string;
    description?: string;
    children?: React.ReactNode;
    onPress?: () => void;
    danger?: boolean;
  }) => {
    const content = (
      <div className="flex items-center gap-3 min-h-[52px]">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
          <Icon size={16} className={iconColor} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn('text-[13.5px] font-semibold leading-tight', danger ? 'text-red-500' : 'text-dk dark:text-white')}>
            {label}
          </p>
          {description && (
            <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5 leading-snug">{description}</p>
          )}
        </div>
        {children}
      </div>
    );

    if (onPress) {
      return (
        <button
          type="button"
          onClick={() => { triggerHaptic('light'); onPress(); }}
          className={cn(
            'w-full text-left px-4 py-1.5 border-b border-black/5 dark:border-white/5 last:border-0',
            'transition-colors active:bg-black/5 dark:active:bg-white/5',
            danger && 'hover:bg-red-50 dark:hover:bg-red-500/5',
          )}
        >
          {content}
        </button>
      );
    }
    return (
      <div className="px-4 py-1.5 border-b border-black/5 dark:border-white/5 last:border-0">
        {content}
      </div>
    );
  };

  const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <PagePanel className={cn('overflow-hidden', className)}>{children}</PagePanel>
  );

  // ── Confirmation overlays (portaled) ───────────────────────────────────────
  const Overlay = ({
    id,
    icon: Icon,
    iconBg,
    iconColor,
    title,
    body,
    confirmLabel,
    confirmClass,
    onConfirm,
    onCancel,
    loading,
  }: {
    id: string;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    title: string;
    body: string;
    confirmLabel: string;
    confirmClass: string;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
  }) => (
    <motion.div
      key={id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(14px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 12 }}
        className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-black/8 dark:border-white/8"
      >
        <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto', iconBg)}>
          <Icon size={28} className={iconColor} />
        </div>
        <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">{title}</h2>
        <p className="text-sm text-gr dark:text-white/60 text-center mb-8 leading-relaxed">{body}</p>
        <div className="flex flex-col gap-3">
          <button onClick={onConfirm} disabled={loading} className={cn('w-full font-bold py-3.5 rounded-2xl transition-all disabled:opacity-50', confirmClass)}>
            {loading ? 'Aguarde...' : confirmLabel}
          </button>
          <button onClick={onCancel} disabled={loading} className="w-full bg-black/5 dark:bg-white/5 text-dk dark:text-white font-bold py-3.5 rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all">
            Cancelar
          </button>
        </div>
      </motion.div>
    </motion.div>
  );

  const overlays = (
    <AnimatePresence>
      {showClearHistoryConfirm && (
        <Overlay
          id="clear-history"
          icon={Trash2}
          iconBg="bg-gp"
          iconColor="text-gd"
          title="Apagar histórico?"
          body="Todos os seus dados de treinos, refeições e métricas serão removidos permanentemente."
          confirmLabel="Sim, apagar tudo"
          confirmClass="bg-gd text-white hover:opacity-90"
          onConfirm={handleClearHistory}
          onCancel={() => setShowClearHistoryConfirm(false)}
        />
      )}
      {showDeleteConfirm && (
        <Overlay
          id="delete-account"
          icon={AlertTriangle}
          iconBg="bg-red-100 dark:bg-red-900/30"
          iconColor="text-red-500"
          title="Excluir Conta?"
          body="Isso apagará permanentemente todo o seu progresso. Esta ação é irreversível."
          confirmLabel="Sim, excluir permanentemente"
          confirmClass="bg-red-600 hover:bg-red-700 text-white"
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteConfirm(false)}
          loading={isDeleting}
        />
      )}
      {showDeactivateConfirm && (
        <Overlay
          id="deactivate-account"
          icon={ShieldOff}
          iconBg="bg-gp"
          iconColor="text-gd"
          title="Desativar conta?"
          body="Sua conta ficará inativa por 30 dias. Você poderá reativá-la fazendo login novamente."
          confirmLabel="Sim, desativar agora"
          confirmClass="bg-gd text-white hover:opacity-90"
          onConfirm={handleDeactivateAccount}
          onCancel={() => setShowDeactivateConfirm(false)}
          loading={isDeactivating}
        />
      )}
      {showPasswordSheet && (
        <motion.div
          key="pw-sheet"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.62)',
            backdropFilter: 'blur(14px)',
            zIndex: 9998,
            display: 'flex',
            alignItems: 'flex-end',
          }}
          onClick={() => setShowPasswordSheet(false)}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '480px', margin: '0 auto' }}
            className="bg-white dark:bg-zinc-900 rounded-t-[2.5rem] p-6 pb-10 border-t border-black/8 dark:border-white/8"
          >
            <div className="w-10 h-1 bg-black/15 dark:bg-white/15 rounded-full mx-auto mb-6" />
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                <Lock size={16} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-[13.5px] font-bold text-dk dark:text-white">Alterar senha</p>
                <p className="text-[11px] text-gr dark:text-white/40">Mínimo de 6 caracteres</p>
              </div>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3">
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-3 pr-10 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40 dark:text-white"
                  placeholder="Nova senha"
                />
                <button type="button" onClick={() => setShowNewPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gr/50">
                  {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-3 pr-10 bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd rounded-xl outline-none text-sm font-medium transition-all placeholder:text-gr/40 dark:text-white"
                  placeholder="Confirmar nova senha"
                />
                <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gr/50">
                  {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {passwordMessage.text && (
                <p className={cn(
                  'text-xs font-bold text-center p-2.5 rounded-xl',
                  passwordMessage.type === 'success' ? 'bg-gp text-gd' : 'bg-red-50 dark:bg-red-900/20 text-red-500',
                )}>
                  {passwordMessage.text}
                </p>
              )}
              <button
                type="submit"
                disabled={isChangingPassword || !newPassword}
                onClick={() => triggerHaptic('medium')}
                className="w-full bg-gd disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Save size={15} />
                {isChangingPassword ? 'Alterando...' : 'Salvar nova senha'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ── Beta status helpers ────────────────────────────────────────────────────
  const betaStatusDot =
    status === 'available' ? 'bg-emerald-400 animate-pulse' :
    status === 'checking'  ? 'bg-amber-400 animate-pulse' :
    status === 'error'     ? 'bg-rose-400' :
    status === 'current'   ? 'bg-emerald-400' :
    'bg-white/25';

  const betaStatusLabel =
    status === 'available' ? 'Nova versão' :
    status === 'checking'  ? 'Verificando...' :
    status === 'current'   ? 'Atualizado' :
    status === 'error'     ? 'Falha' :
    'Canal beta';

  // ── Quick-nav helper ───────────────────────────────────────────────────────
  const QuickLink = ({ icon: Icon, label, tab }: { icon: React.ElementType; label: string; tab: string }) => (
    <button
      type="button"
      onClick={() => { triggerHaptic('light'); setActiveTab(tab); }}
      className="flex flex-col items-center gap-2 py-3 transition-all active:bg-white/12 flex-1 group"
    >
      <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center group-active:scale-95 transition-transform">
        <Icon size={15} className="text-white/80" />
      </div>
      <span className="text-[9.5px] font-bold text-white/55">{label}</span>
    </button>
  );

  // ── JSX ────────────────────────────────────────────────────────────────────
  return (
    <>
      {ReactDOM.createPortal(overlays, document.body)}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="pb-28 space-y-6"
      >
        {/* ── 1. Profile hero ──────────────────────────────────────────────── */}
        <PagePanel className="theme-frosted-surface relative overflow-hidden rounded-[32px] p-0">
          <div className="absolute inset-0 bg-gradient-to-br from-gd via-gm/70 to-gd/60" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.10),transparent_65%)]" />
          <div className="relative p-5 flex items-center gap-4">
            <div className="relative shrink-0">
              {state.photoURL ? (
                <img src={state.photoURL} alt="avatar" className="w-20 h-20 rounded-full object-cover ring-4 ring-white/25 bg-white" loading="lazy" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-4 ring-white/20">
                  <span className="text-2xl font-black text-white">{userInitials}</span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-lg font-black text-white line-clamp-2 leading-tight">{state.name || 'Usuário'}</p>
              <p className="text-xs text-white/55 line-clamp-1 mt-0.5">{state.email || '—'}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {isNativeAndroid && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest bg-white/15 text-white px-2 py-0.5 rounded-full border border-white/20">
                    <Smartphone size={9} /> Android
                  </span>
                )}

              </div>
            </div>
            <button
              type="button"
              onClick={() => { triggerHaptic('light'); setActiveTab('perfil'); }}
              aria-label="Ir para o perfil"
              className="shrink-0 w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 self-start"
            >
              <User size={16} className="text-white" />
            </button>
          </div>
          <div className="relative border-t border-white/10 flex divide-x divide-white/10">
            <QuickLink icon={User} label="Perfil" tab="perfil" />
            <QuickLink icon={Palette} label="Temas" tab="customizacao" />
            <QuickLink icon={HelpCircle} label="Ajuda" tab="ajuda" />
          </div>
        </PagePanel>

        {/* ── 2. Navegação (mobile only) ──────────────────────────────── */}
        {/* Navigation Settings */}
        <div className="min-[1180px]:hidden">
          <SectionLabel label="Navegação" />
          <Card>
            {/* Bottom Navbar */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-dk dark:text-white">Barra de Navegação</p>
                  {/* Current selections preview */}
                  {(state.settings.bottomNav || []).length > 0 ? (
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {(state.settings.bottomNav || []).map((btnId) => {
                        const item = DESKTOP_GROUPS.flatMap(g => g.items).find(i => i.id === btnId);
                        if (!item) return null;
                        const Icon = item.icon;
                        return (
                          <span key={btnId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gd/8 border border-gd/15 text-[10px] font-bold text-gd">
                            <Icon size={10} />
                            {item.label.split(' ')[0]}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-gr dark:text-white/40 mt-0.5">Nenhum botão personalizado</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => { triggerHaptic('light'); setBottomNavOpen(!bottomNavOpen); }}
                  className={cn(
                    'shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-bold transition-all',
                    bottomNavOpen
                      ? 'bg-black/8 dark:bg-white/10 text-dk dark:text-white'
                      : 'bg-gd/10 text-gd hover:bg-gd/15'
                  )}
                >
                  {bottomNavOpen ? 'Fechar' : 'Editar'}
                </button>
              </div>

              {bottomNavOpen && (
                <div className="mt-4 space-y-2 pt-4 border-t border-black/5 dark:border-white/5">
                  <p className="text-[10px] font-bold uppercase text-gr dark:text-white/40 tracking-wider">Selecione até 2 itens (Início e Mais são fixos):</p>
                  <div className="grid grid-cols-2 gap-2">
                    {DESKTOP_GROUPS.flatMap(group => group.items).filter((item) => item.id !== 'dashboard').map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          const current = state.settings.bottomNav || [];
                          let updated: string[] = [];
                          if (current.includes(item.id)) {
                            updated = current.filter(id => id !== item.id);
                          } else if (current.length < 2) {
                            updated = [...current, item.id];
                          } else {
                            return;
                          }
                          applySettingsPatch({ bottomNav: updated });
                        }}
                        className={cn(
                          "p-3 rounded-xl text-[12px] font-semibold transition-all border-2",
                          (state.settings.bottomNav || []).includes(item.id)
                            ? "bg-gd/10 border-gd text-gd"
                            : "bg-cr dark:bg-white/5 border-transparent text-gr dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10",
                          (state.settings.bottomNav || []).length >= 2 && !(state.settings.bottomNav || []).includes(item.id)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        )}
                        disabled={(state.settings.bottomNav || []).length >= 2 && !(state.settings.bottomNav || []).includes(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Access */}
            <div className="p-4 border-t border-black/5 dark:border-white/5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-dk dark:text-white">Acesso Rápido</p>
                  {(state.settings.quickAccess || []).length > 0 ? (
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {(state.settings.quickAccess || []).map((btnId) => {
                        const item = DESKTOP_GROUPS.flatMap(g => g.items).find(i => i.id === btnId);
                        if (!item) return null;
                        const Icon = item.icon;
                        return (
                          <span key={btnId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gd/8 border border-gd/15 text-[10px] font-bold text-gd">
                            <Icon size={10} />
                            {item.label.split(' ')[0]}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-gr dark:text-white/40 mt-0.5">Nenhum atalho selecionado</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => { triggerHaptic('light'); setQuickAccessOpen(!quickAccessOpen); }}
                  className={cn(
                    'shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-bold transition-all',
                    quickAccessOpen
                      ? 'bg-black/8 dark:bg-white/10 text-dk dark:text-white'
                      : 'bg-gd/10 text-gd hover:bg-gd/15'
                  )}
                >
                  {quickAccessOpen ? 'Fechar' : 'Editar'}
                </button>
              </div>
              {quickAccessOpen && (
                <div className="mt-4 space-y-2 pt-4 border-t border-black/5 dark:border-white/5">
                  <p className="text-[10px] font-bold uppercase text-gr dark:text-white/40 tracking-wider">Atalhos visíveis no menu lateral:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {DESKTOP_GROUPS.flatMap(g => g.items).filter(item => item.id !== 'dashboard').map((item) => {
                      const isSelected = (state.settings.quickAccess || []).includes(item.id);
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            const current = state.settings.quickAccess || [];
                            const updated = isSelected
                              ? current.filter(id => id !== item.id)
                              : [...current, item.id];
                            applySettingsPatch({ quickAccess: updated });
                          }}
                          className={cn(
                            'p-3 rounded-xl text-[12px] font-semibold transition-all border-2 flex items-center gap-2',
                            isSelected
                              ? 'bg-gd/10 border-gd text-gd'
                              : 'bg-cr dark:bg-white/5 border-transparent text-gr dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10',
                          )}
                        >
                          <ItemIcon size={14} />
                          {item.label.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* ── 3. Aparência ────────────────────────────────────────────────── */}
        <div>
          <SectionLabel label="Aparência" />
          <Card>
            <Row
              icon={state.settings.theme === 'dark' ? Moon : state.settings.theme === 'light' ? Sun : Monitor}
              iconBg="bg-indigo-500/10"
              iconColor="text-indigo-500"
              label="Tema"
              description="Visual padrão do app"
            >
              <div className="flex flex-col items-end gap-1.5">
                <p className="text-right text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/45">
                  Tema ativo: <span className="text-dk dark:text-white">{activeThemeName}</span>
                </p>
                <div className="flex items-center gap-0.5 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1">
                  {(['light', 'system', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => { triggerHaptic('light'); syncThemePreference(t); }}
                      className={cn(
                        'px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ease-out active:scale-[0.96] flex items-center gap-1',
                        state.settings.theme === t
                          ? 'bg-gd text-white shadow-md shadow-gd/25 -translate-y-px'
                          : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
                      )}
                    >
                      {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
                    </button>
                  ))}
                </div>
              </div>
            </Row>
            <Row
              icon={Palette}
              iconBg="bg-gd/10"
              iconColor="text-gd"
              label="Personalizar Temas"
              description="Cores, estilos e visuais do app"
            >
              <button
                type="button"
                onClick={() => { triggerHaptic('light'); setActiveTab('customizacao'); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold bg-gd/10 text-gd hover:bg-gd/15 transition-all"
              >
                Abrir <ChevronRight size={13} />
              </button>
            </Row>
            <Row
              icon={Zap}
              iconBg="bg-amber-500/10"
              iconColor="text-amber-500"
              label="Animações"
              description="Transições e efeitos visuais"
            >
              <Toggle value={!!state.settings.allAnimations} onToggle={() => applySettingsPatch({ allAnimations: !state.settings.allAnimations })} />
            </Row>
            {state.settings.allAnimations && (
              <Row
                icon={Activity}
                iconBg="bg-rose-500/10"
                iconColor="text-rose-500"
                label="Performance"
              >
                <div className="flex items-center gap-0.5 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1">
                  {(['full', 'lite', 'off'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { triggerHaptic('light'); applySettingsPatch({ animationProfile: v }); }}
                      className={cn(
                        'px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ease-out active:scale-[0.96]',
                        currentAnimationProfile === v
                          ? 'bg-gd text-white shadow-md shadow-gd/25 -translate-y-px'
                          : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
                      )}
                    >
                      {v === 'full' ? 'Completo' : v === 'lite' ? 'Leve' : 'Off'}
                    </button>
                  ))}
                </div>
              </Row>
            )}
          </Card>
        </div>



        {/* ── 4. Notificações ─────────────────────────────────────────────── */}
        <div id="notifications-section">
          <SectionLabel label="Notificações" />
          <Card>
            {notifPermission === 'denied' && (
              <button
                type="button"
                onClick={() => { void openNotificationSettingsAndRefresh(); }}
                className={cn(
                  'mx-3 mt-3 mb-2 flex w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl',
                  'border border-amber-300/45 dark:border-amber-700/35',
                  'bg-linear-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30',
                  'px-3.5 py-3 text-left shadow-[0_6px_18px_rgba(245,158,11,0.16)]',
                  'transition-all active:scale-[0.995] active:brightness-[0.98]',
                )}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 dark:bg-amber-400/10">
                  <BellOff size={16} className="text-amber-600 dark:text-amber-300" />
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-extrabold leading-tight text-amber-950 dark:text-amber-100">
                    Notificacoes bloqueadas
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-amber-800/85 dark:text-amber-200/75">
                    Toque para abrir as permissoes do sistema
                  </p>
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 dark:bg-amber-300/10">
                  <ChevronRight size={14} className="text-amber-700 dark:text-amber-300" />
                </div>
              </button>
            )}
            <Row
              icon={Bell}
              iconBg="bg-blue-500/10"
              iconColor="text-blue-500"
              label="Lembrete diário"
              description="Notificação para registrar tarefas do dia"
            >
              <Toggle value={!!state.settings.notifications} onToggle={() => requestAndToggleNotif('notifications')} />
            </Row>
            <Row
              icon={Bell}
              iconBg="bg-cyan-500/10"
              iconColor="text-cyan-500"
              label="Lembrete de Hidratação"
              description="Alertas periódicos para beber água"
            >
              <Toggle value={!!state.settings.hydrationReminders} onToggle={() => requestAndToggleNotif('hydrationReminders')} />
            </Row>
            <Row
              icon={Vibrate}
              iconBg="bg-indigo-500/10"
              iconColor="text-indigo-500"
              label="Haptics"
              description="Feedback tátil global do app"
            >
              <Toggle
                value={state.settings.hapticsEnabled ?? false}
                onToggle={() => {
                  const nextEnabled = !(state.settings.hapticsEnabled ?? false);
                  const currentLevel = state.settings.notificationVibration === 'strong' ? 'strong' : 'light';
                  applySettingsPatch({
                    hapticsEnabled: nextEnabled,
                    ...(nextEnabled ? { notificationVibration: currentLevel } : {}),
                  });
                }}
              />
            </Row>

            {isNativeAndroid && (state.settings.hapticsEnabled ?? false) && (
              <Row
                icon={Vibrate}
                iconBg="bg-indigo-500/10"
                iconColor="text-indigo-500"
                label="Intensidade tátil"
                description="Escolha entre resposta leve ou forte"
              >
                <div className="flex items-center gap-0.5 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1">
                  {(['light', 'strong'] as const).map((v) => {
                    const current = state.settings.notificationVibration === 'strong' ? 'strong' : 'light';
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          triggerHaptic(v === 'strong' ? 'heavy' : 'light');
                          applySettingsPatch({ notificationVibration: v });
                        }}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ease-out active:scale-[0.96]',
                          current === v
                            ? 'bg-gd text-white shadow-md shadow-gd/25 -translate-y-px'
                            : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
                        )}
                        aria-label={`Set vibration intensity to ${v}`}
                      >
                        {v === 'light' ? 'Leve' : 'Forte'}
                      </button>
                    );
                  })}
                </div>
              </Row>
            )}

            {/* Mobile exclusive: background tracking */}
            <Row
              icon={Activity}
              iconBg="bg-rose-500/10"
              iconColor="text-rose-500"
              label="Rastreio em segundo plano"
            >
              <div className="flex items-center gap-0.5 bg-cr dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-1">
                {(['pause', 'continue'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => { triggerHaptic('light'); applySettingsPatch({ stepTrackingBackgroundMode: v }); }}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ease-out active:scale-[0.96]',
                      (state.settings.stepTrackingBackgroundMode || 'pause') === v
                        ? 'bg-gd text-white shadow-md shadow-gd/25 -translate-y-px'
                        : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
                    )}
                  >
                    {v === 'pause' ? 'Pausar' : 'Continuar'}
                  </button>
                ))}
              </div>
            </Row>
          </Card>
        </div>

        {/* ── 4. Segurança ────────────────────────────────────────────────── */}
        <div>
          <SectionLabel label="Segurança" />
          <Card>
            <Row
              icon={Lock}
              iconBg="bg-emerald-500/10"
              iconColor="text-emerald-500"
              label="Alterar senha"
              description="Toque para definir uma nova senha"
              onPress={() => setShowPasswordSheet(true)}
            >
              <ChevronRight size={15} className="text-gr/40 dark:text-white/20" />
            </Row>
          </Card>
        </div>

        {/* ── 5. Beta Tester — mobile exclusive ───────────────────────────── */}
        {isNativeAndroid && (
          <div>
            <SectionLabel label="Beta Tester" color="text-[#3A86FF]/70" />
            <Card className="overflow-hidden">
              {/* Gradient header — uses theme colors */}
              <div className="relative overflow-hidden rounded-t-[inherit] px-5 pt-5 pb-4">
                <div className="absolute inset-0 bg-linear-to-br from-gd via-gm/70 to-gd/60" />
                <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10 blur-3xl" />
                <div className="pointer-events-none absolute -left-4 bottom-0 h-24 w-24 rounded-full bg-white/8 blur-2xl" />

                {/* Header row */}
                <div className="relative flex items-start justify-between gap-3 mb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white ring-1 ring-white/25">
                        <Smartphone size={10} />
                        Canal {channel}
                      </div>
                      <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 ring-1 ring-white/10">
                        <span className={cn('size-1.5 rounded-full', betaStatusDot)} />
                        <span className="text-[10px] font-semibold text-white/60">{betaStatusLabel}</span>
                      </div>
                    </div>
                    <h3 className="text-[15px] font-black text-white">Atualizações Beta</h3>
                    <p className="text-[11px] leading-relaxed text-white/45">
                      Receba atualizações diretamente no seu dispositivo Android.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { triggerHaptic('light'); void checkForUpdates(); }}
                    disabled={status === 'checking'}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/8 px-3 py-2 text-[11px] font-bold text-white/70 ring-1 ring-white/10 transition hover:bg-white/12 disabled:opacity-50 active:scale-95"
                  >
                    <RefreshCw size={12} className={status === 'checking' ? 'animate-spin' : ''} />
                    Verificar
                  </button>
                </div>

                {/* Version row */}
                <div className="relative grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8">
                    <div className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-0.5">
                      Versão instalada
                    </div>
                    <div className="text-sm font-black text-white">{currentVersion}</div>
                  </div>
                  <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8">
                    <div className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-0.5">
                      Última verificação
                    </div>
                    <div className="text-sm font-black text-white">{formatCheckedAt(checkedAt)}</div>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3">
                {/* Error */}
                {updateError && (
                  <div className="flex items-start gap-3 rounded-2xl bg-rose-500/8 p-3.5 ring-1 ring-rose-500/15">
                    <XCircle size={15} className="mt-0.5 shrink-0 text-rose-400" />
                    <p className="text-xs leading-relaxed text-rose-400">{updateError}</p>
                  </div>
                )}

                {/* Current / available manifest card */}
                {manifest ? (
                  <div className="rounded-2xl bg-black/5 dark:bg-white/4 p-4 ring-1 ring-black/5 dark:ring-white/8">
                    <div className={cn(
                      'mb-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest',
                      isUpdateAvailable
                        ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                        : 'bg-white/6 text-white/40 ring-1 ring-white/10',
                    )}>
                      {isUpdateAvailable ? (
                        <><Download size={9} /> Nova build disponível</>
                      ) : (
                        <><CheckCircle2 size={9} /> App em dia</>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-black text-dk dark:text-white leading-tight">
                          {manifest.title || `Build ${manifest.version}`}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/55">
                          {manifest.summary || manifest.notes?.[0] || 'Sem observações nesta build.'}
                        </p>
                      </div>
                      <div className="shrink-0 bg-white/5 rounded-xl px-2.5 py-1.5 ring-1 ring-white/10">
                        <p className="text-[9px] font-black uppercase tracking-widest text-white/35">Build</p>
                        <p className="text-[11px] font-black text-white/70">{manifest.version}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-gd/5 p-4 ring-1 ring-gd/12">
                    <div className="flex items-center gap-2.5">
                      <WifiOff size={14} className="text-gd/60 shrink-0" />
                      <p className="text-xs leading-relaxed text-gr dark:text-white/55">
                        Nenhuma atualização encontrada. Verifique sua conexão e tente novamente.
                      </p>
                    </div>
                  </div>
                )}

                {/* CTA: download */}
                {(isUpdateAvailable || (manifest && !isUpdateAvailable)) && (
                  <button
                    type="button"
                    onClick={() => { triggerHaptic('medium'); void openUpdate(); }}
                    className={cn(
                      'flex w-full items-center justify-center gap-2.5 rounded-[18px] py-4 text-sm font-black uppercase tracking-widest text-white shadow-[0_10px_28px_rgba(58,134,255,0.20)] transition active:scale-[0.97]',
                      isUpdateAvailable
                        ? 'bg-linear-to-r from-gm to-gd'
                        : 'bg-gd',
                    )}
                  >
                    <Package size={16} />
                    {isUpdateAvailable ? 'Baixar atualização' : 'Baixar APK atual'}
                  </button>
                )}

                {/* Dismiss button — only when update is available and not forced */}
                {isUpdateAvailable && manifest && !manifest.force && (
                  <button
                    type="button"
                    onClick={() => { triggerHaptic('light'); dismissUpdate(); }}
                    className="w-full text-center text-[11px] font-bold text-gr dark:text-white/35 py-2 hover:text-dk dark:hover:text-white transition-colors"
                  >
                    Lembrar mais tarde
                  </button>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* ── 6. Suporte ──────────────────────────────────────────────────── */}
        <div>
          <SectionLabel label="Suporte" />
          <Card>
            <Row
              icon={HelpCircle}
              iconBg="bg-violet-500/10"
              iconColor="text-violet-500"
              label="Ajuda e Privacidade"
              description="Perguntas frequentes e política de dados"
              onPress={() => setActiveTab('ajuda')}
            >
              <ChevronRight size={15} className="text-gr/40 dark:text-white/20" />
            </Row>
            <div className="px-4 pb-4 pt-3 border-t border-black/5 dark:border-white/5">
              <SupportSections initialSection="bugs" hideOtherSections={true} />
            </div>
          </Card>
        </div>

        {/* ── 7. Conta ────────────────────────────────────────────────────── */}
        <div>
          <SectionLabel label="Conta" />
          <Card>
            {/* Sair da conta */}
            <button
              type="button"
              onClick={() => { triggerHaptic('light'); logout(); }}
              className="w-full text-left px-4 py-3.5 border-b border-black/5 dark:border-white/5 transition-colors active:bg-black/5 dark:active:bg-white/5 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-white/8 flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                  <LogOut size={17} className="text-zinc-500 dark:text-white/50" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-dk dark:text-white leading-tight">Sair da conta</p>
                  <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5">Encerrar sessão neste dispositivo</p>
                </div>
                <ChevronRight size={15} className="text-gr/30 dark:text-white/20 shrink-0" />
              </div>
            </button>

            {/* Apagar histórico */}
            <button
              type="button"
              onClick={() => { triggerHaptic('light'); setShowClearHistoryConfirm(true); }}
              className="w-full text-left px-4 py-3.5 border-b border-black/5 dark:border-white/5 transition-colors active:bg-amber-50/60 dark:active:bg-amber-500/5 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                  <Trash2 size={17} className="text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-dk dark:text-white leading-tight">Apagar histórico de dados</p>
                  <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5">Remove treinos, refeições e métricas</p>
                </div>
                <ChevronRight size={15} className="text-amber-300 dark:text-amber-500/40 shrink-0" />
              </div>
            </button>

            {/* Desativar conta temporariamente */}
            <button
              type="button"
              onClick={() => { triggerHaptic('light'); setShowDeactivateConfirm(true); }}
              className="w-full text-left px-4 py-3.5 transition-colors active:bg-orange-50/60 dark:active:bg-orange-500/5 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                  <ShieldOff size={17} className="text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-dk dark:text-white leading-tight">Desativar conta temporariamente</p>
                  <p className="text-[11.5px] text-gr dark:text-white/40 mt-0.5">Fica inativa por 30 dias, pode reativar ao fazer login</p>
                </div>
                <ChevronRight size={15} className="text-orange-300 dark:text-orange-500/40 shrink-0" />
              </div>
            </button>

            {/* Excluir conta */}
            <button
              type="button"
              onClick={() => { triggerHaptic('medium'); setShowDeleteConfirm(true); }}
              className="w-full text-left px-4 pb-3 pt-3 transition-colors active:bg-red-50/60 dark:active:bg-red-500/10 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-red-100 dark:bg-red-500/15 flex items-center justify-center shrink-0 group-active:scale-95 transition-transform">
                  <Trash2 size={17} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-bold text-red-600 dark:text-red-400 leading-tight">Excluir conta</p>
                  <p className="text-[11.5px] text-red-400/70 dark:text-red-400/50 mt-0.5">Ação irreversível — todos os dados serão apagados</p>
                </div>
                <ChevronRight size={15} className="text-red-300 dark:text-red-500/40 shrink-0" />
              </div>
            </button>
          </Card>
        </div>

        {/* App version footnote */}
        <p className="text-center text-[10px] text-gr/40 dark:text-white/20 font-mono pb-2">
          FlexoraMind {currentVersion} · canal {channel}
        </p>

      </motion.div>
    </>
  );
}
