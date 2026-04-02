import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { cn, glassCardClass } from '../lib/utils';
import { Moon, Sun, Monitor, Bell, Trash2, Save, AlertTriangle, Lock, ShieldOff, LogOut, ChevronRight, Bug, Palette, BellOff } from 'lucide-react';
import { auth, updatePassword } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { SupportSections } from '../components/SupportSections';
import { triggerHaptic } from '../utils/haptic';

export function Config({ subTab, setActiveTab }: { subTab?: string | null, setActiveTab: (tab: string) => void }) {
  const { state, updateSettings, updateCustomization, logout, clearHistory, setError, deleteAccount, deactivateAccount } = useAppContext();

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
      setActiveTab('onboarding');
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
      setActiveTab('onboarding');
    } catch (error: any) {
      setError('Erro ao desativar conta: ' + error.message);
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="space-y-6 pb-20 max-w-3xl"
    >
      {/* ── Aparência ────────────────────────────────────── */}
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
          <SettingRow label="Overlay de Modo" description="Exibe sobreposição ao alternar entre Físico e Mental">
            <Toggle value={!!state.settings.modeTransitionOverlay} onToggle={() => updateSettings({ modeTransitionOverlay: !state.settings.modeTransitionOverlay })} />
          </SettingRow>
        </div>
      </div>

      {/* ── Notificações ─────────────────────────────────── */}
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
      </div>

      {/* ── Segurança ────────────────────────────────────── */}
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

      {/* ── Ajuda, Feedback e Suporte ─────────────────────── */}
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

      {/* ── Conta ────────────────────────────────────────── */}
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

      {/* ── Modals de Confirmação ────────────────────────── */}
      <AnimatePresence>
        {showClearHistoryConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gl/20">
              <div className="w-14 h-14 bg-gp rounded-full flex items-center justify-center text-gd mb-5 mx-auto"><Trash2 size={28} /></div>
              <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Apagar histórico?</h2>
              <p className="text-sm text-gr text-center mb-7">Todos os seus dados serão apagados. Esta ação não pode ser desfeita.</p>
              <div className="flex flex-col gap-3">
                <button onClick={handleClearHistory} className="w-full bg-gd text-white font-bold py-3.5 rounded-2xl hover:opacity-90 transition-all">Sim, apagar tudo</button>
                <button onClick={() => setShowClearHistoryConfirm(false)} className="w-full bg-cr text-gr font-bold py-3.5 rounded-2xl hover:bg-cd transition-all">Cancelar</button>
              </div>
            </motion.div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-red-200 dark:border-red-900/30">
              <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-500 mb-5 mx-auto"><AlertTriangle size={28} /></div>
              <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Excluir Conta?</h2>
              <p className="text-sm text-gr text-center mb-7">Isso apagará permanentemente todo o seu progresso. Esta ação não pode ser desfeita.</p>
              <div className="flex flex-col gap-3">
                <button onClick={handleDeleteAccount} disabled={isDeleting} className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl transition-all">{isDeleting ? 'Excluindo...' : 'Sim, excluir permanentemente'}</button>
                <button onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting} className="w-full bg-cr text-gr font-bold py-3.5 rounded-2xl hover:bg-cd transition-all">Cancelar</button>
              </div>
            </motion.div>
          </div>
        )}

        {showDeactivateConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gl/20">
              <div className="w-14 h-14 bg-gp rounded-full flex items-center justify-center text-gd mb-5 mx-auto"><ShieldOff size={28} /></div>
              <h2 className="text-xl font-bold text-center mb-2 text-dk dark:text-white">Desativar conta?</h2>
              <p className="text-sm text-gr text-center mb-7">Sua conta ficará inativa por 30 dias. Você pode reativá-la fazendo login novamente.</p>
              <div className="flex flex-col gap-3">
                <button onClick={handleDeactivateAccount} disabled={isDeactivating} className="w-full bg-gd disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl hover:opacity-90 transition-all">{isDeactivating ? 'Desativando...' : 'Sim, desativar agora'}</button>
                <button onClick={() => setShowDeactivateConfirm(false)} disabled={isDeactivating} className="w-full bg-cr text-gr font-bold py-3.5 rounded-2xl hover:bg-cd transition-all">Cancelar</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
