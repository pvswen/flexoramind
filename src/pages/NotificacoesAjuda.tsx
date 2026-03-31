import React from 'react';
import { motion } from 'motion/react';
import { Bell, ChevronLeft, Settings, Globe, Smartphone, ShieldCheck, AlertCircle, CheckCircle2, Apple, Lock } from 'lucide-react';

export function NotificacoesAjuda({ onBack }: { onBack: () => void }) {
  const steps = [
    {
      title: "Navegador",
      icon: Globe,
      items: [
        "Clique no ícone de cadeado <Lock /> ao lado da URL do site.",
        "Localize a opção 'Notificações'.",
        "Altere o interruptor para 'Permitir' ou 'Ativado'.",
        "Recarregue a página para aplicar as alterações."
      ]
    },
    {
      title: "Android",
      icon: Smartphone,
      items: [
        "Abra as 'Configurações' do seu celular.",
        "Vá em 'Aplicativos' e procure por 'FitRoutine'.",
        "Toque em 'Notificações'.",
        "Certifique-se de que 'Exibir notificações' esteja ativado."
      ]
    },
    {
      title: "iOS",
      icon: Apple,
      items: [
        "Abra os 'Ajustes' do dispositivo.",
        "Role até encontrar o 'FitRoutine' ou o navegador que está usando.",
        "Toque em 'Notificações'.",
        "Ative a opção 'Permitir Notificações'."
      ]
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-3xl lg:max-w-none mx-auto lg:mx-0 pb-20 lg:px-4"
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 rounded-xl bg-white dark:bg-sb border border-gl/10 hover:bg-gp transition-all text-dk dark:text-white md:hidden"
        >
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-dk dark:text-white tracking-tight">Ativar Notificações</h1>
          <p className="text-sm text-gr dark:text-white/40">Siga os passos abaixo para não perder nada</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Warning Banner */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-3xl p-6 flex gap-4">
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 className="font-bold text-amber-900 dark:text-amber-100">Notificações Bloqueadas</h3>
            <p className="text-sm text-amber-800/80 dark:text-amber-200/60 leading-relaxed">
              Identificamos que as notificações estão desativadas nas configurações do seu dispositivo ou navegador. Sem elas, você não receberá lembretes de treinos, hidratação e progresso.
            </p>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="grid gap-6">
          {steps.map((step, idx) => (
            <div key={idx} className="bg-cd rounded-3xl p-6 shadow-sh border border-gl/12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gp rounded-xl flex items-center justify-center text-gd">
                  <step.icon size={20} />
                </div>
                <h2 className="text-lg font-bold text-dk dark:text-white">{step.title}</h2>
              </div>
              
      <div className="space-y-4">
                {step.items.map((item, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-gp flex items-center justify-center text-[10px] font-black text-gd shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="text-sm text-dk/80 dark:text-white/70 leading-relaxed">
                      {typeof item === 'string' ? (
                        item.includes('<Lock') ? (
                          <>
                            Clique no ícone de cadeado <Lock size={16} className="inline mx-1 text-gd" /> ao lado da URL do site.
                          </>
                        ) : item
                      ) : item}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Success Tip */}
        <div className="bg-gp dark:bg-gd/10 rounded-3xl p-6 border border-gd/20 text-center">
          <div className="w-12 h-12 bg-white dark:bg-sb rounded-full flex items-center justify-center text-gd mx-auto mb-4 shadow-sm">
            <CheckCircle2 size={24} />
          </div>
          <h3 className="font-bold text-gd dark:text-gl mb-2">Tudo pronto?</h3>
          <p className="text-sm text-gd/80 dark:text-gl/60 max-w-md mx-auto">
            Após seguir os passos, volte para as configurações e ative o interruptor de notificações para começar a receber os alertas.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
