import { Play, Pause, RotateCcw, Dumbbell, Activity, Heart, CheckCircle2, Circle, Target, Bell, X, Plus, Trash2, Info, ChevronRight, ChevronLeft, Clock, Weight, ListChecks, Save, Timer, PlusCircle, MinusCircle, MessageSquare, ImageOff, ImageIcon, Minus, Square, Share2, ClipboardList, ArrowRight, Zap } from 'lucide-react';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { useAppContext, CustomWorkout, WorkoutSession, WorkoutSet } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { Desafios } from './Desafios';
import { getExerciseImage } from '../utils/exerciseImages';
import { translateToEnglish } from '../utils/translations';
import { EXERCISE_MAPPING } from '../constants';

import { triggerHaptic } from '../utils/haptic';



export const WORKOUTS = {
  beginner: {
    title: 'Treino Iniciante',
    icon: Heart,
    color: 'text-gd dark:text-gl',
    bg: 'bg-gp dark:bg-gd/20',
    border: 'border-gl/30 dark:border-gd/50',
    desc: 'Adaptação + sair do sedentarismo. Criar hábito + ativar o corpo.',
    rounds: 'Full Body (3x por semana)',
    exercises: [
      { id: 'b1', name: 'Agachamento livre', reps: '3x12–15', desc: 'Afaste as pernas na largura dos ombros. Flexione os joelhos descendo o quadril como se fosse sentar numa cadeira imaginária.', icon: <Dumbbell size={16} /> },
      { id: 'b2', name: 'Flexão de braço (joelho)', reps: '3x8–12', desc: 'Apoie os joelhos e mãos no chão. Mantenha as costas retas, desça o peito ao chão e empurre o corpo de volta.', icon: <Dumbbell size={16} /> },
      { id: 'b3', name: 'Remada com mochila', reps: '3x10–12', desc: 'Incline levemente o tronco à frente. Puxe a mochila até a barriga apertando as costas e retorne controladamente.', icon: <Dumbbell size={16} /> },
      { id: 'b4', name: 'Elevação de joelhos (abdômen)', reps: '3x12', desc: 'Deitado de costas, flexione os joelhos no sentido do peito ativando intensamente o abdômen sem impulso.', icon: <Dumbbell size={16} /> },
      { id: 'b5', name: 'Prancha', reps: '3x20–30s', desc: 'Apoie os antebraços no chão. Estilize o corpo como uma linha reta, focando na contração intensa de abdômen e glúteos.', icon: <Dumbbell size={16} /> },
    ]
  },
  intermediate: {
    title: 'Treino Intermediário',
    icon: Activity,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Hipertrofia sem academia. Ganho de massa com peso corporal.',
    rounds: 'Divisão A/B (4–5x na semana)',
    exercises: [
      { id: 'i1', name: 'Flexão de braço', reps: '4x10–15', desc: 'Corpo reto na horizontal apoiado pelas mãos e ponta dos pés. Desça rente ao chão com controle e empurre firmemente.', icon: <Dumbbell size={16} /> },
      { id: 'i2', name: 'Remada com mochila', reps: '4x10–12', desc: 'Incline o tronco com costas alinhadas. Puxe a carga pesada segurando nas pontas da mochila abrindo o peito na puxada.', icon: <Dumbbell size={16} /> },
      { id: 'i3', name: 'Flexão inclinada (pé elevado)', reps: '3x8–12', desc: 'Apoie os pés num sofá. Faça a flexão regular focando integralmente o esforço na base superior do peito.', icon: <Dumbbell size={16} /> },
      { id: 'i4', name: 'Prancha', reps: '3x30–40s', desc: 'Mantenha o encaixe do quadril estável paralelo ao chão. Não deixe sua coluna descer. Respire e trave o núcleo.', icon: <Dumbbell size={16} /> },
      { id: 'i5', name: 'Agachamento', reps: '4x15', desc: 'Desça até que suas coxas fiquem pelo menos paralelas ao chão. A força propulsora vem direto dos calcanhares na subida.', icon: <Dumbbell size={16} /> },
      { id: 'i6', name: 'Afundo', reps: '3x12', desc: 'Dê uma passada longa à frente. Desça flexionando a perna de trás de modo controlado até ambos joelhos formarem 90º.', icon: <Dumbbell size={16} /> },
      { id: 'i7', name: 'Elevação de panturrilha', reps: '4x15–20', desc: 'Suba o máximo na ponta dos pés esticando tudo. O segredo principal é segurar o peso na total descida do calcanhar.', icon: <Dumbbell size={16} /> },
      { id: 'i8', name: 'Abdominal', reps: '3x15', desc: 'Deitado e apoiado de joelhos, curve lentamente apenas o tronco focado nas costelas vindo de encontro ao umbigo para amassar o ventre.', icon: <Dumbbell size={16} /> },
    ]
  },
  advanced: {
    title: 'Treino Avançado',
    icon: Dumbbell,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Hipertrofia + condicionamento elevado com foco em desgaste e alta intensidade.',
    rounds: 'Push / Pull / Legs (5–6x na semana)',
    exercises: [
      { id: 'a1', name: 'Flexão declinada', reps: '4x8–12', desc: 'Com as mãos mais estreitas, e pés num nível superior. Empurre suportando alta queima no impacto do peito clavicular.', icon: <Dumbbell size={16} /> },
      { id: 'a2', name: 'Flexão explosiva', reps: '3x6–10', desc: 'Em movimento rápido e repentino arremesse potente seus polegares do tapete usando o impacto para hipertrofiar no impulso natural.', icon: <Dumbbell size={16} /> },
      { id: 'a3', name: 'Mergulho em cadeira', reps: '3x10–12', desc: 'Estique as pernas em V raso e mãos nas pontas fixas do banco atrás de si. Caia mantendo cotovelo rasgando e dobre à perpendicular.', icon: <Dumbbell size={16} /> },
      { id: 'a4', name: 'Remada com mochila pesada', reps: '4x10–12', desc: 'Levante toda a extensão pélvica lateral trazendo as alças concentrando-se profundamente com alavancas contínuas da envergadura das costas.', icon: <Dumbbell size={16} /> },
      { id: 'a5', name: 'Remada unilateral', reps: '3x10', desc: 'Esquematize uma carga alta com apenas um lado de sustentação soltando total extensão e fazendo tração contra ombros unificadamente.', icon: <Dumbbell size={16} /> },
      { id: 'a6', name: 'Isometria de Remada', reps: '3x20s', desc: 'Suspenda fixo um galão, bolsa ou saco em flexão constante de cotovelo até paralisar em falha sob ardência isométrica suprema nas costas.', icon: <Dumbbell size={16} /> },
      { id: 'a7', name: 'Agachamento com salto', reps: '4x10', desc: 'Agache para captar energia tensional nas fibras frontais disparando salto propulsivo esticado para o teto reabsorvendo queda limpa.', icon: <Dumbbell size={16} /> },
      { id: 'a8', name: 'Pistol squat', reps: '3x6–8', desc: 'Suspenso na flutuação unilateral estirando o tendão contraia sua tíbia descendo até amassar sua perna mimetizando assentar vertical e suba limpo.', icon: <Dumbbell size={16} /> },
      { id: 'a9', name: 'Afundo', reps: '3x12', desc: 'Sem trancos laterais assente toda a base pesando as lâminas dos perônios até roçar solo para garantir fadigas e rompimentos completos da fáscia lateral.', icon: <Dumbbell size={16} /> },
      { id: 'a10', name: 'Panturrilha', reps: '4x20', desc: 'Dificulte o ângulo num livro groso, exaurindo flexibilidade articular da base metatarsal gerando expansão profunda contínua do tornozelo subindo sem freio e relaxando com os calcanhares pendentes.', icon: <Dumbbell size={16} /> },
    ]
  }
};

export const GYM_WORKOUTS = {
  beginner: {
    title: 'Treino Iniciante',
    icon: Activity,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    border: 'border-emerald-200 dark:border-emerald-800',
    desc: 'Adaptação neural e resistência muscular.',
    rounds: 'Full Body (A/B alternado)',
    exercises: [
      { id: 'gb1', name: 'Agachamento Livre', reps: '3x10–12', desc: 'Apoie a barra firme nos ombros, mantenha pés alinhados, desça o quadril de forma controlada como um assento livre e suba com força.', icon: <Dumbbell size={16} /> },
      { id: 'gb2', name: 'Supino Reto', reps: '3x10–12', desc: 'Deite em banco estável. Desça a barra tracionada até quase tocar o meio central do peitoral e empurre-a de volta.', icon: <Dumbbell size={16} /> },
      { id: 'gb3', name: 'Puxada Frontal', reps: '3x10–12', desc: 'Sente-se bem preso inferior, segure com tração alta aberta esmagando atrás descendo vertical rente queixo focando e contraindo base cônica dorsal.', icon: <Dumbbell size={16} /> },
      { id: 'gb4', name: 'Elevação Lateral', reps: '2x12–15', desc: 'Erga abertamente de modo flertado num voo simulado isométrico leve lateral a partir das pernas até trancar no ângulo das clavículas distantes.', icon: <Dumbbell size={16} /> },
      { id: 'gb5', name: 'Abdominal', reps: '3x15', desc: 'No colchonete comprimido ao solo não dobre flexibilize seu pescoço, exija subida única das escápulas até que as partes da frente queimem com aperto.', icon: <Dumbbell size={16} /> },
      { id: 'gb6', name: 'Leg Press', reps: '3x10–12', desc: 'Sentado com plataforma, libere trava sentindo esmagar o vetor inferior contra quadril de subida em força isocinética antes de explodir para chutar.', icon: <Dumbbell size={16} /> },
      { id: 'gb7', name: 'Supino Inclinado Halter', reps: '3x10–12', desc: 'Sob banco com reclínio de quarenta e cinco graus, lance carga concentradamente alta num abraço concêntrico do feixe oblíquo mantido da cúpula estendida dos braços.', icon: <Dumbbell size={16} /> },
      { id: 'gb8', name: 'Remada Baixa', reps: '3x10–12', desc: 'Travado embaixo na roldana, esmague puxador triângulo ao rumo umbilical e retraia todas escápulas empurrando o torque limpo traseiro do dorso total.', icon: <Dumbbell size={16} /> },
      { id: 'gb9', name: 'Rosca Bíceps', reps: '2x12', desc: 'Na verticalção estrita curve pesos das frontes dos quads em alavanca primária focada subida espiral contra peito superior do biscego braquial fechado.', icon: <Dumbbell size={16} /> },
      { id: 'gb10', name: 'Tríceps Pulley', reps: '2x12', desc: 'Trancando laterais presas firme da bacia e lombar exiba esticada na flexão cotovelo que arria cabo total fadigando espessura tríceprica focadíssima inferiormente nítida.', icon: <Dumbbell size={16} /> },
    ]
  },
  intermediate: {
    title: 'Treino Intermediário',
    icon: Activity,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Hipertrofia consistente.',
    rounds: 'Divisão ABC',
    exercises: [
      { id: 'gi1', name: 'Supino Reto', reps: '4x8–10', desc: 'No equipamento reto, posicione punhos fechados com tensão elástica para mergulho ao peito explodindo isometria final completa dos braços.', icon: <Dumbbell size={16} /> },
      { id: 'gi2', name: 'Supino Inclinado', reps: '3x8–10', desc: 'Posição inclinação de hiper sustentáculo puxe barras contra base clavícular para arrebentar as fibras claviores até fechar superior concentrado ao alto da nuca.', icon: <Dumbbell size={16} /> },
      { id: 'gi3', name: 'Crucifixo', reps: '3x10–12', desc: 'Aberturas abduzidas do peitoral voando em deitação sobre deitar, sentindo alavanca que arrebenta alongamento elástico abrindo até paralelar chão.', icon: <Dumbbell size={16} /> },
      { id: 'gi4', name: 'Tríceps Testa', reps: '3x10', desc: 'Braquial do deito fixo escorra barra z sobre dobra de fronte frontal esticando limpo apenas movimento braquio lateral exigindo pura compressão traseira extensora braço.', icon: <Dumbbell size={16} /> },
      { id: 'gi5', name: 'Tríceps Corda', reps: '3x12', desc: 'Despeje polia trancando postura e quebre a corda dividindo em angulação rasgante triceps isolada ativando cabeças de força longa do ombro colateral.', icon: <Dumbbell size={16} /> },
      { id: 'gi6', name: 'Puxada Frontal', reps: '4x8–10', desc: 'Em cima suspensa estocada do eixo trará a empunhadura espessa até fechar esmagando grande eixo dorsal na vertical sentindo rasgar lateral expansiva completa contraída à clavícula.', icon: <Dumbbell size={16} /> },
      { id: 'gi7', name: 'Remada Curvada', reps: '3x8–10', desc: 'Com barra grossa engate eixo gravitacional frontal mantendo costas blindadas num bloco trator e amasse romboides com retração máxima ao eixo inferior peito do estomago em peso livre rígido do ângulo de pernas base semi-fixa na coluna esticada fadigando ao raso.', icon: <Dumbbell size={16} /> },
      { id: 'gi8', name: 'Remada Baixa', reps: '3x10', desc: 'Trazimento neutro puxe pegador tracionando horizontal sem quebrar estática pélvica trincando esmagar de todo conjunto cônico lombo ao cinto estabilizador focado de grande dorsal.', icon: <Dumbbell size={16} /> },
      { id: 'gi9', name: 'Rosca Direta', reps: '3x10', desc: 'Movimento sagital único braquial engatilha giro radial subida maciça esmagadora para um extremo fechamento isométrico hipertrofiado no pescoço livre solto balanços pendulares para exaurimento do pique principal bicipital natural contínuo reto vertical superior focado contra peitos inferiores.', icon: <Dumbbell size={16} /> },
      { id: 'gi10', name: 'Rosca Alternada', reps: '3x12', desc: 'No livre cambaleio traga peso livre da vertical em rolamento circular concentrato alternado por contração torcional exigente exaustando cada fecho com pico prolongado no pulso contínuo forçando giro longo com retenção temporal.', icon: <Dumbbell size={16} /> },
      { id: 'gi11', name: 'Agachamento', reps: '4x8–10', desc: 'Colar de barra rígida pise forte plantadas sapatilhas abaixe profundo no coxo e eleve alavanca trancada dos feixes musculares hipertrofiando da tíbia contra core pélvico forte espessando quad inferior com esmagamento na cintura base contínua estrita sem roubo na curva coluna flexível cravado ao topo estendido.', icon: <Dumbbell size={16} /> },
      { id: 'gi12', name: 'Leg Press', reps: '3x10', desc: 'Tensão paralela estocada desça no vetor limite e exorte calço calcanhar forte recuo contra a máquina forçando total compressão do extensor natural rasgando joelhos fechados firmemente em quadríceps lateralis profundo engatilhado base larga pesada para frente sem arriar lombar colada cravada nas roldanas massivas focado sem perder tensão final da extensão da mola constante no pino sem solavanco repetição do feixe inferior anterior no ângulo fletado longo na trave principal extrema frontal sem destravo joelho focado central.', icon: <Dumbbell size={16} /> },
      { id: 'gi13', name: 'Cadeira Extensora', reps: '3x12', desc: 'Travado estendido suba de chute contra rolete alavancado parando estrito no pique sentindo esmagar lágrima em patelar e solte num freio negativo engajador.', icon: <Dumbbell size={16} /> },
      { id: 'gi14', name: 'Desenvolvimento', reps: '3x10', desc: 'Sente bem base pesada das orelhas engate tração esticando até centralizar toque vertical do feixe lateral isolado superior trincado total no ombro.', icon: <Dumbbell size={16} /> },
      { id: 'gi15', name: 'Elevação Lateral', reps: '3x12', desc: 'Com postura sem gangorra espirre braço rígido leve curvatura cotovelos para exaurir laterais esticamentos de queima pura até fôlego curto nos trapézios distais.', icon: <Dumbbell size={16} /> },
    ]
  },
  advanced: {
    title: 'Treino Avançado',
    icon: Dumbbell,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Hipertrofia máxima e força.',
    rounds: 'Divisão PPL (Push/Pull/Legs)',
    exercises: [
      { id: 'ga1', name: 'Supino Reto', reps: '4x6–8', desc: 'Realize arqueamento firme das costas alavancando força tratora. Desça amortecendo sobre peitoral e estique explodindo base.', icon: <Dumbbell size={16} /> },
      { id: 'ga2', name: 'Supino Inclinado', reps: '3x8', desc: 'No reclínio execute tensão máxima do alongamento sentindo rompimento frontal torácico espirrando punho na contração final nítida sobre o queixo limpo reto sem oscilação ou quebra balística concentrando tríceps superior focado com amplitude trincante sem largar as cinturas dos escapulares em posição firme presa forte das placas focado cônico no extremo vertical livre de pulso e base cravada de tensão com cadência rítmica respirando no freio contínuo e exaurindo no tempo isométrico.', icon: <Dumbbell size={16} /> },
      { id: 'ga3', name: 'Desenvolvimento', reps: '4x6–8', desc: 'Sente trancando e mande forte estiramento superior isolando tríceps e engajando eixo central da deltoide frontal focado.', icon: <Dumbbell size={16} /> },
      { id: 'ga4', name: 'Elevação Lateral', reps: '3x12', desc: 'Puxadas laterais extremas alinhadas sem repouso subindo peso fadigando lado isolado com cotovelos em quebra pálida sem relaxar trapézio na base.', icon: <Dumbbell size={16} /> },
      { id: 'ga5', name: 'Tríceps Corda', reps: '3x10', desc: 'Abate base puxada cabo exaurindo extensão estrita espalhando nós das pontas pro lado oposto exigindo queima lateral do cotovelo hiperestendido tenso longo extensor colateral livre com trancos do fim.', icon: <Dumbbell size={16} /> },
      { id: 'ga6', name: 'Barra Fixa', reps: '4x6–8', desc: 'Erga seu balanço rígido sentindo esmagar eixo cônico e erguendo queixo num salto isométrico total rasgando expansão tracionadora lombo costas limpo da inércia focado braquio estendido firme na tração extrema alta estática suspensa sem roubo pendular forçando descida pesada e alongada trincada e segura contínua de puxada natural.', icon: <Dumbbell size={16} /> },
      { id: 'ga7', name: 'Remada Curvada', reps: '4x8', desc: 'Ajuste coluna forte travando base e jogue braço ao abdômen em pico esmagado travado retraindo juntas estirando trapézio estrito e descendo rígido longo concentrado para tração intensa de peito contra solo no freio torcendo lateral pura da flexão dorsal sem rebite do lombar para eixo perfeito frontal livre limpo forjado do braço tracionador longo trincado sem relaxar peso base forte nas placas focado total para dentro da cavidade do peito inferior puxando cinto pélvico cravado ao tronco e braquial em chama prolongada sem queda brusca.', icon: <Dumbbell size={16} /> },
      { id: 'ga8', name: 'Pulldown', reps: '3x10', desc: 'Mantenha punhos em barra descendo de altura do cabo num baloiço de braços abertos fixos fadigando lats em extremo balanço focado.', icon: <Dumbbell size={16} /> },
      { id: 'ga9', name: 'Rosca Direta', reps: '3x10', desc: 'Execução cravada pura na flexão com giro forçado, aperte braquial máximo trancando pesada força sem desvio da tração frontal limpa rolando no osso forte focada base livre.', icon: <Dumbbell size={16} /> },
      { id: 'ga10', name: 'Rosca Martelo', reps: '3x12', desc: 'Subida reta pegada vertical de soco travando antebraço do tendão lateral cravado de exaustão espessa até ombro engolido limpo de inércia em controle isométrico.', icon: <Dumbbell size={16} /> },
      { id: 'ga11', name: 'Agachamento', reps: '4x6–8', desc: 'Passagem brutal de rombo inferior engolindo balanço até fundo do limite cravando calcanhar para ejeta massa vertical sem ceder base da tensão pura trincada firme em coxas pesadas.', icon: <Dumbbell size={16} /> },
      { id: 'ga12', name: 'Levantamento Terra', reps: '3x5–6', desc: 'Tração torcional explosiva rala sobre tíbias em engate lombo focado para arranco e trave de coluna final estrita amarrada sem solavanco das juntas tracionando rasgando debaixo rígido total e força contínua sem quebra base fixada dura colada à massa cravando calcanhar estendido sem desestabilização espinhal puxando centro livre engatilhado firme com o bracing estourado focado cravado do calço longo.', icon: <Dumbbell size={16} /> },
      { id: 'ga13', name: 'Leg Press', reps: '3x10', desc: 'No trenó massivo comprima base pesada dos quadris esparramada inferiormente do banco ao pino esticando extremo eixo lateral no patelar sem desencaixe das chapas longas para explosão focada contínua.', icon: <Dumbbell size={16} /> },
      { id: 'ga14', name: 'Mesa Flexora', reps: '3x10', desc: 'Isolamento de trás fletindo rolo nos glúteos e trancando queima do bíceps femural prolongando em cravados dois tempões esmagados descendo lento.', icon: <Dumbbell size={16} /> },
      { id: 'ga15', name: 'Panturrilha', reps: '4x12–15', desc: 'Calços totais descendo ao rasgar ligamentos alongado puxando na exaustão impulsionada superior no travamento focado constante com falhas na contração temporal.', icon: <Dumbbell size={16} /> },
    ]
  }
};

const PHASES_INFO: Record<number, { name: string; focus: string; tip: string; color: string }> = {
  1: { name: 'Despertar', focus: 'Conexão Corpo & Mente', tip: 'Comece devagar. O objetivo hoje é apenas sentir o seu corpo se movimentando.', color: 'from-gd to-gm' },
  2: { name: 'Hábito Doce', focus: 'Consistência Gentil', tip: 'Não se cobre perfeição. O importante é aparecer para você mesmo todos os dias.', color: 'from-gm to-gd' },
  3: { name: 'Fluidez', focus: 'Ritmo & Respiração', tip: 'Tente sincronizar cada movimento com uma respiração profunda e calma.', color: 'from-gd/80 to-gm/80' },
  4: { name: 'Presença', focus: 'Foco no Agora', tip: 'Se a mente divagar, gentilmente traga o foco de volta para a sensação do exercício.', color: 'from-gm/80 to-gd/80' },
  5: { name: 'Fortalecer', focus: 'Resiliência Interna', tip: 'Sinta a força que você já tem. Cada repetição constrói segurança em si mesmo.', color: 'from-gd to-gl' },
  6: { name: 'Energia Vital', focus: 'Disposição & Ânimo', tip: 'Use o exercício como uma ferramenta para renovar sua energia mental.', color: 'from-gl to-gd' },
  7: { name: 'Superação', focus: 'Pequenas Vitórias', tip: 'Celebre o fato de ter começado. Cada fase vencida é um carinho na sua autoestima.', color: 'from-gd to-gm' },
  8: { name: 'Harmonia', focus: 'Equilíbrio Total', tip: 'Corpo e mente trabalham juntos. Sinta essa integração durante o treino.', color: 'from-gm to-gd' },
  9: { name: 'Vigor', focus: 'Confiança Renovada', tip: 'Você está mais forte do que imagina. Deixe essa confiança transbordar para sua vida.', color: 'from-gd/90 to-gl/90' },
  10: { name: 'Plenitude', focus: 'Autocuidado Ativo', tip: 'Treinar é um ato de amor próprio. Aproveite este tempo que é só seu.', color: 'from-gl/90 to-gd/90' },
  11: { name: 'Liberdade', focus: 'Expressão Corporal', tip: 'Sinta a liberdade de se movimentar sem julgamentos. Você é capaz.', color: 'from-gd to-gm' },
  12: { name: 'Estilo de Vida', focus: 'Bem-Estar Eterno', tip: 'Parabéns! O movimento agora faz parte de quem você é. Siga brilhando.', color: 'from-gm to-gd' },
};

const LEVEL_WARMUPS: Record<string, string[]> = {
  beginner: ['Respiração profunda (2 min)', 'Soltar as articulações (1 min)', 'Caminhada calma (2 min)'],
  intermediate: ['Polichinelos lentos (2 min)', 'Rotação de punhos e tornozelos (1 min)', 'Agachamento leve (2 min)'],
  advanced: ['Caminhada com joelhos altos (2 min)', 'Alongamento global (1 min)', 'Movimentos livres (2 min)'],
  superior: ['Rotação de ombros (2 min)', 'Alongamento de peitoral (1 min)', 'Ativação de manguito (2 min)'],
  inferior: ['Agachamento sem peso (2 min)', 'Alongamento de quadril (1 min)', 'Elevação de joelhos (2 min)'],
  fullbody: ['Polichinelos (2 min)', 'Alongamento dinâmico (2 min)', 'Rotação de tronco (1 min)'],
  default: ['Respiração suave (1 min)', 'Alongamento leve (2 min)', 'Soltura articular (2 min)']
};

const COACH_TIPS = {
  beginner: {
    tip: "Foque na execução e resistência inicial. Iniciantes respondem melhor a treinos full body com volume moderado (Schoenfeld, 2016).",
    focus: "Forma & Adaptação",
    color: "text-gd",
    bg: "bg-gp dark:bg-gd/10"
  },
  intermediate: {
    tip: "Aumente o volume progressivamente. Maior volume semanal (~10–20 séries por músculo) gera mais hipertrofia.",
    focus: "Hipertrofia Consistente",
    color: "text-gm",
    bg: "bg-gp dark:bg-gm/10"
  },
  advanced: {
    tip: "Explore técnicas como Drop set e Rest-pause. Intensidade + volume + progressão = hipertrofia máxima.",
    focus: "Performance & Máxima Hipertrofia",
    color: "text-gd dark:text-gl",
    bg: "bg-gp dark:bg-gd/10"
  }
};

export const Treinos = React.memo(({ setActiveTab, setActiveSubTab }: { setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
  const { state, toggleWorkout, setExperienceLevel, setEvolutionPhase, addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, awardXP } = useAppContext();
  const { workoutTimer, updateWorkoutTimer } = useTimerContext();
  const { playSound } = useSoundContext();
  const [workoutType, setWorkoutType] = useState<'casa' | 'academia'>('casa');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderDays, setReminderDays] = useState<number[]>([]);
  const [reminderSaved, setReminderSaved] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('favorites') || '[]'));

  useEffect(() => localStorage.setItem('favorites', JSON.stringify(favorites)), [favorites]);

  const toggleFavorite = (exerciseId: string) => {
    triggerHaptic('light');
    setFavorites(prev => prev.includes(exerciseId) ? prev.filter(id => id !== exerciseId) : [...prev, exerciseId]);
  };

  const shareExercise = (ex: any) => {
    const text = `Confira este exercício: ${ex.name}. ${ex.desc || ''}`;
    if (navigator.share) {
      navigator.share({ title: ex.name, text: text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert('Resumo copiado!');
    }
  };

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showWorkoutSuccess, setShowWorkoutSuccess] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<{ id: string; name: string; reps: string; desc: string; icon: React.ReactNode } | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customExercises, setCustomExercises] = useState<{ name: string; reps: string; desc: string; icon: React.ReactNode; image?: string }[]>([
    { name: '', reps: '', desc: '', icon: <Dumbbell size={16} />, image: '' }
  ]);

  // Workout Tracker State
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [pendingSession, setPendingSession] = useState<WorkoutSession | null>(() => {
    const saved = sessionStorage.getItem('fitness_pendingWorkoutSession');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (activeSession) {
      sessionStorage.setItem('fitness_pendingWorkoutSession', JSON.stringify(activeSession));
      setPendingSession(activeSession);
    }
  }, [activeSession]);

  const [restTimer, setRestTimer] = useState<number>(0);
  const [isResting, setIsResting] = useState(false);
  const restIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const initialLevel = (state.experienceLevel as keyof typeof WORKOUTS) || 'intermediate';
  const [activeWorkout, setActiveWorkout] = useState<string>(initialLevel);

  const [exerciseDb, setExerciseDb] = useState<any[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(false);

  useEffect(() => {
    const fetchDb = async () => {
      setIsLoadingDb(true);
      try {
        const res = await fetch("https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json");
        const data = await res.json();
        setExerciseDb(data);
      } catch (error) {
        console.error("Error fetching exercise DB:", error);
      } finally {
        setIsLoadingDb(false);
      }
    };
    fetchDb();
  }, []);

    const exerciseImagesMemo = useMemo(() => {
    const map = new Map<string, string>();
    if (!exerciseDb || exerciseDb.length === 0) return map;
    Object.values(EXERCISE_MAPPING).forEach(searchKey => {
      const match = exerciseDb.find(ex => ex.name.toLowerCase().includes(searchKey.toLowerCase()));
      if (match && match.images && match.images.length > 0) {
        map.set(searchKey, `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[0]}`);
      }
    });
    return map;
  }, [exerciseDb]);

  const getExerciseImageFromDb = React.useCallback((exerciseName: string) => {
    const searchKey = EXERCISE_MAPPING[exerciseName];
    if (searchKey) {
      return exerciseImagesMemo.get(searchKey) || null;
    }
    return null;
  }, [exerciseImagesMemo]);

  const getOriginalExercise = React.useCallback((exerciseId: string) => {
    // Search in WORKOUTS
    for (const key in WORKOUTS) {
      const ex = WORKOUTS[key as keyof typeof WORKOUTS].exercises.find(e => e.id === exerciseId);
      if (ex) return ex;
    }
    // Search in GYM_WORKOUTS
    for (const key in GYM_WORKOUTS) {
      const ex = GYM_WORKOUTS[key as keyof typeof GYM_WORKOUTS].exercises.find(e => e.id === exerciseId);
      if (ex) return ex;
    }
    // Search in custom workouts
    for (const type in state.customWorkouts) {
      for (const w of state.customWorkouts[type as 'casa' | 'academia']) {
        const ex = w.exercises.find(e => e.id === exerciseId);
        if (ex) return ex;
      }
    }
    return null;
  }, [state.customWorkouts]);

  // Rest Timer Logic
  useEffect(() => {
    if (isResting && restTimer > 0) {
      restIntervalRef.current = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            playSound('UI');
            if (restIntervalRef.current) clearInterval(restIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    }
    return () => {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    };
  }, [isResting, restTimer, playSound]);

  const startWorkout = (workoutData: any) => {
    triggerHaptic('medium');
    playSound('UI');
    const newSession: WorkoutSession = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      workoutTitle: workoutData.title,
      duration: 0,
      totalVolume: 0,
      totalSets: 0,
      exercises: workoutData.exercises.map((ex: any) => ({
        exerciseId: ex.id,
        name: ex.name,
        notes: '',
        sets: [
          { id: `set-${Date.now()}-0`, type: 'N', weight: 0, reps: 0, completed: false }
        ]
      }))
    };
    setActiveSession(newSession);
    updateWorkoutTimer({ time: 0, running: true, isCountdown: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishWorkout = () => {
    if (!activeSession) return;
    triggerHaptic('success');
    playSound('SUCCESS');

    const finalSession = {
      ...activeSession,
      duration: workoutTimer.time
    };

    saveWorkoutSession(finalSession);
    setActiveSession(null);
    sessionStorage.removeItem('fitness_pendingWorkoutSession');
    setPendingSession(null);
    updateWorkoutTimer({ running: false });
    setShowWorkoutSuccess(true);

    // Award extra XP for finishing
    awardXP(100, 'Treino concluído com sucesso!', 'physical');
  };

  const addSet = (exerciseId: string) => {
    if (!activeSession) return;
    triggerHaptic('light');
    playSound('UI');
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const lastSet = exercise.sets[exercise.sets.length - 1];
      exercise.sets.push({
        id: `set-${Date.now()}`,
        type: 'N',
        weight: lastSet?.weight || 0,
        reps: lastSet?.reps || 0,
        completed: false
      });
      setActiveSession(newSession);
    }
  };

  const updateSet = (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const setIndex = exercise.sets.findIndex(s => s.id === setId);
      if (setIndex !== -1) {
        exercise.sets[setIndex] = { ...exercise.sets[setIndex], ...updates };

        // Recalculate volume and sets
        let volume = 0;
        let sets = 0;
        newSession.exercises.forEach(ex => {
          ex.sets.forEach(s => {
            if (s.completed) {
              volume += (s.weight || 0) * (s.reps || 0);
              sets++;
            }
          });
        });
        newSession.totalVolume = volume;
        newSession.totalSets = sets;

        setActiveSession(newSession);
      }
    }
  };

  const toggleSetCompletion = (exerciseId: string, setId: string) => {
    if (!activeSession) return;
    const exercise = activeSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const set = exercise.sets.find(s => s.id === setId);
      if (set) {
        const isNowCompleted = !set.completed;
        if (isNowCompleted) {
          triggerHaptic('success');
          playSound('UI');
        } else {
          triggerHaptic('light');
          playSound('UI');
        }
        updateSet(exerciseId, setId, { completed: isNowCompleted });

        if (isNowCompleted) {
          // Start rest timer
          setRestTimer(restTime);
          setIsResting(true);
        }
      }
    }
  };

  const updateNotes = (exerciseId: string, notes: string) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      exercise.notes = notes;
      setActiveSession(newSession);
    }
  };

  // Sync active workout with state level
  useEffect(() => {
    if (state.experienceLevel && WORKOUTS[state.experienceLevel as keyof typeof WORKOUTS]) {
      setActiveWorkout(state.experienceLevel as keyof typeof WORKOUTS);
    }
  }, [state.experienceLevel]);

  const coachTip = useMemo(() => COACH_TIPS[activeWorkout as keyof typeof COACH_TIPS] || COACH_TIPS.intermediate, [activeWorkout]);

  const restTime = useMemo(() => {
    if (activeWorkout === 'beginner') return 60;
    if (activeWorkout === 'intermediate') return 45;
    return 30;
  }, [activeWorkout]);

  const totalWorkoutsCompleted = useMemo(() => {
    return Object.values(state.workouts || {}).reduce((acc: number, curr: string[]) => acc + (curr.length > 0 ? 1 : 0), 0);
  }, [state.workouts]);

  const showProgressionSuggestion = useMemo(() => {
    if (state.experienceLevel === 'beginner' && totalWorkoutsCompleted >= 10) return true;
    if (state.experienceLevel === 'intermediate' && totalWorkoutsCompleted >= 25) return true;
    return false;
  }, [state.experienceLevel, totalWorkoutsCompleted]);

  const phase = useMemo(() => state.evolutionPhase || 1, [state.evolutionPhase]);
  const currentPhaseInfo = useMemo(() => PHASES_INFO[phase] || PHASES_INFO[1], [phase]);

  const today = useMemo(() => new Date(), []);
  const dayOfWeek = useMemo(() => today.getDay(), [today]);
  const currentWarmup = useMemo(() => LEVEL_WARMUPS[activeWorkout as keyof typeof LEVEL_WARMUPS] || LEVEL_WARMUPS.default, [activeWorkout]);

  const daysInMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
  }, [today, startDate, daysInMonth]);

  const completedExercises = useMemo(() => state.workouts[currentDay] || [], [state.workouts, currentDay]);

  const handleToggleWorkout = React.useCallback((exId: string) => {
    const isDone = completedExercises.includes(exId);
    toggleWorkout(currentDay, exId);
    if (!isDone) {
      triggerHaptic('success');
      playSound('SUCCESS');
      // Reset and start timer for rest/next set tracking
      updateWorkoutTimer({ time: 0, running: true, isCountdown: false });
    }
  }, [completedExercises, toggleWorkout, currentDay, playSound, updateWorkoutTimer]);

  const formatTime = React.useCallback((s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getAnteriorData = React.useCallback((exerciseName: string, setIndex: number) => {
    // Look for the most recent session that included this exercise
    const lastSession = [...state.workoutHistory]
      .reverse()
      .find(session => session.exercises.some(ex => ex.name === exerciseName));

    if (!lastSession) return "---";

    const lastEx = lastSession.exercises.find(ex => ex.name === exerciseName);
    if (!lastEx) return "---";

    // Try to find the same set index, or the last set
    const lastSet = lastEx.sets[setIndex] || lastEx.sets[lastEx.sets.length - 1];
    if (!lastSet) return "---";

    return `${lastSet.weight}kg x ${lastSet.reps}`;
  }, [state.workoutHistory]);

  const workout = useMemo(() => {
    const baseWorkouts = workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS;
    const customOnes = state.customWorkouts?.[workoutType] || [];

    if (activeWorkout in baseWorkouts) {
      return baseWorkouts[activeWorkout as keyof typeof baseWorkouts];
    }

    const custom = customOnes.find(w => w.id === activeWorkout);
    if (custom) {
      return {
        title: custom.title,
        icon: Dumbbell,
        color: 'text-indigo-600 dark:text-indigo-400',
        bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        border: 'border-indigo-200 dark:border-indigo-800',
        desc: 'Série personalizada criada por você.',
        rounds: 'Série Única',
        exercises: custom.exercises
      };
    }

    return workoutType === 'casa' ? WORKOUTS.intermediate : GYM_WORKOUTS.intermediate;
  }, [workoutType, activeWorkout, state.customWorkouts]);

  const [exerciseSuggestions, setExerciseSuggestions] = useState<any[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number | null>(null);

  const handleExerciseNameChange = (idx: number, value: string) => {
    const newExs = [...customExercises];
    newExs[idx].name = value;
    setCustomExercises(newExs);

    if (value.length > 2) {
      // First try to find in local DB
      const localImage = getExerciseImageFromDb(value);
      if (localImage) {
        const updatedExs = [...customExercises];
        updatedExs[idx].image = localImage;
        setCustomExercises(updatedExs);
      }
    }
  };

  const handleAddCustomWorkout = React.useCallback(() => {
    if (!customTitle.trim() || customExercises.some(ex => !ex.name.trim())) {
      return;
    }

    triggerHaptic('success');
    const newWorkout: CustomWorkout = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      exercises: customExercises.map((ex, i) => ({
        ...ex,
        id: `ex-${Date.now()}-${i}`,
        image: ex.image
      }))
    };

    addCustomWorkout(workoutType, newWorkout);
    playSound('SUCCESS');
    setShowCustomModal(false);
    setCustomTitle('');
    setCustomExercises([{ name: '', reps: '', desc: '', icon: <Dumbbell size={16} />, image: '' }]);
    setActiveWorkout(newWorkout.id);
  }, [customTitle, customExercises, addCustomWorkout, workoutType, playSound]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "phys-page space-y-6 sm:space-y-8 min-h-screen",
        activeSession ? "pt-[64px] md:pt-[80px]" : "pt-20 md:pt-28"
      )}
    >
      {/* Progression Suggestion Banner */}
      {showProgressionSuggestion && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.15 }}
          className="bg-gradient-to-r from-gd to-gm rounded-2xl p-4 text-white shadow-lg border border-white/20 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Target size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Pronto para o próximo nível?</p>
                <p className="text-[10px] opacity-80">Você já completou {totalWorkoutsCompleted} treinos! Que tal mudar para o nível {state.experienceLevel === 'beginner' ? 'Intermediário' : 'Avançado'}?</p>
              </div>
            </div>
            <button
              onClick={() => {
                playSound('SUCCESS');
                setExperienceLevel(state.experienceLevel === 'beginner' ? 'intermediate' : 'advanced');
              }}
              className="bg-white text-gd px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-opacity-90 transition-all shrink-0"
            >
              Subir de Nível
            </button>
          </div>
        </motion.div>
      )}

      {/* Workout Type Selector */}
      {!activeSession && (
        <div className="bg-gp dark:bg-gd/10 border border-gd/20 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <Info className="text-gd shrink-0 mt-0.5" size={20} />
          <p className="text-xs text-gd/80 leading-relaxed">
            <strong>Aviso:</strong> Os exercícios e séries presentes neste aplicativo são apenas sugestões. Consulte sempre um profissional especializado antes de iniciar qualquer atividade. O uso deste aplicativo não garante resultados, como ganho de massa muscular ou perda de peso.
          </p>
        </div>
      )}
      {!activeSession && (
        <div className="relative grid grid-cols-2 bg-cd/40 dark:bg-black/20 p-1.5 rounded-2xl border border-white/20 dark:border-white/5 shadow-inner gap-1 overflow-hidden">
          {/* Sliding animated pill */}
          {workoutType === 'casa' && (
            <motion.div
              layoutId="workout-type-pill"
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] bg-gd rounded-[14px] shadow-lg"
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            />
          )}
          {workoutType === 'academia' && (
            <motion.div
              layoutId="workout-type-pill"
              className="absolute top-1.5 bottom-1.5 right-1.5 w-[calc(50%-6px)] bg-gd rounded-[14px] shadow-lg"
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            />
          )}

          {/* Casa button */}
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('casa');
              setActiveWorkout('intermediate');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3 py-3.5 sm:py-4 px-3 rounded-[14px] transition-colors duration-300"
          >
            <div className={cn(
              "flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all duration-300",
              workoutType === 'casa'
                ? "bg-white/20 text-white"
                : "bg-black/5 dark:bg-white/8 text-gr"
            )}>
              <Activity size={20} />
            </div>
            <div className="flex flex-col items-start min-w-0">
              <span className={cn(
                "text-[13px] sm:text-sm font-black leading-tight transition-colors duration-300",
                workoutType === 'casa' ? "text-white" : "text-dk dark:text-white/60"
              )}>
                Em Casa
              </span>
              <span className={cn(
                "text-[10px] font-medium leading-tight hidden sm:block transition-colors duration-300",
                workoutType === 'casa' ? "text-white/70" : "text-gr"
              )}>
                Sem equipamentos
              </span>
            </div>
          </button>

          {/* Academia button */}
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('academia');
              setActiveWorkout('beginner');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3 py-3.5 sm:py-4 px-3 rounded-[14px] transition-colors duration-300"
          >
            <div className={cn(
              "flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all duration-300",
              workoutType === 'academia'
                ? "bg-white/20 text-white"
                : "bg-black/5 dark:bg-white/8 text-gr"
            )}>
              <Dumbbell size={20} />
            </div>
            <div className="flex flex-col items-start min-w-0">
              <span className={cn(
                "text-[13px] sm:text-sm font-black leading-tight transition-colors duration-300",
                workoutType === 'academia' ? "text-white" : "text-dk dark:text-white/60"
              )}>
                Academia
              </span>
              <span className={cn(
                "text-[10px] font-medium leading-tight hidden sm:block transition-colors duration-300",
                workoutType === 'academia' ? "text-white/70" : "text-gr"
              )}>
                Com equipamentos
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Top Section: Evolution & Level/Timer */}
      {!activeSession && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* New: Quick Link to Desafios & Reminder */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a href="#desafios-section" className="group relative rounded-2xl p-5 sm:p-6 shadow-lg border border-gm/30 flex items-center justify-between overflow-hidden hover:shadow-2xl hover:scale-[1.01] transition-all duration-300 bg-dk dark:bg-white/5">
              {/* Glows */}
              <div className="absolute inset-0 bg-gradient-to-br from-gm/20 via-transparent to-gd/10 pointer-events-none" />
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-gm/10 blur-2xl pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-gm/20 p-1.5 rounded-lg border border-gm/30">
                    <Target size={12} className="text-gm" />
                  </div>
                  <span className="text-[10px] font-black text-gm uppercase tracking-[3px]">Missões</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight">Desafios Diários</h3>
                <p className="text-xs text-white/50 mt-1 flex items-center gap-1.5">
                  <Zap size={10} className="text-gm" />
                  Complete e ganhe XP extra
                </p>
              </div>
              <div className="relative z-10">
                <div className="bg-gm/20 border border-gm/30 p-3 rounded-2xl group-hover:bg-gm/30 group-hover:border-gm/50 transition-all group-hover:scale-110 duration-300">
                  <ChevronRight size={22} className="text-gm" />
                </div>
              </div>
            </a>

            <button
              onClick={() => { playSound('UI'); setActiveSubTab('treinos-personalizados'); setActiveTab('calendario'); }}
              className="group relative rounded-2xl p-5 sm:p-6 shadow-lg border flex items-center justify-between overflow-hidden hover:shadow-2xl hover:scale-[1.01] transition-all duration-300 text-left bg-dk dark:bg-white/5 border-white/10 dark:border-white/10"
            >
              {/* Subtle radial glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-gd/20 via-transparent to-gm/10 pointer-events-none" />
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-gd/10 blur-2xl pointer-events-none" />
              <div className="absolute -left-4 -top-4 w-20 h-20 rounded-full bg-gm/10 blur-xl pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-gd/20 p-1.5 rounded-lg border border-gd/30">
                    <ClipboardList size={12} className="text-gd" />
                  </div>
                  <span className="text-[10px] font-black text-gd uppercase tracking-[3px]">Rastreio</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight">Meus Treinos</h3>
                <p className="text-xs text-white/50 mt-1 flex items-center gap-1.5">
                  <Activity size={10} className="text-gd" />
                  Histórico e agenda de sessões
                </p>
              </div>
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <div className="bg-gd/20 border border-gd/30 p-3 rounded-2xl group-hover:bg-gd/30 group-hover:border-gd/50 transition-all group-hover:scale-110 duration-300">
                  <ArrowRight size={22} className="text-gd" />
                </div>
              </div>
            </button>
          </div>

          {/* Left: Evolution Phase */}
          <div className={cn(glassCardClass, "p-5 sm:p-6 h-fit relative overflow-hidden")}>
            {/* Decorative top stripe */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${currentPhaseInfo.color} opacity-80`} />
            <CardGlow />
            <div className="relative z-10">
              <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-5 sm:mb-6 flex items-center gap-2 text-gd">
                <Activity size={14} /> ✦ {workoutType === 'academia' ? 'Jornada de Força' : 'Jornada de Bem-Estar'}
              </div>

              <div className="space-y-4">
                {/* Phase header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg bg-gradient-to-br text-white shrink-0",
                      currentPhaseInfo.color
                    )}>
                      {phase}
                    </div>
                    <div>
                      <p className="text-xl font-black text-dk dark:text-white leading-tight">{currentPhaseInfo.name}</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gd mt-0.5">Foco: {currentPhaseInfo.focus}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { playSound('UI'); setEvolutionPhase(Math.max(1, phase - 1)); }}
                      className="w-9 h-9 flex items-center justify-center border rounded-xl transition-all font-bold text-sm bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-dk dark:text-white hover:bg-black/10 dark:hover:bg-white/10"
                    >−</button>
                    <button
                      onClick={() => { playSound('UI'); setEvolutionPhase(Math.min(12, phase + 1)); }}
                      className="w-9 h-9 flex items-center justify-center rounded-xl transition-all font-bold text-sm shadow-sm text-white bg-gd hover:opacity-80"
                    >+</button>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gr mb-2">
                    <span>Caminho Percorrido</span>
                    <span className="text-gd">{Math.round((phase / 12) * 100)}%</span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden bg-black/5 dark:bg-white/8">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(phase / 12) * 100}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${currentPhaseInfo.color}`}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[9px] text-gr">Fase 1</span>
                    <span className="text-[9px] text-gr">Fase 12</span>
                  </div>
                </div>

                {/* Tip */}
                <div className="rounded-2xl p-4 border border-black/5 dark:border-white/8 bg-black/3 dark:bg-white/3">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="p-1.5 rounded-lg bg-gd/15 text-gd">
                      <Heart size={14} />
                    </div>
                    <h4 className="text-xs font-black text-dk dark:text-white">Dica para o Coração & Mente</h4>
                  </div>
                  <p className="text-[11px] leading-relaxed text-gr dark:text-white/60">{currentPhaseInfo.tip}</p>
                </div>

                {/* Warmup */}
                <div className="rounded-2xl p-4 border border-black/5 dark:border-white/8 bg-black/3 dark:bg-white/3">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-1.5 rounded-lg bg-gd/15 text-gd">
                      <RotateCcw size={14} />
                    </div>
                    <h4 className="text-xs font-black text-dk dark:text-white">Para Começar Bem</h4>
                  </div>
                  <ul className="space-y-2">
                    {currentWarmup.map((item, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-[11px] text-gr dark:text-white/60">
                        <div className="w-1.5 h-1.5 rounded-full bg-gd shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Coach Tip */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("rounded-2xl p-4 border transition-all duration-500", coachTip.bg, "border-white/10")}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className={cn("p-2 rounded-xl bg-white/40 dark:bg-black/20", coachTip.color)}>
                      <Target size={16} />
                    </div>
                    <div>
                      <h4 className={cn("text-[10px] font-black uppercase tracking-widest", coachTip.color)}>Dica do Treinador</h4>
                      <p className="text-[9px] font-bold opacity-60 uppercase tracking-wider">{coachTip.focus}</p>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-dk dark:text-white/75 italic">"{coachTip.tip}"</p>
                </motion.div>
              </div>

              <p className="text-[9px] text-gr/60 mt-5 italic text-center">
                Respeite o seu tempo. O bem-estar é uma jornada, não uma corrida.
              </p>
            </div>
          </div>

          {/* Right: Level Experience & Timer */}
          <div className="space-y-4 sm:space-y-6">
            <div className={cn(glassCardClass, "p-5 sm:p-6")}>
              <CardGlow />
              <div className="relative z-10">
                <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-5 flex items-center gap-2 text-gd">
                  <Dumbbell size={14} /> ✦ Série de Treinos
                </div>
                <div className="flex flex-col gap-3">
                  {(Object.keys(workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS) as Array<keyof typeof WORKOUTS>).map((key, idx) => {
                    const w = workoutType === 'casa' ? WORKOUTS[key] : GYM_WORKOUTS[key];
                    const WIcon = w.icon;
                    const isActive = activeWorkout === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          playSound('UI');
                          setExperienceLevel(key);
                          setActiveWorkout(key);
                        }}
                        className={cn(
                          "relative flex items-center gap-4 px-4 py-4 rounded-2xl font-bold transition-all duration-300 text-left border overflow-hidden group",
                          isActive
                            ? `${w.bg} ${w.border} shadow-lg scale-[1.01]`
                            : "bg-black/3 dark:bg-white/3 border-white/10 hover:border-white/20 hover:bg-black/5 dark:hover:bg-white/5"
                        )}
                      >
                        {/* Active shimmer overlay */}
                        {isActive && (
                          <div className="absolute inset-0 bg-gradient-to-r from-white/15 via-white/5 to-transparent pointer-events-none" />
                        )}
                        {/* Left: Numbered badge */}
                        <div className={cn(
                          "relative z-10 flex items-center justify-center w-8 h-8 rounded-xl text-sm font-black shrink-0 transition-all duration-300 border",
                          isActive
                            ? "text-white border-white/30 bg-white/20"
                            : "bg-black/5 dark:bg-white/8 border-black/5 dark:border-white/10 text-gr"
                        )}>
                          {idx + 1}
                        </div>
                        {/* Middle: Icon + Text */}
                        <div className="relative z-10 flex items-center gap-3 flex-1 min-w-0">
                          <div className={cn(
                            "flex items-center justify-center w-11 h-11 rounded-2xl shrink-0 transition-all duration-300 shadow-sm",
                            isActive ? "bg-white/25 shadow-md" : "bg-black/5 dark:bg-white/5"
                          )}>
                            <WIcon size={22} className={isActive ? w.color : "text-gr"} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={cn(
                              "text-sm font-black leading-tight transition-colors duration-300",
                              isActive ? w.color : "text-dk dark:text-white/80"
                            )}>{w.title}</div>
                            <div className={cn(
                              "text-[10px] font-semibold mt-0.5 leading-tight truncate transition-colors duration-300",
                              isActive ? w.color + " opacity-60" : "text-gr"
                            )}>{w.rounds}</div>
                          </div>
                        </div>
                        {/* Right: check or arrow */}
                        <div className="relative z-10 shrink-0">
                          {isActive ? (
                            <CheckCircle2 size={20} className={cn(w.color, "drop-shadow-sm")} />
                          ) : (
                            <ChevronRight size={16} className="text-gr/40 group-hover:text-gr transition-colors" />
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {/* Custom Workouts */}
                  {(state.customWorkouts?.[workoutType] || []).map((w) => {
                    const isActive = activeWorkout === w.id;
                    return (
                      <div key={w.id} className="relative group/custom">
                        <button
                          onClick={() => {
                            playSound('UI');
                            setActiveWorkout(w.id);
                          }}
                          className={cn(
                            "w-full relative flex items-center gap-4 px-4 py-4 rounded-2xl font-bold transition-all duration-300 text-left border overflow-hidden",
                            isActive
                              ? "bg-gd/10 border-gd/30 shadow-lg scale-[1.01]"
                              : "bg-black/3 dark:bg-white/3 border-white/10 hover:border-white/20"
                          )}
                        >
                          {isActive && <div className="absolute inset-0 bg-gradient-to-r from-gd/10 to-transparent pointer-events-none" />}
                          <div className={cn(
                            "flex items-center justify-center w-11 h-11 rounded-2xl shrink-0 transition-all duration-300 shadow-sm",
                            isActive ? "bg-gd/20 shadow-md" : "bg-black/5 dark:bg-white/5"
                          )}>
                            <Dumbbell size={22} className={isActive ? "text-gd" : "text-gr"} />
                          </div>
                          <div className="relative z-10 flex-1 min-w-0">
                            <div className={cn("text-sm font-black leading-tight transition-colors", isActive ? "text-gd" : "text-dk dark:text-white/80")}>{w.title}</div>
                            <div className="text-[10px] text-gr font-semibold mt-0.5">Série Personalizada</div>
                          </div>
                          {isActive
                            ? <CheckCircle2 size={20} className="relative z-10 text-gd shrink-0 drop-shadow-sm" />
                            : <ChevronRight size={16} className="text-gr/40" />}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playSound('UI');
                            deleteCustomWorkout(workoutType, w.id);
                            if (activeWorkout === w.id) setActiveWorkout('intermediate');
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-red-500 opacity-0 group-hover/custom:opacity-100 transition-opacity z-20"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => {
                      playSound('UI');
                      setShowCustomModal(true);
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-black border-2 border-dashed border-gd/30 text-gd hover:bg-gd/5 hover:border-gd/50 transition-all duration-200 mt-1"
                  >
                    <Plus size={18} />
                    <span className="text-sm">Criar Série Personalizada</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Workout Tracker View */}
      {activeSession && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Top Status Bar */}
          <div className="sticky top-[64px] md:top-[80px] z-40 bg-white/80 dark:bg-black/80 backdrop-blur-2xl border-b border-black/5 dark:border-white/10 p-5 sm:p-6 rounded-b-3xl flex flex-col gap-5 shadow-[0_4px_30px_rgba(0,0,0,0.03)] transition-all duration-300">
            {/* Top Row: Back, Title, Finish */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSound('UI');
                    setShowCancelModal(true);
                  }}
                  className="w-11 h-11 flex items-center justify-center bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors shrink-0 border border-transparent hover:border-black/10 dark:hover:border-white/10"
                  aria-label="Voltar e Cancelar Treino"
                >
                  <ChevronLeft size={24} className="text-dk dark:text-white" />
                </button>
                <div className="flex flex-col">
                  <h2 className="text-base sm:text-lg font-black text-dk dark:text-white leading-tight truncate max-w-[150px] sm:max-w-[300px]">
                    {workoutType === 'academia' ? 'Treino na Academia' : 'Treino em Casa'}
                  </h2>
                  <p className="text-xs sm:text-sm text-gr dark:text-gray-400 font-medium truncate max-w-[150px] sm:max-w-[300px] mt-0.5">
                    {activeSession.workoutTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={finishWorkout}
                className="bg-gd hover:bg-gm text-white px-5 sm:px-6 py-3 rounded-xl font-black text-sm sm:text-base shadow-lg shadow-gd/30 transition-all flex items-center gap-2.5 shrink-0"
              >
                <Save size={18} />
                <span className="hidden sm:inline">Finalizar Treino</span>
              </button>
            </div>

            {/* Stats Row */}
            <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-[20px] p-4 sm:p-5">
              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr uppercase tracking-widest mb-1.5">
                  <Timer size={14} className="text-gd" />
                  <span>Duração</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-gd tabular-nums leading-none">
                  {formatTime(workoutTimer.time)}
                </span>
              </div>

              <div className="w-px h-10 bg-black/10 dark:bg-white/10 mx-2"></div>

              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr uppercase tracking-widest mb-1.5">
                  <Weight size={14} className="text-gm" />
                  <span>Volume</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-dk dark:text-white tabular-nums leading-none">
                  {activeSession.totalVolume} <span className="text-xs sm:text-sm text-gr dark:text-gray-500 font-bold">kg</span>
                </span>
              </div>

              <div className="w-px h-10 bg-black/10 dark:bg-white/10 mx-2"></div>

              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr uppercase tracking-widest mb-1.5">
                  <ListChecks size={14} className="text-gl font-black" />
                  <span>Séries</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-dk dark:text-white tabular-nums leading-none">
                  {activeSession.totalSets}
                </span>
              </div>
            </div>

            {/* Timer Control */}
            <div className="bg-sb rounded-[32px] p-4 sm:p-6 shadow-xl border border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gd/10 flex items-center justify-center text-gd shrink-0">
                  <Timer size={20} className={isResting ? "animate-pulse" : ""} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-dk dark:text-white truncate">Timer de Descanso</h3>
                  <p className="text-[10px] sm:text-xs text-gr dark:text-gray-400 truncate">Entre exercícios e séries</p>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-2 sm:gap-6">
                <div className="flex items-center gap-1 sm:gap-3">
                  <button
                    onClick={() => { playSound('UI'); setRestTimer(Math.max(0, restTimer - 15)); }}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-dk dark:text-white shrink-0"
                  >
                    <Minus size={16} />
                  </button>
                  <div className="text-2xl sm:text-3xl font-black font-mono w-16 sm:w-24 text-center tabular-nums text-gd shrink-0">
                    {formatTime(restTimer)}
                  </div>
                  <button
                    onClick={() => { playSound('UI'); setRestTimer(restTimer + 15); }}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-dk dark:text-white shrink-0"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  onClick={() => {
                    playSound('UI');
                    if (isResting) {
                      setIsResting(false);
                    } else {
                      if (restTimer === 0) setRestTimer(restTime);
                      setIsResting(true);
                    }
                  }}
                  className={cn(
                    "px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 min-w-[90px] sm:min-w-[120px] justify-center shrink-0",
                    isResting
                      ? "bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20"
                      : "bg-gd hover:bg-gm text-white shadow-lg shadow-gd/20"
                  )}
                >
                  {isResting ? <Square size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
                  {isResting ? 'Parar' : 'Iniciar'}
                </button>
              </div>
            </div>
          </div>

          {/* Exercise List for Tracker */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
            {activeSession.exercises.map((ex) => {
              const exerciseImage = getExerciseImageFromDb(ex.name);
              return (
                <motion.div
                  key={ex.exerciseId}
                  initial={{ opacity: 1, scale: 1 }}
                  animate={{
                    opacity: ex.sets.every(s => s.completed) ? 0.8 : 1,
                    scale: ex.sets.every(s => s.completed) ? 0.98 : 1
                  }}
                  className={cn(glassCardClass, "p-4 sm:p-6 space-y-6 relative overflow-hidden")}
                >
                  {/* Exercise Header */}
                  <div className="flex items-start gap-4">
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-black/5 dark:border-white/10 shrink-0 bg-black/5 dark:bg-white/5 flex items-center justify-center cursor-pointer"
                      onClick={() => {
                        playSound('UI');
                        const originalEx = getOriginalExercise(ex.exerciseId);
                        setSelectedExercise({
                          id: ex.exerciseId,
                          name: ex.name,
                          reps: originalEx?.reps || '',
                          desc: originalEx?.desc || '',
                          icon: originalEx?.icon || <Dumbbell size={16} />
                        });
                      }}
                    >
                      {ex.image || exerciseImage ? (
                        <img
                          src={ex.image || exerciseImage || ''}
                          alt={ex.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full bg-cd text-grl text-[10px] p-1 text-center">
                          <ImageOff size={20} />
                          <span>Sem imagem</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg sm:text-xl font-black text-gd truncate">{ex.name}</h3>
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleFavorite(ex.exerciseId)} className={cn("p-2 rounded-full transition-colors", favorites.includes(ex.exerciseId) ? "text-rose-500" : "text-gr dark:text-gray-400 hover:text-rose-500")}>
                            <Heart size={20} className={favorites.includes(ex.exerciseId) ? "fill-current" : ""} />
                          </button>
                          <button onClick={() => shareExercise(ex)} className="p-2 rounded-full text-gr dark:text-gray-400 hover:text-sky-500 transition-colors">
                            <Share2 size={20} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2.5 text-gr dark:text-gray-400 bg-black/5 dark:bg-white/5 px-3.5 py-2.5 rounded-xl transition-all focus-within:bg-black/10 dark:focus-within:bg-white/10 focus-within:ring-2 focus-within:ring-gd/30 border border-transparent">
                        <MessageSquare size={16} className="shrink-0" />
                        <input
                          type="text"
                          placeholder="RPE alvo, ajuste na máquina..."
                          value={ex.notes}
                          onChange={(e) => updateNotes(ex.exerciseId, e.target.value)}
                          className="bg-transparent border-none focus:ring-0 p-0 text-xs sm:text-sm w-full placeholder:text-gr/50 outline-none font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Series List */}
                  <div className="space-y-2 mt-4">
                    {/* Header */}
                    <div className="flex items-center text-[10px] font-bold text-gr dark:text-gray-400 uppercase tracking-widest px-1 mb-2">
                      <div className="w-6 sm:w-8 text-center shrink-0">Série</div>
                      <div className="flex-1 min-w-0 hidden sm:block px-2">Anterior</div>
                      <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0">KG</div>
                      <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0">Reps</div>
                      <div className="w-10 sm:w-12 text-center shrink-0">PSE</div>
                      <div className="w-8 sm:w-12 text-center shrink-0"><ListChecks size={16} className="mx-auto" /></div>
                    </div>
                    {/* Rows */}
                    {ex.sets.map((set, idx) => (
                      <motion.div
                        key={set.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={cn(
                          "flex items-center p-1.5 sm:p-2 rounded-xl transition-all duration-300",
                          set.completed ? "bg-gd/10 dark:bg-gd/20" : "bg-black/5 dark:bg-white/5"
                        )}
                      >
                        <div className="w-6 sm:w-8 text-center font-black text-sm text-dk dark:text-white shrink-0">
                          {set.type === 'W' ? 'W' : idx + 1}
                        </div>
                        <div className="flex-1 min-w-0 hidden sm:flex flex-col justify-center px-2">
                          <span className="text-[10px] sm:text-xs text-gr dark:text-gray-400 font-medium truncate block">
                            {getAnteriorData(ex.name, idx) || '-'}
                          </span>
                        </div>
                        <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0 px-1">
                          <input
                            type="number"
                            placeholder="0"
                            value={set.weight || ''}
                            onChange={(e) => updateSet(ex.exerciseId, set.id, { weight: parseFloat(e.target.value) || 0 })}
                            className="w-full min-w-[40px] bg-white dark:bg-black/40 border border-black/5 dark:border-white/5 rounded-xl p-2 sm:p-2.5 text-center text-sm font-black text-dk dark:text-white focus:ring-2 focus:ring-gd outline-none shadow-sm transition-all placeholder:text-black/20 dark:placeholder:text-white/20"
                          />
                        </div>
                        <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0 px-1">
                          <input
                            type="number"
                            placeholder="0"
                            value={set.reps || ''}
                            onChange={(e) => updateSet(ex.exerciseId, set.id, { reps: parseInt(e.target.value) || 0 })}
                            className="w-full min-w-[40px] bg-white dark:bg-black/40 border border-black/5 dark:border-white/5 rounded-xl p-2 sm:p-2.5 text-center text-sm font-black text-dk dark:text-white focus:ring-2 focus:ring-gd outline-none shadow-sm transition-all placeholder:text-black/20 dark:placeholder:text-white/20"
                          />
                        </div>
                        <div className="w-10 sm:w-12 text-center shrink-0 px-1">
                          <button
                            onClick={() => {
                              const nextRpe = ((set.rpe || 0) % 10) + 1;
                              updateSet(ex.exerciseId, set.id, { rpe: nextRpe });
                            }}
                            className="w-full bg-white dark:bg-black/40 border border-white/20 dark:border-white/10 rounded-lg py-1.5 text-[10px] font-black text-gr dark:text-gray-400 hover:text-gd transition-colors"
                          >
                            {set.rpe || 'PSE'}
                          </button>
                        </div>
                        <div className="w-8 sm:w-12 flex justify-center shrink-0">
                          <button
                            onClick={() => toggleSetCompletion(ex.exerciseId, set.id)}
                            className={cn(
                              "w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all border",
                              set.completed
                                ? "bg-gd border-gd text-white shadow-lg shadow-gd/30 scale-105"
                                : "bg-sb dark:bg-black/40 border-black/10 dark:border-white/10 text-grl hover:border-gd/50 hover:text-gd"
                            )}
                          >
                            <motion.div
                              initial={false}
                              animate={{ scale: set.completed ? [1, 1.2, 1] : 1 }}
                              transition={{ duration: 0.15 }}
                            >
                              <CheckCircle2 size={16} className={set.completed ? "fill-current" : ""} />
                            </motion.div>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Add Set Button */}
                  <button
                    onClick={() => addSet(ex.exerciseId)}
                    className="w-full py-3.5 sm:py-4 mt-2 rounded-2xl border-2 border-dashed border-black/10 dark:border-white/10 text-gr dark:text-gray-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-black/5 dark:hover:bg-white/5 hover:border-gd/50 hover:text-gd transition-all"
                  >
                    <PlusCircle size={16} />
                    Adicionar Série
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Cancel Workout Button */}
          <button
            onClick={() => {
              playSound('UI');
              setShowCancelModal(true);
            }}
            className="w-full py-4 rounded-2xl font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all text-sm"
          >
            Cancelar Treino
          </button>
        </motion.div>
      )}

      {/* Workout List Section */}
      {!activeSession && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-4 sm:space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWorkout}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.15 }}
                className={cn(glassCardClass, "relative overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}
              >
                {/* Top accent stripe */}
                <div className={cn("absolute top-0 left-0 right-0 h-1", workout.bg || "bg-gd/30")} />
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={cn("w-7 h-7 rounded-xl flex items-center justify-center shrink-0", workout.bg || "bg-gd/10")}>
                          <Dumbbell size={14} className={workout.color || "text-gd"} />
                        </div>
                        <span className={cn("text-[9px] font-black uppercase tracking-[2px]", workout.color || "text-gd")}>Série Ativa</span>
                      </div>
                      <h3 className="text-xl font-black text-dk dark:text-white leading-tight">
                        {workout.title}
                      </h3>
                      <p className="text-[11px] mt-1 text-gr dark:text-white/50 leading-relaxed">{workout.desc}</p>
                      <span className={cn("inline-flex mt-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full", workout.bg, workout.color)}>
                        {workout.rounds}
                      </span>
                    </div>
                    <button
                      onClick={() => startWorkout(workout)}
                      className="shrink-0 flex flex-col items-center gap-1.5 bg-gd hover:opacity-90 text-white px-5 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-wider shadow-lg shadow-gd/25 transition-all hover:scale-105 active:scale-95"
                    >
                      <Play size={18} fill="currentColor" />
                      Iniciar
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Resume Session Card */}
            {pendingSession && !activeSession && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(glassCardClass, "p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5 relative overflow-hidden")}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-gd/5 to-transparent pointer-events-none" />
                <div className="relative z-10 text-center sm:text-left">
                  <h4 className="text-sm sm:text-base font-black text-gd flex items-center justify-center sm:justify-start gap-2">
                    <Timer size={16} />
                    Treino em Andamento
                  </h4>
                  <p className="text-xs sm:text-sm text-gr dark:text-gray-400 mt-1 font-medium">Você tem as séries de <strong>{pendingSession.workoutTitle}</strong> salvas. O que deseja fazer?</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto relative z-10">
                  <button
                    onClick={() => {
                      playSound('UI');
                      sessionStorage.removeItem('fitness_pendingWorkoutSession');
                      setPendingSession(null);
                      updateWorkoutTimer({ running: false, time: 0 });
                    }}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-2xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    Descartar
                  </button>
                  <button
                    onClick={() => {
                      playSound('UI');
                      setActiveSession(pendingSession);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-2xl text-xs font-black bg-gd text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm flex items-center justify-center gap-2"
                  >
                    <Play fill="currentColor" size={14} />
                    Retomar
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      <Desafios />

      {/* Exercise Detail Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {selectedExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={cn(glassCardClass, "overflow-hidden w-full max-w-lg shadow-2xl")}
            >
              <div className="relative h-64 sm:h-80 w-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                {getExerciseImageFromDb(selectedExercise.name) ? (
                  <img
                    src={getExerciseImageFromDb(selectedExercise.name) || ''}
                    alt={selectedExercise.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center w-full h-full bg-cd text-grl text-sm p-4 text-center">
                    <ImageOff size={48} />
                    <span>Sem imagem</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <button
                  onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                  className="absolute top-4 right-4 p-2 bg-black/30 backdrop-blur-md text-white rounded-full border border-white/20 hover:bg-black/50 transition-all"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-gd text-white text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest shadow-lg">
                      {selectedExercise.reps}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">
                    {selectedExercise.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-[2px] text-gd">Instruções de Execução</h4>
                  <p className="text-sm sm:text-base text-gr dark:text-gray-300 leading-relaxed">
                    {selectedExercise.desc}
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {!activeSession && (
                    <button
                      onClick={() => {
                        playSound('SUCCESS');
                        handleToggleWorkout(selectedExercise.id);
                        setSelectedExercise(null);
                      }}
                      className={cn(
                        "w-full py-4 rounded-2xl font-black transition-all shadow-lg flex items-center justify-center gap-3 text-base",
                        completedExercises.includes(selectedExercise.id)
                           ? "bg-gp dark:bg-white/10 text-grl dark:text-white/50"
                          : "bg-gd hover:bg-gm text-white"
                      )}
                    >
                      {completedExercises.includes(selectedExercise.id) ? (
                        <>
                          <RotateCcw size={20} />
                          Refazer Exercício
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={20} />
                          Concluir Exercício
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                    className="w-full py-4 rounded-2xl font-bold text-gr dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-all text-sm"
                  >
                    Voltar para a Série
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
        </AnimatePresence>,
        document.body
      )}

      {/* Custom Workout Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCustomModal && (
            <motion.div
              key="custom-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[2999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowCustomModal(false);
              }}
            >
              <motion.div
                key="custom-modal-content"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className={cn(glassCardClass, "p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto relative z-[3000]")}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-dk dark:text-white flex items-center gap-2">
                    <Plus className="text-gd" size={24} />
                    Nova Série Personalizada
                  </h3>
                  <button
                    onClick={() => { playSound('UI'); setShowCustomModal(false); }}
                    className="p-2 text-gr hover:bg-cr dark:hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-dk dark:text-white mb-2 uppercase tracking-wider">Título da Série</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Ex: Treino de Feriado"
                      className="w-full bg-cr dark:bg-white/5 border border-cd dark:border-white/10 rounded-xl p-3 text-sm font-bold text-dk dark:text-white focus:outline-none focus:border-gd transition-colors"
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-dk dark:text-white uppercase tracking-wider">Exercícios</label>
                    {customExercises.map((ex, idx) => (
                      <div key={idx} className="p-4 rounded-2xl border border-gd/10 bg-gd/5 space-y-3 relative">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="Nome do exercício"
                              value={ex.name}
                              onChange={(e) => handleExerciseNameChange(idx, e.target.value)}
                              className="bg-sb dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold w-full"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Repetições (ex: 12x ou 30s)"
                            value={ex.reps}
                            onChange={(e) => {
                              const newExs = [...customExercises];
                              newExs[idx].reps = e.target.value;
                              setCustomExercises(newExs);
                            }}
                            className="bg-sb dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold"
                          />
                        </div>
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <input
                              type="text"
                              placeholder="URL da imagem (opcional)"
                              value={ex.image || ''}
                              onChange={(e) => {
                                const newExs = [...customExercises];
                                newExs[idx].image = e.target.value;
                                setCustomExercises(newExs);
                              }}
                              className="w-full bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs"
                            />
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-white dark:bg-black/20 border border-cd dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                            {ex.image || getExerciseImageFromDb(ex.name) ? (
                              <img src={ex.image || getExerciseImageFromDb(ex.name) || ''} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <ImageOff size={16} className="text-gr/30" />
                            )}
                          </div>
                        </div>
                        <input
                          type="text"
                          placeholder="Breve descrição ou dica"
                          value={ex.desc}
                          onChange={(e) => {
                            const newExs = [...customExercises];
                            newExs[idx].desc = e.target.value;
                            setCustomExercises(newExs);
                          }}
                          className="w-full bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs"
                        />
                        {customExercises.length > 1 && (
                          <button
                            onClick={() => {
                              playSound('UI');
                              setCustomExercises(customExercises.filter((_, i) => i !== idx));
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    ))}

                    <button
                      onClick={() => {
                        playSound('UI');
                        setCustomExercises([...customExercises, { name: '', reps: '', desc: '', icon: <Dumbbell size={16} /> }]);
                      }}
                      className="w-full py-3 border-2 border-dashed border-gd/30 rounded-xl text-gd font-bold text-xs flex items-center justify-center gap-2 hover:bg-gd/5 transition-all"
                    >
                      <Plus size={14} /> Adicionar Exercício
                    </button>
                  </div>

                  <button
                    onClick={handleAddCustomWorkout}
                    className="w-full bg-gd hover:bg-gm text-white py-4 rounded-xl font-black transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={20} />
                    Criar Série
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
      {/* Cancel Workout Confirmation Modal */}
      <AnimatePresence>
        {showWorkoutSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={cn(glassCardClass, "p-8 w-full max-w-sm shadow-2xl text-center relative overflow-hidden")}
            >
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-black text-dk dark:text-white mb-2">Treino Concluído!</h3>
              <p className="text-gr dark:text-gray-400 text-sm mb-8">
                Parabéns! Seu treino foi salvo com sucesso no seu histórico.
              </p>
              <button
                onClick={() => {
                  playSound('UI');
                  setShowWorkoutSuccess(false);
                  setActiveTab('calendario');
                }}
                className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-black text-sm shadow-lg shadow-sky-500/20 transition-all"
              >
                Ver na Agenda
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCancelModal && (
              <motion.div
                key="cancel-modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[2999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setShowCancelModal(false);
                }}
              >
                <motion.div
                  key="cancel-modal-content"
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  className={cn(glassCardClass, "p-8 w-full max-sm:max-w-xs max-w-sm shadow-2xl text-center relative z-[3000] overflow-hidden")}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-20 h-20 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <X className="text-red-500" size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-dk dark:text-white mb-2">Cancelar Treino?</h3>
                  <p className="text-gr dark:text-gray-400 text-sm mb-8 leading-relaxed">
                    Tem certeza que deseja cancelar o treino atual? Todos os dados registrados nesta sessão serão perdidos.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        playSound('UI');
                        setActiveSession(null);
                        sessionStorage.removeItem('fitness_pendingWorkoutSession');
                        setPendingSession(null);
                        updateWorkoutTimer({ running: false });
                        setShowCancelModal(false);
                      }}
                      className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-red-500/20 transition-all active:scale-95"
                    >
                      Sim, Cancelar Treino
                    </button>
                    <button
                      onClick={() => {
                        playSound('UI');
                        setShowCancelModal(false);
                      }}
                      className="w-full py-4 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-2xl font-bold text-sm transition-all active:scale-95 hover:bg-gp dark:hover:bg-white/10"
                    >
                      Continuar Treinando
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
});
