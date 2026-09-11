import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppContext, type AppSettings, type CustomizationState } from '../context/AppContext';
import { THEMES } from '../constants';
import { cn } from '../lib/utils';
import { panelTransition, softSpring } from '../lib/motion';
import {
  Moon, Sun, Monitor, Trash2, Save, AlertTriangle, ShieldOff, LogOut,
  ChevronRight, Palette, BellOff, Bell,
  Lock, Shield, HelpCircle, Eye, EyeOff,
  Vibrate, Download,
} from 'lucide-react';
import { auth, updatePassword } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { SupportSections } from '../components/SupportSections';
import { BillingSettingsSection } from '../billing/BillingSettingsSection';
import { PlanComparison } from '../billing/PlanComparison';
import { ProReportsPanel } from '../billing/ProReportsPanel';
import { triggerHaptic } from '../utils/haptic';
import { PagePanel, PageSectionLabel } from '../components/PageScaffold';
import { PageHero } from '../components/PageHero';
import { WellbeingPreferences } from '../components/WellbeingPreferences';
import { SegmentedControl, SettingsRow as Row, SettingsToggle as Toggle } from '../components/SettingsControls';
import { PwaInstallButton } from '../components/PwaInstallPrompt';
import { usePwaInstallPrompt } from '../hooks/usePwaInstallPrompt';
import {
  canEnableNotificationSetting,
  ensureNotificationPermission,
  getNotificationPermissionState,
  openNotificationSettingsAndRefreshPermission,
  type AppNotificationPermission,
} from '../utils/notificationPermission';

// ✓ Config mobile — redesign completo (v0.43.0)

export function Config({ subTab, setActiveTab }: { subTab?: string | null; setActiveTab: (tab: string) => void }) {
  const {
    state, updateSettings, updateCustomization, persistPublicState, logout,
    clearHistory, setError, deleteAccount, deactivateAccount,
  } = useAppContext();
  // ── Local UI state ─────────────────────────────────────────────────────────
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [notifPermission, setNotifPermission] = useState<AppNotificationPermission>('default');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ text: '', type: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswordSheet, setShowPasswordSheet] = useState(false);
  const pwaInstall = usePwaInstallPrompt();

  useEffect(() => {
    setNotifPermission(getNotificationPermissionState());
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
    setNotifPermission(await openNotificationSettingsAndRefreshPermission());
  }, []);

  const requestAndToggleNotif = async (key: 'notifications' | 'hydrationReminders') => {
    const newState = !state.settings[key];
    if (newState) {
      const permission = await ensureNotificationPermission();
      setNotifPermission(permission);
      if (!canEnableNotificationSetting(permission)) return;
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

  const activeThemeId = state.customization?.themeId || 'default';
  const currentVibrationLevel =
    state.settings.notificationVibration === 'medium' ||
    state.settings.notificationVibration === 'strong' ||
    state.settings.notificationVibration === 'light'
      ? state.settings.notificationVibration
      : 'light';
  const vibrationLevels = [
    { value: 'light', label: 'Leve', haptic: 'light' },
    { value: 'medium', label: 'Média', haptic: 'medium' },
    { value: 'strong', label: 'Forte', haptic: 'heavy' },
  ] as const;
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

  const Panel = ({
    icon: Icon,
    title,
    eyebrow,
    children,
    className,
  }: {
    icon: React.ElementType;
    title: string;
    eyebrow: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <PagePanel className={cn('overflow-hidden rounded-[28px]', className)}>
      <div className="flex items-center gap-3 border-b border-black/5 px-4 py-4 dark:border-white/5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10 text-gd">
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr/55 dark:text-white/35">{eyebrow}</p>
          <h2 className="text-[15px] font-black leading-tight text-dk dark:text-white">{title}</h2>
        </div>
      </div>
      {children}
    </PagePanel>
  );

  const AccountAction = ({
    icon: Icon,
    label,
    tone,
    onClick,
    haptic = 'light',
  }: {
    icon: React.ElementType;
    label: string;
    tone: 'neutral' | 'warning' | 'danger';
    onClick: () => void;
    haptic?: 'light' | 'medium';
  }) => (
    <button
      type="button"
      onClick={() => {
        triggerHaptic(haptic);
        onClick();
      }}
      className={cn(
        'group flex w-full items-center gap-3 border-b border-black/5 px-4 py-3.5 text-left transition-colors last:border-0 dark:border-white/5',
        tone === 'neutral' && 'active:bg-black/5 dark:active:bg-white/5',
        tone === 'warning' && 'active:bg-orange-50/60 dark:active:bg-orange-500/5',
        tone === 'danger' && 'active:bg-red-50/60 dark:active:bg-red-500/10',
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform group-active:scale-95',
          tone === 'neutral' && 'bg-zinc-100 text-zinc-500 dark:bg-white/8 dark:text-white/50',
          tone === 'warning' && 'bg-orange-50 text-orange-500 dark:bg-orange-500/10',
          tone === 'danger' && 'bg-red-100 text-red-500 dark:bg-red-500/15',
        )}
      >
        <Icon size={17} />
      </div>
      <p
        className={cn(
          'min-w-0 flex-1 text-[13.5px] font-semibold leading-tight',
          tone === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-dk dark:text-white',
        )}
      >
        {label}
      </p>
      <ChevronRight size={15} className="shrink-0 text-gr/30 dark:text-white/20" />
    </button>
  );

  const SectionLabel = ({ label, color = 'text-gr/50 dark:text-white/25' }: { label: string; color?: string }) => (
    <PageSectionLabel label={label} colorClassName={color} className="mb-3" />
  );

  const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <PagePanel className={cn('overflow-hidden rounded-[28px]', className)}>{children}</PagePanel>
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
      className="fixed inset-0 bg-black/65 backdrop-blur-[14px] z-[9999] flex items-center justify-center p-6 will-change-transform"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 12 }}
        transition={panelTransition}
        className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-black/8 dark:border-white/8 will-change-transform"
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
          body="Sua conta ficará inativa por 30 dias e será excluída após esse prazo. Para cancelar a desativação antes da exclusão, entre novamente. Para cancelar cobranças, use o portal da assinatura."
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
          className="fixed inset-0 bg-black/62 backdrop-blur-[14px] z-[9998] flex items-end will-change-transform"
          onClick={() => setShowPasswordSheet(false)}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={softSpring}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-900 rounded-t-[2.5rem] p-6 pb-10 border-t border-black/8 dark:border-white/8 w-full max-w-[480px] mx-auto will-change-transform"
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
        transition={panelTransition}
        className="app-page-spacing app-page-stack"
      >
        <PageHero eyebrow="Sua conta" title="Configurações" description="Gerencie preferências, notificações, assinatura e dados em um só lugar." />
        <nav aria-label="Seções das configurações" className="product-choice-row">
          {[['preferences-section', 'Preferências'], ['notifications-section', 'Notificações'], ['subscription-section', 'Assinatura'], ['privacy-section', 'Privacidade e dados']].map(([id, label]) => <a key={id} className="ui-button ui-button--secondary" href={`#${id}`} onClick={event => { event.preventDefault(); const section = document.getElementById(id); section?.scrollIntoView({ behavior: 'auto', block: 'start' }); section?.focus({ preventScroll: true }); }}>{label}</a>)}
          <button className="ui-button ui-button--secondary" onClick={() => setActiveTab('perfil')}>Editar perfil</button>
        </nav>
        {/* ── 1. Profile hero ──────────────────────────────────────────────── */}
        <div className="grid gap-5 min-[1180px]:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
          <div className="space-y-6">
        {/* Navigation now has four fixed areas; legacy quickAccess preferences remain stored. */}

        {/* ── 3. Aparência ────────────────────────────────────────────────── */}
        <div id="preferences-section" tabIndex={-1} className="product-anchor">
          <SectionLabel label="Preferências" />
          <Card>
            <WellbeingPreferences />
            <Row icon={Palette} iconBg="bg-gd/10" iconColor="text-gd" label="Aparência">
              <button type="button" className="ui-button ui-button--secondary" onClick={() => setActiveTab('customizacao')}>Escolher cores e modo</button>
            </Row>
            {pwaInstall.isWebsite && (
              <Row
                icon={Download}
                iconBg="bg-gm/10"
                iconColor="text-gm"
                label="Instalar app web"
              >
                <PwaInstallButton tone="compact" label="Instalar" />
              </Row>
            )}
          </Card>
        </div>



        {/* ── 4. Notificações ─────────────────────────────────────────────── */}
        <div id="notifications-section" tabIndex={-1} className="product-anchor">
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
                    Notificações bloqueadas
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-amber-800/85 dark:text-amber-200/75">
                    Toque para abrir as permissões do sistema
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
              description="Notificação diária para registrar atividades"
            >
              <Toggle value={!!state.settings.notifications} onToggle={() => requestAndToggleNotif('notifications')} />
            </Row>
            <Row
              icon={Bell}
              iconBg="bg-cyan-500/10"
              iconColor="text-cyan-500"
              label="Lembrete de Hidratação"
              description="Alerta a cada 2 horas para beber água"
            >
              <Toggle value={!!state.settings.hydrationReminders} onToggle={() => requestAndToggleNotif('hydrationReminders')} />
            </Row>
            <Row
              icon={Bell}
              iconBg="bg-gd/10"
              iconColor="text-gd"
              label="Metas próximas de concluir"
              description="Alerta quando meta atingir 80%"
            >
              <Toggle
                value={state.settings?.smartGoalAlerts !== false}
                onToggle={() => applySettingsPatch({ smartGoalAlerts: !(state.settings?.smartGoalAlerts !== false) })}
              />
            </Row>
            <Row
              icon={Bell}
              iconBg="bg-purple-500/10"
              iconColor="text-purple-500"
              label="Dicas de saúde"
              description="Sono, hidratação e hábitos"
            >
              <Toggle
                value={state.settings?.healthTipsAlerts !== false}
                onToggle={() => applySettingsPatch({ healthTipsAlerts: !(state.settings?.healthTipsAlerts !== false) })}
              />
            </Row>

            <div className="border-t border-black/5 dark:border-white/5 p-4">
              <button
                onClick={async () => {
                  const granted = await import('../services/notificationService').then(m => m.sendTest());
                  if (granted) {
                    import('../components/Toast').then(({ showToast }) => {
                      showToast('Notificação de teste enviada.', 'success');
                    });
                  }
                }}
                className="w-full py-3 rounded-xl bg-gd/10 text-gd font-bold text-sm hover:bg-gd/15 transition-colors"
              >
                Testar notificação
              </button>
            </div>
          </Card>

          {/* Vibração */}
          <div className="mt-4">
            <SectionLabel label="Feedback Tátil" />
            <Card>
              <Row
                icon={Vibrate}
                iconBg="bg-indigo-500/10"
                iconColor="text-indigo-500"
                label="Vibração"
              >
                <Toggle
                  value={state.settings.hapticsEnabled ?? false}
                  onToggle={() => {
                    const nextEnabled = !(state.settings.hapticsEnabled ?? false);
                    applySettingsPatch({
                      hapticsEnabled: nextEnabled,
                      ...(nextEnabled ? { notificationVibration: currentVibrationLevel } : {}),
                    });
                    if (nextEnabled) {
                      window.setTimeout(() => {
                        triggerHaptic(currentVibrationLevel === 'strong' ? 'heavy' : currentVibrationLevel);
                      }, 0);
                    }
                  }}
                />
              </Row>

              {(state.settings.hapticsEnabled ?? false) && (
                <Row
                  icon={Vibrate}
                  iconBg="bg-indigo-500/10"
                  iconColor="text-indigo-500"
                  label="Intensidade de Vibração"
                  stacked
                >
                  <SegmentedControl
                    options={vibrationLevels.map((v) => ({
                      value: v.value,
                      label: v.label,
                      ariaLabel: `Definir intensidade de vibração como ${v.label}`,
                      haptic: v.haptic,
                    }))}
                    value={currentVibrationLevel}
                    haptics={false}
                    onChange={(value) => {
                      const nextLevel = vibrationLevels.find((item) => item.value === value);
                      applySettingsPatch({ notificationVibration: value });
                      window.setTimeout(() => triggerHaptic(nextLevel?.haptic || 'light'), 0);
                    }}
                    buttonClassName="min-w-[74px] px-3"
                  />
                </Row>
              )}
            </Card>
          </div>
        </div>

        {/* ── 5. Segurança ────────────────────────────────────────────────── */}
        <div>
          <SectionLabel label="Segurança" />
          <Card>
            <Row
              icon={Lock}
              iconBg="bg-emerald-500/10"
              iconColor="text-emerald-500"
              label="Alterar senha"
              onPress={() => setShowPasswordSheet(true)}
            >
              <ChevronRight size={15} className="text-gr/40 dark:text-white/20" />
            </Row>
          </Card>
        </div>
      </div>

      {/* ── Right Column (Desktop) ─────────────────────────────────────── */}
      <div className="space-y-6 min-[1180px]:block">
        {/* Plano e assinatura */}
        <div id="subscription-section" tabIndex={-1} className="product-anchor">
          <SectionLabel label="Plano e assinatura" />
          <Card>
            <BillingSettingsSection />
            <details className="border-t border-black/5 p-4 dark:border-white/5"><summary>Comparar os benefícios Free e PRO</summary><PlanComparison compact={false} showCta={false} /></details>
          </Card>
        </div>

        {/* Suporte */}
        <div>
          <SectionLabel label="Suporte" />
          <Card>
            <Row
              icon={HelpCircle}
              iconBg="bg-violet-500/10"
              iconColor="text-violet-500"
              label="Ajuda"
              onPress={() => setActiveTab('ajuda')}
            >
              <ChevronRight size={15} className="text-gr/40 dark:text-white/20" />
            </Row>
            <div className="px-4 pb-4 pt-3 border-t border-black/5 dark:border-white/5">
              <SupportSections initialSection="bugs" hideOtherSections={true} />
            </div>
          </Card>
        </div>

        {/* Conta */}
        <div id="privacy-section" tabIndex={-1} className="product-anchor">
          <SectionLabel label="Privacidade e dados" />
          <Card>
            <p className="product-muted p-4">Sair mantém seus dados. Desativar inicia o prazo de exclusão informado na confirmação. Excluir conta remove os dados definitivamente. Para encerrar cobranças, gerencie a assinatura antes.</p>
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
                </div>
                <ChevronRight size={15} className="text-red-300 dark:text-red-500/40 shrink-0" />
              </div>
            </button>
          </Card>
        </div>
      </div>
    </div>

      {/* App version footnote */}
        <p className="text-center text-[10px] text-gr/40 dark:text-white/20 font-mono pb-2">
          FlexoraMind {__APP_VERSION__ as string}
        </p>

      </motion.div>
    </>
  );
}
