import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { Moon, Sun, Monitor, Bell, Trash2, User, Save, AlertTriangle, Lock, ShieldOff, LogOut, Plus, X, Clock, HelpCircle, ChevronRight, Settings, Bug, Mail, Palette } from 'lucide-react';
import { auth, updatePassword } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { SupportSections } from '../components/SupportSections';
import { useSoundContext } from '../context/SoundContext';

import { triggerHaptic } from '../utils/haptic';

export function Config({ subTab, setActiveTab }: { subTab?: string | null, setActiveTab: (tab: string) => void }) {
  const { state, updateSettings, updateCustomization, logout, clearHistory, setError, deleteAccount, deactivateAccount } = useAppContext();
  const { playSound } = useSoundContext();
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
  
  // Password state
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
      // Deactivate for 30 days as a default "temporary" measure
      await deactivateAccount(30);
      setShowDeactivateConfirm(false);
      setActiveTab('onboarding');
    } catch (error: any) {
      setError('Erro ao desativar conta: ' + error.message);
    } finally {
      setIsDeactivating(false);
    }
  };

  const SectionHeader = ({ icon: Icon, title, subtitle }: { icon: any, title: string, subtitle?: string }) => (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 bg-gp rounded-xl flex items-center justify-center text-gd">
        <Icon size={20} />
      </div>
      <div>
        <h2 className="text-lg font-bold text-dk">{title}</h2>
        {subtitle && <p className="text-[10px] text-gr uppercase font-bold tracking-wider">{subtitle}</p>}
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-8 pb-20"
    >
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Left Column: Preferences & Security */}
        <div className="space-y-8">
          {/* Aparência */}
          <div className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
            <SectionHeader icon={Sun} title="Aparência" subtitle="Tema do aplicativo" />
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {(['light', 'dark', 'system'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => {
                    triggerHaptic('light');
                    playSound('UI');
                    updateSettings({ theme: t });
                    if (state.customization?.themeId !== 'default') {
                      updateCustomization({ themeId: 'default' });
                    }
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 p-3 sm:p-4 rounded-2xl border-2 transition-all group",
                    state.settings.theme === t && state.customization?.themeId === 'default'
                      ? "border-gd bg-gp text-gd shadow-sm" 
                      : "border-transparent bg-cr text-gr hover:bg-cd"
                  )}
                >
                  <div className="transition-transform group-hover:scale-110">
                    {t === 'light' && <Sun size={20} />}
                    {t === 'dark' && <Moon size={20} />}
                    {t === 'system' && <Monitor size={20} />}
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-center">
                    {t === 'light' ? 'Solar' : t === 'dark' ? 'Lunar' : 'Sistema'}
                  </span>
                </button>
              ))}

              {/* Tema Personalizado */}
              <button
                onClick={() => {
                  triggerHaptic('light');
                  playSound('UI');
                  setActiveTab('customizacao');
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 p-3 sm:p-4 rounded-2xl border-2 transition-all group",
                  state.customization?.themeId && state.customization.themeId !== 'default'
                    ? "border-gd bg-gp text-gd shadow-sm" 
                    : "border-transparent bg-cr text-gr hover:bg-cd"
                )}
              >
                <div className="transition-transform group-hover:scale-110">
                  <Palette size={20} />
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-center truncate w-full">
                  Exclusivo
                </span>
              </button>
            </div>

            <button
              onClick={() => {
                triggerHaptic('medium');
                playSound('UI');
                setActiveTab('customizacao');
              }}
              className="mt-6 w-full flex items-center justify-between p-4 bg-gp rounded-2xl border-2 border-gd/20 hover:border-gd/50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-gd shadow-sm transition-transform group-hover:rotate-12">
                  <Palette size={16} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-black text-gd uppercase mt-0.5">Editar Temas</p>
                  <p className="text-[10px] text-gr font-bold">Personalize cores e badges</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gd group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Preferências de Animação */}
            <div className="mt-8 pt-6 border-t border-gl/5 space-y-4">
              <p className="text-[10px] font-bold text-gr uppercase tracking-widest mb-2 ml-1">Animações</p>
              
              <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                <div className="flex-1">
                  <p className="text-sm font-bold text-dk">Transição de Modo</p>
                  <p className="text-[11px] text-gr text-balance">Exibir overlay ao alternar entre Físico e Mental</p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    playSound('UI');
                    updateSettings({ modeTransitionOverlay: !state.settings.modeTransitionOverlay });
                  }}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative shrink-0",
                    state.settings.modeTransitionOverlay ? "bg-gd" : "bg-dk/10"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                    state.settings.modeTransitionOverlay ? "translate-x-7" : "translate-x-1"
                  )} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                <div className="flex-1">
                  <p className="text-sm font-bold text-dk">Animações Globais</p>
                  <p className="text-[11px] text-gr text-balance">Habilitar efeitos visuais e transições em todo o app</p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    playSound('UI');
                    updateSettings({ allAnimations: !state.settings.allAnimations });
                  }}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative shrink-0",
                    state.settings.allAnimations ? "bg-gd" : "bg-dk/10"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                    state.settings.allAnimations ? "translate-x-7" : "translate-x-1"
                  )} />
                </button>
              </div>
            </div>
          </div>

          {/* Notificações */}
          <div id="notifications-section" className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
            <SectionHeader icon={Bell} title="Notificações" subtitle="Alertas e lembretes" />
            <div className="space-y-3">
              {notifPermission === 'denied' && (
                <button 
                  onClick={() => {
                    playSound('UI');
                    setActiveTab('notificacoes-ajuda');
                  }}
                  className="w-full flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl text-left group transition-all hover:bg-amber-100 dark:hover:bg-amber-900/40"
                >
                  <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-amber-900 dark:text-amber-100">Notificações Bloqueadas</p>
                    <p className="text-[11px] text-amber-800/80 dark:text-amber-200/60">Toque aqui para aprender como ativar</p>
                  </div>
                  <ChevronRight size={18} className="text-amber-400 group-hover:translate-x-1 transition-transform" />
                </button>
              )}

              <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                <div className="flex-1">
                  <p className="text-sm font-bold text-dk">Lembrete diário</p>
                  <p className="text-[11px] text-gr">Notificação para não esquecer de marcar as tarefas</p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    playSound('UI');
                    handleToggleGeneralNotif();
                  }}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative shrink-0",
                    state.settings.notifications ? "bg-gd" : "bg-dk/10"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                    state.settings.notifications ? "translate-x-7" : "translate-x-1"
                  )} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                <div className="flex-1">
                  <p className="text-sm font-bold text-dk">Lembrete de Hidratação</p>
                  <p className="text-[11px] text-gr">Alertas periódicos para beber água</p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    playSound('UI');
                    handleToggleHydrationNotif();
                  }}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative shrink-0",
                    state.settings.hydrationReminders ? "bg-gd" : "bg-dk/10"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                    state.settings.hydrationReminders ? "translate-x-7" : "translate-x-1"
                  )} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-bold text-dk">Sons</p>
                    <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Alertas sonoros</p>
                  </div>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      playSound('UI');
                      updateSettings({ notificationSound: !state.settings.notificationSound });
                    }}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative shrink-0",
                      state.settings.notificationSound ? "bg-gd" : "bg-dk/10"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                      state.settings.notificationSound ? "translate-x-7" : "translate-x-1"
                    )} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-bold text-dk">Sons do Tema (SFX)</p>
                    <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Efeitos sonoros do tema exclusivo</p>
                  </div>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      playSound('UI');
                      updateCustomization({ useThemeSounds: !state.customization?.useThemeSounds });
                    }}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative shrink-0",
                      state.customization?.useThemeSounds ? "bg-gd" : "bg-dk/10"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                      state.customization?.useThemeSounds ? "translate-x-7" : "translate-x-1"
                    )} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-bold text-dk">Vibração</p>
                    <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Feedback tátil</p>
                  </div>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      playSound('UI');
                      updateSettings({ notificationVibration: !state.settings.notificationVibration });
                    }}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative shrink-0",
                      state.settings.notificationVibration ? "bg-gd" : "bg-dk/10"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm",
                      state.settings.notificationVibration ? "translate-x-7" : "translate-x-1"
                    )} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Alterar Senha */}
          <div className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
            <SectionHeader icon={Lock} title="Segurança" subtitle="Proteja sua conta" />
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gm uppercase tracking-wider ml-1">Nova Senha</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full p-3.5 bg-cr border-2 border-transparent focus:border-gd rounded-2xl outline-none text-sm font-bold transition-all"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gm uppercase tracking-wider ml-1">Confirmar Senha</label>
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full p-3.5 bg-cr border-2 border-transparent focus:border-gd rounded-2xl outline-none text-sm font-bold transition-all"
                  placeholder="Repita a nova senha"
                />
              </div>
              {passwordMessage.text && (
                <p className={cn(
                  "text-xs font-bold text-center p-2 rounded-lg",
                  passwordMessage.type === 'success' ? "bg-gp text-gd" : "bg-red-50 text-red-500"
                )}>
                  {passwordMessage.text}
                </p>
              )}
              <button 
                type="submit"
                disabled={isChangingPassword}
                onClick={() => triggerHaptic('medium')}
                className="w-full bg-gd hover:bg-gm disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-gd/20 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Save size={18} /> {isChangingPassword ? 'Alterando...' : 'Atualizar Senha'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Legal & Feedback */}
        <div className="space-y-8">
          {/* Ajuda e Privacidade Card */}
          <button 
            onClick={() => {
              playSound('UI');
              setActiveTab('ajuda');
            }}
            className="w-full bg-cd rounded-3xl p-6 shadow-sh border border-gl/12 hover:border-gd transition-all group text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gp rounded-2xl flex items-center justify-center text-gd group-hover:scale-110 transition-transform">
                  <HelpCircle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-dk">Ajuda e Privacidade</h3>
                  <p className="text-xs text-gr">FAQ e Política de Privacidade</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
            </div>
          </button>

          {/* Reportar Bug ou Sugestão */}
          <div className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
            <SectionHeader icon={Bug} title="Feedback" subtitle="Bugs ou Sugestões" />
            <SupportSections initialSection="bugs" hideOtherSections={true} />
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
        <button 
          onClick={() => {
            playSound('UI');
            logout();
          }}
          className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-500 font-bold py-3.5 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-red-100"
        >
          <LogOut size={20} /> Sair da conta
        </button>
      </div>

      <div className="bg-cd rounded-3xl p-6 shadow-sh border border-red-100 dark:border-red-900/20">
        <div className="grid sm:grid-cols-3 gap-4">
          <button 
            onClick={() => {
              playSound('UI');
              setShowClearHistoryConfirm(true);
            }}
            className="flex flex-col items-center gap-2 p-4 bg-cr rounded-2xl border border-gl/5 hover:border-gd hover:bg-gp transition-all group"
          >
            <Trash2 size={20} className="text-gd group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-dk">Apagar Histórico</span>
          </button>
          <button 
            onClick={() => {
              playSound('UI');
              setShowDeactivateConfirm(true);
            }}
            className="flex flex-col items-center gap-2 p-4 bg-cr rounded-2xl border border-gl/5 hover:border-gm hover:bg-gp transition-all group"
          >
            <ShieldOff size={20} className="text-gm group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-dk">Desativar Conta</span>
          </button>
          <button 
            onClick={() => {
              playSound('UI');
              setShowDeleteConfirm(true);
            }}
            className="flex flex-col items-center gap-2 p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/40 hover:bg-red-500 group transition-all"
          >
            <Trash2 size={20} className="text-red-500 group-hover:text-white group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 group-hover:text-white">Excluir Conta</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showClearHistoryConfirm && (
          <div className="fixed inset-0 bg-sb/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gl/20"
            >
              <div className="w-16 h-16 bg-gp rounded-full flex items-center justify-center text-gd mb-6 mx-auto">
                <Trash2 size={32} />
              </div>
              <h2 className="text-xl font-bold text-center mb-2">Apagar histórico?</h2>
              <p className="text-sm text-gr text-center mb-8">
                Tem certeza que deseja apagar todo o seu histórico de dados? Esta ação não pode ser desfeita.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    playSound('UI');
                    handleClearHistory();
                  }}
                  className="w-full bg-gd hover:bg-gm text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-gd/20"
                >
                  Sim, apagar tudo
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setShowClearHistoryConfirm(false);
                  }}
                  className="w-full bg-cr hover:bg-cd text-gr font-bold py-3.5 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-sb/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-red-100 dark:border-red-900/30"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 mb-6 mx-auto">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-xl font-bold text-center mb-2">Excluir Conta?</h2>
              <p className="text-sm text-gr text-center mb-8">
                Isso apagará permanentemente todo o seu progresso e dados. Esta ação não pode ser desfeita.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    playSound('UI');
                    handleDeleteAccount();
                  }}
                  disabled={isDeleting}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-red-600/20"
                >
                  {isDeleting ? 'Excluindo...' : 'Sim, excluir permanentemente'}
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setShowDeleteConfirm(false);
                  }}
                  disabled={isDeleting}
                  className="w-full bg-cr hover:bg-cd text-gr font-bold py-3.5 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showDeactivateConfirm && (
          <div className="fixed inset-0 bg-sb/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cd rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gl/20"
            >
              <div className="w-16 h-16 bg-gp rounded-full flex items-center justify-center text-gd mb-6 mx-auto">
                <ShieldOff size={32} />
              </div>
              <h2 className="text-xl font-bold text-center mb-2">Desativar conta?</h2>
              <p className="text-sm text-gr text-center mb-8">
                Sua conta será desativada temporariamente. Você poderá voltar a qualquer momento fazendo login novamente.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    playSound('UI');
                    handleDeactivateAccount();
                  }}
                  disabled={isDeactivating}
                  className="w-full bg-gd hover:bg-gm disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-gd/20"
                >
                  {isDeactivating ? 'Desativando...' : 'Sim, desativar agora'}
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setShowDeactivateConfirm(false);
                  }}
                  disabled={isDeactivating}
                  className="w-full bg-cr hover:bg-cd text-gr font-bold py-3.5 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
