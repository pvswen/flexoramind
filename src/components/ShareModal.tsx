import React, { useState, useRef, useEffect } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS } from '../constants';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Share2, Sparkles, Palette, MessageSquare, Check, Flame, Zap } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
  const { state } = useAppContext();
  const [msg, setMsg] = useState('Estou transformando minha vida! 🌱');
  const [msgError, setMsgError] = useState('');
  const [style, setStyle] = useState<'dark' | 'light' | 'forest'>('dark');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const today = new Date();
  const startDate = new Date(state.startDate + 'T00:00:00');
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const currentDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

  const overallCompleted = (Object.values(state.days) as DayData[]).filter(d => d.completed).length;
  const overallPct = currentDay > 0 ? Math.min(100, Math.round((overallCompleted / currentDay) * 100)) : 0;
  const streak = (Object.values(state.days) as DayData[]).filter(d => d.completed).length;

  const lIdx = (() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) if (state.xp >= LEVELS[i].min) return i;
    return 0;
  })();
  const lv = LEVELS[lIdx];

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.fonts.ready.then(() => {
        renderCard();
      });
    } else {
      document.body.style.overflow = 'unset';
      // Clear canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, msg, style, state.xp]);

  const renderCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080, H = 1920;
    canvas.width = W; canvas.height = H;

    const ST = {
      dark: { bg1: '#0a0d06', bg2: '#1a2010', ac: '#a8d55a', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(168,213,90,0.15)', accent2: '#5a8f2a' },
      light: { bg1: '#f0f0e8', bg2: '#e0ddd0', ac: '#3a6b1a', tx: '#1a2010', sub: '#5a606a', bd: 'rgba(58,107,26,0.08)', accent2: '#5a8f2a' },
      forest: { bg1: '#0c1a08', bg2: '#1a3a10', ac: '#a8d55a', tx: '#ffffff', sub: 'rgba(255,255,255,0.55)', bd: 'rgba(168,213,90,0.12)', accent2: '#3a6b1a' }
    };
    const st = ST[style];

    // Background
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, st.bg1); g.addColorStop(1, st.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Decorative elements
    ctx.fillStyle = st.bd;
    ctx.beginPath(); ctx.arc(W * 0.9, H * 0.1, 400, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.1, H * 0.9, 300, 0, Math.PI * 2); ctx.fill();

    // Header
    ctx.font = 'bold 36px "DM Sans", sans-serif'; ctx.fillStyle = st.ac; ctx.textAlign = 'center';
    ctx.letterSpacing = '12px';
    ctx.fillText('FITROUTINE', W / 2, 140);
    ctx.letterSpacing = '0px';

    // Day Badge
    const rw = 280, rh = 80, rr = 40;
    const rx = W / 2 - rw / 2, ry = 200;
    ctx.fillStyle = st.ac;
    ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, rr); ctx.fill();
    ctx.font = 'bold 38px "DM Sans", sans-serif'; ctx.fillStyle = st.bg1;
    ctx.fillText('DIA ' + currentDay, W / 2, ry + 52);

    // Main Progress Ring (Editorial Style)
    const cx = W / 2, cy = 750, r = 320;
    
    // Outer glow/shadow
    ctx.shadowBlur = 60; ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 40;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;

    // Progress
    ctx.strokeStyle = st.ac; ctx.lineWidth = 40; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * overallPct / 100)); ctx.stroke();

    // Percentage Text
    ctx.font = '900 220px "Playfair Display", serif'; ctx.fillStyle = st.tx;
    ctx.fillText(overallPct + '%', cx, cy + 60);
    ctx.font = 'bold 48px "DM Sans", sans-serif'; ctx.fillStyle = st.sub;
    ctx.letterSpacing = '4px';
    ctx.fillText('CONCLUÍDO', cx, cy + 140);
    ctx.letterSpacing = '0px';

    // Stats Grid
    const stats = [
      { v: streak + <Flame size={16} className="inline" />, l: 'STREAK' },
      { v: state.xp + <Zap size={16} className="inline" />, l: 'XP TOTAL' },
      { v: lv.icon, l: 'LEVEL' }
    ];
    
    stats.forEach((s, i) => {
      const sx = 220 + i * 320, sy = 1180;
      // Card for stat
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.beginPath(); ctx.roundRect(sx - 140, sy - 100, 280, 200, 32); ctx.fill();
      
      ctx.font = 'bold 72px "Playfair Display", serif'; ctx.fillStyle = st.tx;
      ctx.fillText(s.v, sx, sy + 10);
      ctx.font = 'bold 26px "DM Sans", sans-serif'; ctx.fillStyle = st.sub;
      ctx.letterSpacing = '2px';
      ctx.fillText(s.l, sx, sy + 60);
      ctx.letterSpacing = '0px';
    });

    // Level Name
    ctx.font = 'italic 52px "Playfair Display", serif'; ctx.fillStyle = st.ac;
    ctx.fillText(lv.name, W / 2, 1380);

    // Message (Editorial Quote style)
    ctx.font = 'italic 54px "Playfair Display", serif'; ctx.fillStyle = st.tx;
    const words = ('"' + msg + '"').split(' ');
    let line = '', y = 1540;
    words.forEach(w => {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 800) {
        ctx.fillText(line, W / 2, y);
        line = w + ' '; y += 75;
      } else line = test;
    });
    ctx.fillText(line, W / 2, y);

    // Footer
    ctx.font = 'bold 32px "DM Sans", sans-serif'; ctx.fillStyle = st.sub;
    ctx.letterSpacing = '2px';
    ctx.fillText('GERADO EM FITROUTINE.APP', W / 2, 1840);
  };

  const download = () => {
    const link = document.createElement('a');
    link.download = `fit-routine-dia${currentDay}.png`;
    link.href = canvasRef.current?.toDataURL('image/png') || '';
    link.click();
  };

  const share = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>(res => canvasRef.current?.toBlob(res));
      if (!blob) return;
      const file = new File([blob], `dia-${currentDay}.png`, { type: 'image/png' });
      if (navigator.share) {
        await navigator.share({
          files: [file],
          title: 'Meu Progresso - FitRoutine',
          text: msg
        });
      } else {
        download();
      }
    } catch (e) {
      download();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white dark:bg-[#0e1208] rounded-[40px] shadow-2xl overflow-hidden flex flex-col lg:flex-row max-w-5xl w-full max-h-[90vh] relative"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 z-[110] p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all active:scale-90"
            >
              <X size={24} />
            </button>

            {/* Left Side: Preview */}
            <div className="flex-1 bg-[#0a0d06] p-8 sm:p-12 flex items-center justify-center relative overflow-hidden min-h-[400px] lg:min-h-0">
              {/* Decorative Background for Preview */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(168,213,90,0.15),transparent_70%)]" />
              </div>

              <div className="relative z-10 w-full max-w-[320px] aspect-[9/16] rounded-3xl overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] border border-white/10 group">
                <canvas ref={canvasRef} className="w-full h-full block" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <Sparkles size={14} /> Pronto para brilhar
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side: Controls */}
            <div className="w-full lg:w-[420px] p-8 sm:p-10 flex flex-col bg-white dark:bg-[#0e1208] overflow-y-auto">
              <div className="mb-8">
                <h3 className="text-2xl font-serif font-bold text-dk dark:text-white">Compartilhar</h3>
                <p className="text-sm text-gr mt-1">Gere um card personalizado para seus Stories</p>
              </div>

              <div className="space-y-8 flex-1">
                {/* Message Input */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-gm uppercase tracking-widest">
                    <MessageSquare size={14} /> Sua Mensagem
                  </div>
                  <div className="relative">
                    <textarea 
                      rows={3}
                      className={cn(
                        "w-full p-4 border-2 rounded-2xl font-sans text-sm text-dk dark:text-white bg-cr dark:bg-gray-900 focus:border-gd outline-none transition-all resize-none",
                        msgError ? "border-red-500" : "border-cd dark:border-gray-800"
                      )}
                      value={msg}
                      onChange={e => {
                        setMsg(e.target.value);
                        if (msgError) setMsgError('');
                      }}
                      placeholder="Escreva algo motivador..."
                    />
                    {msgError && <p className="text-red-500 text-xs mt-1 font-bold">{msgError}</p>}
                    <button 
                      onClick={() => setMsg('Foco no processo, os resultados virão! 🚀')}
                      className="absolute bottom-3 right-3 text-[10px] bg-gp dark:bg-gd/20 text-gd px-2 py-1 rounded-md font-bold hover:bg-gd hover:text-white transition-colors"
                    >
                      Sugestão
                    </button>
                  </div>
                </div>

                {/* Theme Selection */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-gm uppercase tracking-widest">
                    <Palette size={14} /> Estilo Visual
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {(['dark', 'light', 'forest'] as const).map(s => (
                      <button 
                        key={s}
                        onClick={() => setStyle(s)}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all",
                          style === s 
                            ? "bg-gp/30 dark:bg-gd/10 border-gd shadow-sm" 
                            : "bg-cr dark:bg-gray-900 border-transparent hover:border-gp"
                        )}
                      >
                        <div className={cn(
                          "w-full aspect-square rounded-lg shadow-inner",
                          s === 'dark' ? "bg-[#0a0d06]" : s === 'light' ? "bg-[#f9f7f2]" : "bg-[#0c1a08]"
                        )} />
                        <span className="text-[10px] font-bold uppercase tracking-tighter dark:text-gray-300">
                          {s === 'dark' ? 'Moderno' : s === 'light' ? 'Minimal' : 'Organic'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Info Box */}
                <div className="p-5 bg-gp/40 dark:bg-gd/5 rounded-2xl border border-gl/20 dark:border-gd/10 flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gd flex items-center justify-center text-white shrink-0 shadow-lg shadow-gd/20">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gd uppercase tracking-wide mb-1">Dica de Sucesso</h4>
                    <p className="text-[11px] text-gd/80 leading-relaxed">
                      Marque a hashtag <span className="font-bold">#FitRoutine</span> para que possamos ver sua evolução!
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-10 grid grid-cols-2 gap-4">
                <button 
                  onClick={download}
                  className="flex-1 py-4 bg-cd dark:bg-gray-800 text-dk dark:text-white rounded-2xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
                >
                  <Download size={18} /> Baixar
                </button>
                <button 
                  onClick={share}
                  className="flex-1 py-4 bg-gd text-white rounded-2xl font-bold shadow-lg shadow-gd/30 hover:bg-gm transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Share2 size={18} /> Compartilhar
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
