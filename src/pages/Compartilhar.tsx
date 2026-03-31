import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { useSoundContext } from '../context/SoundContext';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Download, Share2, Sparkles, Flame, Zap } from 'lucide-react';

export function Compartilhar() {
  const { state } = useAppContext();
  const { playSound } = useSoundContext();
  const [msg, setMsg] = useState('Estou transformando minha vida! 🌱');
  const [style, setStyle] = useState<'dark' | 'light' | 'forest' | 'pink' | 'physical' | 'mental' | 'blue' | 'frutiger'>('dark');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const startDate = new Date(state.startDate + 'T00:00:00');
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const currentDay = Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);

  const overallCompleted = (Object.values(state.days) as DayData[]).filter(d => d.completed).length;
  const overallPct = Math.round((overallCompleted / daysInMonth) * 100);
  const streak = (Object.values(state.days) as DayData[]).filter(d => d.completed).length;

  const lIdx = (() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) if (state.xp >= LEVELS[i].min) return i;
    return 0;
  })();
  const lv = LEVELS[lIdx];

  useEffect(() => {
    document.fonts.ready.then(() => {
      renderCard();
    });
  }, [msg, style, state.xp]);

  const renderCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080, H = 1920;
    canvas.width = W; canvas.height = H;

    const ST = {
      dark: { bg1: '#0a0a0a', bg2: '#1a1a1a', ac: '#f97316', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(249,115,22,0.15)', accent2: '#c2410c' },
      light: { bg1: '#f5f5f5', bg2: '#e5e5e5', ac: '#c2410c', tx: '#171717', sub: '#737373', bd: 'rgba(194,65,12,0.08)', accent2: '#f97316' },
      forest: { bg1: '#0c1a08', bg2: '#1a3a10', ac: '#a8d55a', tx: '#ffffff', sub: 'rgba(255,255,255,0.55)', bd: 'rgba(168,213,90,0.12)', accent2: '#3a6b1a' },
      pink: { bg1: '#2d0a1a', bg2: '#500a2a', ac: '#ff69b4', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(255,105,180,0.15)', accent2: '#ff1493' },
      physical: { bg1: '#431407', bg2: '#451a03', ac: '#f97316', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(249,115,22,0.15)', accent2: '#fb923c' },
      mental: { bg1: '#1e1b4b', bg2: '#2e1065', ac: '#3b82f6', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(59,130,246,0.15)', accent2: '#60a5fa' },
      blue: { bg1: '#0a1a2d', bg2: '#0a2a50', ac: '#3b82f6', tx: '#ffffff', sub: 'rgba(255,255,255,0.6)', bd: 'rgba(59,130,246,0.15)', accent2: '#1d4ed8' },
      frutiger: { bg1: '#0077be', bg2: '#00d2ff', ac: '#ffffff', tx: '#ffffff', sub: 'rgba(255,255,255,0.8)', bd: 'rgba(255,255,255,0.3)', accent2: '#70e1f5' }
    };
    const st = ST[style];

    // Background
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, st.bg1); g.addColorStop(1, st.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Decorative elements
    if (style === 'frutiger') {
      // Add bubbles/lens flares
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath(); ctx.arc(W * 0.2, H * 0.2, 150, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W * 0.8, H * 0.8, 200, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 300, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = st.bd;
      ctx.beginPath(); ctx.arc(W * 0.9, H * 0.1, 400, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W * 0.1, H * 0.9, 300, 0, Math.PI * 2); ctx.fill();
    }

    // Header
    ctx.font = 'bold 32px "DM Sans", sans-serif'; ctx.fillStyle = st.ac; ctx.textAlign = 'center';
    ctx.letterSpacing = '10px';
    ctx.fillText('FITROUTINE', W / 2, 140);
    ctx.letterSpacing = '0px';

    // Day Badge
    const rw = 280, rh = 80, rr = 40;
    const rx = W / 2 - rw / 2, ry = 200;
    ctx.fillStyle = st.ac;
    ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, rr); ctx.fill();
    ctx.font = 'bold 38px "DM Sans", sans-serif'; ctx.fillStyle = st.bg1;
    ctx.fillText('DIA ' + currentDay + ' DE ' + daysInMonth, W / 2, ry + 52);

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
      { v: streak.toString(), l: 'STREAK' },
      { v: state.xp.toString(), l: 'XP TOTAL' },
      { v: (lIdx + 1).toString(), l: 'LEVEL' }
    ];
    
    stats.forEach((s, i) => {
      const sx = 220 + i * 320, sy = 1250;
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
    ctx.fillText(lv.name, W / 2, 1450);

    // Message (Editorial Quote style)
    ctx.font = 'italic 54px "Playfair Display", serif'; ctx.fillStyle = st.tx;
    const words = ('"' + msg + '"').split(' ');
    let line = '', y = 1610;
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
    link.download = `fitroutine-dia${currentDay}.png`;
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
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 space-y-6 md:space-y-10 pb-24 lg:pb-8 lg:px-4"
    >
      <div className="w-full flex flex-col items-center justify-center text-center space-y-3 mb-4 md:mb-8 pt-4">
        <div className="h-14 w-14 bg-gradient-to-tr from-gd to-gm rounded-2xl flex items-center justify-center shadow-lg shadow-gd/30 mb-2 transform hover:scale-110 transition-transform">
          <Share2 className="text-white w-7 h-7" />
        </div>
        <h1 className="text-3xl md:text-5xl font-serif font-black text-dk dark:text-white tracking-tight">
          Inspire o Mundo
        </h1>
        <p className="text-sm md:text-base font-medium text-gr max-w-lg mx-auto leading-relaxed px-4">
          Compartilhe sua evolução e motive outras pessoas. Seu esforço contínuo merece ser celebrado e reconhecido.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start px-4 sm:px-0">
        {/* Painel do Canvas (Preview) */}
        <div className="col-span-1 lg:col-span-5 w-full flex flex-col items-center order-1 lg:order-none">
          <div className="w-full max-w-[400px] relative group">
            <div className="absolute inset-0 bg-gd/10 blur-[40px] rounded-full scale-90 group-hover:scale-105 transition-transform duration-700" />
            <div className="bg-cd rounded-[2.5rem] p-4 md:p-6 shadow-2xl border border-gl/20 relative z-10 backdrop-blur-xl transition-all duration-300 hover:border-gd/40">
              <div className="flex items-center justify-between mb-5 px-2">
                <span className="text-[10px] md:text-xs font-black tracking-widest uppercase text-gm flex items-center gap-2">
                  <Sparkles size={14} className="text-gd" /> Seu Cartão
                </span>
                <div className="flex gap-1.5 opacity-50 hover:opacity-100 transition-opacity">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
              </div>
              
              <div className="w-full aspect-[9/16] rounded-3xl overflow-hidden shadow-inner bg-sb relative transform transition-all duration-500 ease-out group-hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] cursor-crosshair">
                <canvas ref={canvasRef} className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full max-w-[400px] gap-3 mt-6 lg:mt-8">
            <button 
              onClick={() => { playSound('SUCCESS'); download(); }} 
              className="flex-1 bg-cd border-2 border-gl/20 hover:border-gd hover:bg-gd/5 text-dk dark:text-white font-bold py-4 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm md:text-base active:scale-95 group"
            >
              <Download size={20} className="text-gm group-hover:text-gd transition-colors" /> Baixar
            </button>
            <button 
              onClick={() => { playSound('UI'); share(); }} 
              className="flex-[1.5] bg-gradient-to-r from-gd to-gm hover:from-gm hover:to-gd text-white font-black py-4 px-4 rounded-2xl shadow-lg shadow-gd/25 transition-all flex items-center justify-center gap-2 text-sm md:text-base active:scale-95 hover:-translate-y-1"
            >
              <Share2 size={20} /> Compartilhar Agora
            </button>
          </div>
        </div>

        {/* Painel de Configurações */}
        <div className="col-span-1 lg:col-span-7 w-full order-2 lg:order-none space-y-6 md:space-y-8">
          <div className="bg-cd rounded-[2.5rem] p-6 md:p-10 shadow-xl border border-gl/10 relative overflow-hidden">
             {/* Efeitos de fundo do cartão */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-gd/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
             
             <div className="relative z-10 space-y-10">
               {/* Mensagem Heroica */}
               <div className="space-y-5">
                 <div className="flex items-center justify-between">
                   <label className="text-xs md:text-sm font-black text-dk dark:text-white uppercase tracking-wider flex items-center gap-2">
                     <Flame size={16} className="text-gd" /> O Que Você Quer Dizer?
                   </label>
                 </div>
                 <div className="relative group">
                   <textarea 
                     rows={3}
                     className="w-full p-5 md:p-6 pb-14 border-2 border-gl/20 rounded-3xl font-sans text-base md:text-lg text-dk bg-cr focus:border-gd focus:bg-white dark:focus:bg-dk outline-none transition-all resize-none shadow-inner group-hover:border-gl/40 leading-relaxed font-medium"
                     value={msg}
                     onChange={e => setMsg(e.target.value)}
                     placeholder="Escreva algo épico para inspirar..."
                   />
                   <button 
                     onClick={() => {
                       playSound('UI');
                       setMsg('A disciplina me trouxe até aqui. O foco me levará adiante! 🚀 #FitRoutine');
                     }}
                     className="absolute bottom-5 right-5 text-[10px] md:text-xs bg-cd text-gd font-black px-4 py-2.5 rounded-xl hover:bg-gd hover:text-white transition-all shadow-sm flex items-center gap-1.5 border border-gl/10 active:scale-95"
                   >
                     <Zap size={14} /> Inspiração Automática
                   </button>
                 </div>
               </div>

               {/* Seletor de Tema Premium */}
               <div className="space-y-6">
                 <label className="text-xs md:text-sm font-black text-dk dark:text-white uppercase tracking-wider flex items-center gap-2">
                   <Sparkles size={16} className="text-gd" /> Identidade Visual do Card
                 </label>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                   {(['dark', 'light', 'forest', 'pink', 'physical', 'mental', 'blue', 'frutiger'] as const).map(s => (
                      <button 
                        key={s}
                        onClick={() => {
                          playSound('UI');
                          setStyle(s);
                        }}
                        className={cn(
                          "group relative flex flex-col items-center gap-3 p-4 rounded-[1.5rem] border-2 transition-all duration-300 active:scale-95 overflow-hidden",
                          style === s 
                            ? "bg-gd/10 border-gd shadow-md" 
                            : "bg-cr border-transparent hover:border-gl/30 hover:bg-cd shadow-sm"
                        )}
                      >
                        <div className={cn(
                          "w-full aspect-[4/3] rounded-2xl shadow-inner transform transition-transform duration-300 group-hover:scale-[1.03] overflow-hidden",
                          s === 'dark' ? "bg-gradient-to-br from-[#1a1a1a] via-[#111] to-[#0a0a0a]" : 
                          s === 'light' ? "bg-gradient-to-br from-[#f9f9f9] via-[#f1f1f1] to-[#e5e5e5]" : 
                          s === 'forest' ? "bg-gradient-to-br from-[#1a3a10] via-[#15250c] to-[#0c1a08]" :
                          s === 'pink' ? "bg-gradient-to-br from-[#500a2a] via-[#3d0a1d] to-[#2d0a1a]" :
                          s === 'physical' ? "bg-gradient-to-br from-[#451a03] via-[#401605] to-[#431407]" :
                          s === 'mental' ? "bg-gradient-to-br from-[#2e1065] via-[#241550] to-[#1e1b4b]" : 
                          s === 'blue' ? "bg-gradient-to-br from-[#0a2a50] via-[#092240] to-[#0a1a2d]" : "bg-gradient-to-br from-[#00d2ff] via-[#00a8e8] to-[#0077be]"
                        )}>
                           {style === s && (
                             <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xl">
                                  <div className="w-3.5 h-3.5 bg-gd rounded-full" />
                                </div>
                             </div>
                           )}
                        </div>
                        <span className={cn(
                          "text-[10px] md:text-xs font-black uppercase tracking-widest w-full text-center transition-colors",
                           style === s ? "text-gd" : "text-gr"
                        )}>
                          {s === 'dark' ? 'Moderno' : 
                           s === 'light' ? 'Claro' : 
                           s === 'forest' ? 'Natura' :
                           s === 'pink' ? 'Sakura' :
                           s === 'physical' ? 'Físico' :
                           s === 'mental' ? 'Zen' : 
                           s === 'blue' ? 'Oceano' : 'Frutiger'}
                        </span>
                      </button>
                   ))}
                 </div>
               </div>
             </div>
          </div>
          
          {/* Banner de Dica Dinâmico */}
          <div className="bg-gradient-to-r from-gd/10 via-gm/10 to-transparent rounded-[2rem] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-5 md:gap-6 border border-gd/20 relative overflow-hidden group shadow-lg shadow-gd/5">
             <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gd to-gm flex items-center justify-center text-white shrink-0 shadow-lg shadow-gd/30 transform transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
               <Zap size={26} className="text-white fill-white/20" />
             </div>
             <div className="flex-1">
               <h4 className="text-sm md:text-base font-black text-dk dark:text-white uppercase tracking-wide mb-2 flex items-center gap-2">
                 Dica de Engajamento
               </h4>
               <p className="text-xs md:text-sm font-medium text-gr leading-relaxed">
                 Compartilhar seus resultados aumenta suas métricas em até 65%. 
                 Use a hashtag <span className="inline-block bg-gd text-white px-2 py-0.5 rounded-lg font-bold text-xs shadow-sm mx-1">#FitRoutine</span> nas redes para entrar na nossa parede de inspirações!
               </p>
             </div>
             <div className="absolute top-0 right-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out skew-x-12" />
          </div>

        </div>
      </div>
    </motion.div>
  );
}
