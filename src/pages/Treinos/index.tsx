import { Play, Pause, RotateCcw, Dumbbell, Activity, Heart, CheckCircle2, Circle, Target, Bell, X, Plus, Trash2, Info, ChevronRight, ChevronLeft, Clock, Weight, ListChecks, Flag, Timer, PlusCircle, MinusCircle, MessageSquare, ImageOff, ImageIcon, Minus, Square, Share2, ClipboardList, ArrowRight, Zap } from 'lucide-react';
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import {
  GymAdvancedLevelIcon,
  GymBeginnerLevelIcon,
  GymIntermediateLevelIcon,
  HomeAdvancedLevelIcon,
  HomeBeginnerLevelIcon,
  HomeIntermediateLevelIcon,
} from '../../components/GymWorkoutLevelIcons';
import { useAppContext, CustomWorkout, WorkoutSession, WorkoutSet } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { useSoundContext } from '../../context/SoundContext';
import { useExerciseImage, useExerciseImageById } from '../../hooks/useExerciseImage';
import {
  type ExerciseCatalogPresentation,
  type ExerciseDbCatalogExercise,
  fetchExerciseCatalogPage,
  getExerciseCatalogPresentation,
  localTranslatePtQueryToEn,
  matchesExerciseCatalogSearch,
  searchExerciseCatalogByName,
} from '../../services/exerciseDb';
import { translatePortugueseQueryToEnglish } from '../../services/googleTranslate';
import { Desafios } from '../Desafios';
import { WorkoutTimeline } from '../../components/WorkoutTimeline';
import { triggerHaptic } from '../../utils/haptic';



export const WORKOUTS = {
  beginner: {
    title: 'Treino Iniciante',
    icon: HomeBeginnerLevelIcon,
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
    icon: HomeIntermediateLevelIcon,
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
    icon: HomeAdvancedLevelIcon,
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
    icon: GymBeginnerLevelIcon,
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
    icon: GymIntermediateLevelIcon,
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
    icon: GymAdvancedLevelIcon,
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

type ExerciseRecommendationOverride = {
  name: string;
  desc: string;
};

const EXERCISE_RECOMMENDATION_OVERRIDES: Record<string, ExerciseRecommendationOverride> = {
  b1: {
    name: 'Agachamento livre',
    desc: 'Afaste os pés na largura dos ombros, sente o quadril para trás e suba empurrando o chão com os calcanhares.',
  },
  b2: {
    name: 'Flexão de braço (joelho)',
    desc: 'Apoie joelhos e mãos no chão, mantenha o corpo alinhado e desça o peito com controle antes de empurrar de volta.',
  },
  b3: {
    name: 'Ponte Relaxante',
    desc: 'Deite de barriga para cima, apoie os pés no solo e eleve o quadril apertando glúteos e abdômen no topo do movimento.',
  },
  b4: {
    name: 'Remada com mochila',
    desc: 'Incline levemente o tronco, segure a mochila junto ao corpo e puxe em direção ao abdômen sem arredondar as costas.',
  },
  b5: {
    name: 'Prancha',
    desc: 'Apoie os antebraços no solo, alinhe ombros, quadril e tornozelos e segure o tronco firme sem deixar a lombar cair.',
  },
  i1: {
    name: 'Flexão de braço',
    desc: 'Mantenha o corpo em linha reta, desça o peito entre as mãos e empurre o solo com controle em cada repetição.',
  },
  i2: {
    name: 'Remada com mochila',
    desc: 'Incline o tronco com costas neutras e puxe a mochila na direção da cintura, apertando as escápulas no final.',
  },
  i3: {
    name: 'Flexão inclinada (pé elevado)',
    desc: 'Apoie os pés em uma superfície mais alta e execute a flexão controlando a descida para aumentar a exigência no peito e ombros.',
  },
  i4: {
    name: 'Prancha com Toque',
    desc: 'Em posição de prancha alta, toque um ombro por vez sem balançar demais o quadril e mantendo o abdômen firme.',
  },
  i5: {
    name: 'Agachamento Consciente',
    desc: 'Desça com controle, mantenha o peito aberto e suba de forma contínua, sentindo quadríceps e glúteos trabalharem juntos.',
  },
  i6: {
    name: 'Passada Alternada',
    desc: 'Dê um passo à frente, flexione os dois joelhos até perto de 90 graus e retorne alternando as pernas a cada repetição.',
  },
  i7: {
    name: 'Escalador Calmo',
    desc: 'Na prancha alta, traga um joelho de cada vez em direção ao peito mantendo ritmo constante e tronco estável.',
  },
  i8: {
    name: 'Bicicleta Abdominal',
    desc: 'Alterne cotovelo e joelho opostos enquanto estende a outra perna, mantendo a lombar próxima do solo.',
  },
  a1: {
    name: 'Flexão declinada',
    desc: 'Apoie os pés em uma base mais alta e execute a flexão com amplitude completa para exigir mais do peito superior e dos ombros.',
  },
  a2: {
    name: 'Flexão explosiva',
    desc: 'Desça com controle e suba de forma explosiva, gerando velocidade suficiente para tirar as mãos do apoio sem perder a postura.',
  },
  a3: {
    name: 'Flexão Diamante',
    desc: 'Una as mãos em formato de diamante abaixo do peito e mantenha os cotovelos próximos ao corpo para enfatizar tríceps e peitoral.',
  },
  a4: {
    name: 'Remada com mochila pesada',
    desc: 'Use uma carga maior, incline o tronco com firmeza e puxe a mochila em direção à cintura sem perder a estabilidade lombar.',
  },
  a5: {
    name: 'Remada unilateral',
    desc: 'Apoie uma das mãos, deixe o tronco firme e puxe a carga com o outro braço até a linha do quadril.',
  },
  a6: {
    name: 'Prancha com Toque',
    desc: 'Toque um ombro por vez em prancha alta sem rodar o quadril, sustentando o core sob tensão contínua.',
  },
  a7: {
    name: 'Agachamento com Salto',
    desc: 'Agache com boa amplitude e salte de forma explosiva, amortecendo a aterrissagem para iniciar a próxima repetição com controle.',
  },
  a8: {
    name: 'Pistol squat',
    desc: 'Desça em uma perna só com a outra estendida à frente, mantendo equilíbrio, controle e força para voltar sem impulso.',
  },
  a9: {
    name: 'Burpees de Energia',
    desc: 'Combine agachamento, apoio no solo, extensão das pernas e retorno rápido em um movimento contínuo e intenso.',
  },
  a10: {
    name: 'Elevação de Pernas',
    desc: 'Deite no solo, mantenha a lombar firme e eleve as pernas com controle, evitando usar embalo para subir.',
  },
  gb1: {
    name: 'Leg Press',
    desc: 'Apoie os pés na plataforma, desça com controle até um ângulo confortável e empurre sem tirar o quadril do banco.',
  },
  gb2: {
    name: 'Supino Máquina',
    desc: 'Ajuste o banco para alinhar as mãos ao peito e empurre as alavancas sem perder o contato das costas com o encosto.',
  },
  gb3: {
    name: 'Puxada Frontal',
    desc: 'Puxe a barra em direção ao peito com o tronco estável, conduzindo o movimento com as costas e não apenas com os braços.',
  },
  gb4: {
    name: 'Desenvolvimento Máquina',
    desc: 'Empurre as alavancas acima da cabeça sem travar os cotovelos, mantendo ombros baixos e abdômen firme.',
  },
  gb5: {
    name: 'Abdominal',
    desc: 'Eleve o tronco com controle focando na contração do abdômen e evitando puxar o pescoço com as mãos.',
  },
  gb6: {
    name: 'Cadeira Extensora',
    desc: 'Estenda os joelhos até perto do topo, segure um instante e retorne devagar para manter tensão no quadríceps.',
  },
  gb7: {
    name: 'Mesa Flexora',
    desc: 'Flexione os joelhos puxando o rolo em direção aos glúteos e desça lentamente para trabalhar bem posteriores.',
  },
  gb8: {
    name: 'Remada Baixa',
    desc: 'Puxe o triângulo em direção ao abdômen com peito aberto, mantendo a lombar neutra e as escápulas ativas.',
  },
  gb9: {
    name: 'Rosca Direta Polia',
    desc: 'Mantenha os cotovelos ao lado do corpo e flexione os braços sem balançar o tronco para isolar melhor o bíceps.',
  },
  gb10: {
    name: 'Tríceps Pulley',
    desc: 'Empurre a barra para baixo estendendo os cotovelos por completo e volte devagar sem deixar os ombros subirem.',
  },
  gi1: {
    name: 'Supino Reto',
    desc: 'Desça a barra com controle até a linha média do peito e empurre mantendo escápulas firmes no banco.',
  },
  gi2: {
    name: 'Supino Inclinado',
    desc: 'Use um banco inclinado, conduza a carga em direção ao peito superior e suba sem perder estabilidade nos ombros.',
  },
  gi3: {
    name: 'Supino com Halteres',
    desc: 'Desça os halteres com amplitude controlada ao lado do peito e empurre de volta mantendo o mesmo caminho dos dois braços.',
  },
  gi4: {
    name: 'Tríceps Testa',
    desc: 'Deitado no banco, flexione apenas os cotovelos para levar a barra próxima da testa e retorne estendendo com controle.',
  },
  gi5: {
    name: 'Tríceps Corda',
    desc: 'Empurre a corda para baixo separando as pontas no final para aumentar a contração do tríceps.',
  },
  gi6: {
    name: 'Puxada Frontal',
    desc: 'Traga a barra até a parte alta do peito com peito aberto e cotovelos apontando para baixo.',
  },
  gi7: {
    name: 'Remada Curvada',
    desc: 'Incline o tronco, mantenha a coluna firme e puxe a barra em direção ao abdômen sem usar embalo.',
  },
  gi8: {
    name: 'Remada Baixa',
    desc: 'Puxe o triângulo para a cintura com tronco estável e foque em fechar as escápulas no fim de cada repetição.',
  },
  gi9: {
    name: 'Rosca Direta',
    desc: 'Flexione os braços sem mover os cotovelos para frente, controlando a descida para manter tensão no bíceps.',
  },
  gi10: {
    name: 'Mesa Flexora',
    desc: 'Puxe o rolo para perto dos glúteos e retorne devagar para enfatizar a parte posterior das coxas.',
  },
  gi11: {
    name: 'Agachamento Livre',
    desc: 'Posicione a barra com firmeza nas costas, desça com quadril e joelhos alinhados e suba mantendo o tronco forte.',
  },
  gi12: {
    name: 'Leg Press',
    desc: 'Controle a descida da plataforma e empurre pelo meio do pé sem tirar o quadril do encosto.',
  },
  gi13: {
    name: 'Cadeira Extensora',
    desc: 'Eleve o rolo até estender os joelhos, segure um instante no topo e volte sem deixar a carga despencar.',
  },
  gi14: {
    name: 'Desenvolvimento',
    desc: 'Empurre a carga acima da cabeça mantendo punhos neutros, glúteos contraídos e abdômen ativo.',
  },
  gi15: {
    name: 'Elevação Lateral',
    desc: 'Levante os halteres até a linha dos ombros com leve flexão nos cotovelos e sem usar impulso do tronco.',
  },
  ga1: {
    name: 'Supino Reto',
    desc: 'Trabalhe com carga alta, desça a barra com controle e empurre mantendo escápulas firmes e trajetória consistente.',
  },
  ga2: {
    name: 'Supino Inclinado Barra',
    desc: 'No banco inclinado, leve a barra ao peito superior e suba com foco em força e estabilidade de ombros.',
  },
  ga3: {
    name: 'Desenvolvimento Militar',
    desc: 'Empurre a barra acima da cabeça com o tronco travado, controlando a descida sem perder alinhamento.',
  },
  ga4: {
    name: 'Elevação Lateral',
    desc: 'Levante os halteres até a altura dos ombros com controle fino para manter tensão contínua nos deltóides.',
  },
  ga5: {
    name: 'Paralelas',
    desc: 'Incline levemente o tronco, desça até uma boa amplitude e suba com firmeza mantendo ombros estáveis.',
  },
  ga6: {
    name: 'Barra Fixa',
    desc: 'Puxe o corpo até o queixo passar da barra, controlando a descida completa para maximizar dorsais e bíceps.',
  },
  ga7: {
    name: 'Remada Cavalinho',
    desc: 'Puxe a pegada em direção ao tronco com coluna firme e foco em contrair costas no final de cada repetição.',
  },
  ga8: {
    name: 'Pulldown',
    desc: 'Traga a barra em arco até a frente do corpo mantendo braços quase estendidos para enfatizar dorsais.',
  },
  ga9: {
    name: 'Rosca Scott',
    desc: 'Apoie os braços no banco scott e execute a rosca sem tirar os cotovelos do suporte.',
  },
  ga10: {
    name: 'Rosca Martelo',
    desc: 'Suba os halteres com pegada neutra e retorne devagar para recrutar bíceps e braquiorradial.',
  },
  ga11: {
    name: 'Agachamento Frontal',
    desc: 'Sustente a barra à frente dos ombros, desça com tronco ereto e suba pressionando o solo com força.',
  },
  ga12: {
    name: 'Levantamento Terra',
    desc: 'Mantenha a barra próxima das tíbias, gere tensão no tronco e estenda quadril e joelhos ao mesmo tempo.',
  },
  ga13: {
    name: 'Leg Press',
    desc: 'Use carga alta com controle total na descida e empurre sem perder a posição do quadril no banco.',
  },
  ga14: {
    name: 'Mesa Flexora',
    desc: 'Flexione os joelhos com força, segure a contração por um instante e desça lentamente.',
  },
  ga15: {
    name: 'Panturrilha',
    desc: 'Desça bem os calcanhares, suba até a ponta dos pés e mantenha o ritmo controlado para aumentar o tempo sob tensão.',
  },
};

const applyExerciseRecommendationOverrides = (groups: Array<{ exercises: Array<{ id: string; name: string; desc: string }> }>) => {
  groups.forEach((group) => {
    group.exercises.forEach((exercise) => {
      const override = EXERCISE_RECOMMENDATION_OVERRIDES[exercise.id];
      if (!override) return;

      exercise.name = override.name;
      exercise.desc = override.desc;
    });
  });
};

applyExerciseRecommendationOverrides([
  ...Object.values(WORKOUTS),
  ...Object.values(GYM_WORKOUTS),
]);

const STATIC_EXERCISE_MAP = new Map<string, any>();
for (const key in WORKOUTS) {
  for (const exercise of WORKOUTS[key as keyof typeof WORKOUTS].exercises) {
    STATIC_EXERCISE_MAP.set(exercise.id, exercise);
  }
}
for (const key in GYM_WORKOUTS) {
  for (const exercise of GYM_WORKOUTS[key as keyof typeof GYM_WORKOUTS].exercises) {
    STATIC_EXERCISE_MAP.set(exercise.id, exercise);
  }
}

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

type SelectedExercise = {
  id: string;
  name: string;
  reps: string;
  desc: string;
  icon: React.ReactNode;
  image?: string;
};

type CustomExerciseDraft = {
  name: string;
  reps: string;
  desc: string;
  icon: React.ReactNode;
  image?: string;
  exerciseDbId?: string;
};

type ResolvedExerciseImageProps = {
  exerciseName: string;
  exerciseId?: string;
  alt: string;
  overrideSrc?: string;
  className?: string;
  fallbackClassName?: string;
  iconSize?: number;
  emptyLabel?: string;
  loadingLabel?: string;
};

type ExerciseCatalogItemProps = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
  isSelected: boolean;
  onSelect: () => void;
};

type ExerciseCatalogEntry = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
};

const createEmptyCustomExercise = (): CustomExerciseDraft => ({
  name: '',
  reps: '',
  desc: '',
  icon: <Dumbbell size={16} />,
  image: '',
  exerciseDbId: '',
});

const ResolvedExerciseImage = React.memo(({
  exerciseName,
  exerciseId,
  alt,
  overrideSrc,
  className = 'h-full w-full object-cover',
  fallbackClassName,
  iconSize = 18,
  emptyLabel,
  loadingLabel,
}: ResolvedExerciseImageProps) => {
  const hasExerciseId = !!exerciseId?.trim();
  const { imageUrl: imageById, isLoading: imageByIdLoading } = useExerciseImageById(
    exerciseId || '',
    hasExerciseId,
    overrideSrc,
  );
  const { imageUrl: imageByName, isLoading: imageByNameLoading } = useExerciseImage(
    hasExerciseId ? '' : exerciseName,
    hasExerciseId ? null : overrideSrc,
  );
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const imageUrl = hasExerciseId ? imageById : imageByName;
  const isLoading = hasExerciseId ? imageByIdLoading : imageByNameLoading;

  useEffect(() => {
    setFailedSource(null);
  }, [imageUrl]);

  const resolvedSource = imageUrl && imageUrl !== failedSource ? imageUrl : null;
  const label = isLoading ? loadingLabel : emptyLabel;

  if (resolvedSource) {
    return (
      <img
        src={resolvedSource}
        alt={alt}
        className={className}
        referrerPolicy="no-referrer"
        onError={() => setFailedSource(resolvedSource)}
      />
    );
  }

  return (
    <div className={cn(
      'flex h-full w-full flex-col items-center justify-center gap-2 text-grl',
      fallbackClassName,
    )}>
      {isLoading ? (
        <ImageIcon size={iconSize} className="animate-pulse" />
      ) : (
        <ImageOff size={iconSize} />
      )}
      {label ? <span>{label}</span> : null}
    </div>
  );
});

ResolvedExerciseImage.displayName = 'ResolvedExerciseImage';

const EXERCISE_CATALOG_PREVIEW_PAGE_SIZE = 12;
const EXERCISE_CATALOG_PREVIEW_PAGES = 2;
const EXERCISE_CATALOG_REMOTE_SEARCH_MIN_LENGTH = 2;

const ExerciseCatalogLoadingState = React.memo(({
  loadedCount,
  compact = false,
}: {
  loadedCount: number;
  compact?: boolean;
}) => (
  <div className={compact ? '' : 'space-y-3'}>
    <div className={cn(
      'rounded-[22px] border border-gd/20 bg-linear-to-r from-gd/[0.08] via-gd/[0.04] to-transparent px-4 py-4',
      compact ? 'mt-4' : '',
    )}>
      <div className="flex items-center gap-3">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gd/20 bg-gd/10">
          <motion.div
            className="absolute inset-1 rounded-full border-2 border-transparent border-r-gd border-t-gd"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <Activity size={16} className="text-gd" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-gd">
            {compact ? 'Atualizando busca' : 'Carregando sugestões'}
          </p>
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gd/10">
        <motion.div
          className="h-full w-24 rounded-full bg-linear-to-r from-gd via-gm to-gd"
          animate={{ x: ['-120%', '360%'] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>

    {!compact && Array.from({ length: 3 }, (_, index) => (
      <motion.div
        key={index}
        className="flex items-center gap-3 rounded-[20px] border border-black/6 bg-white/70 px-3 py-3 dark:border-white/8 dark:bg-white/[0.04]"
        animate={{ opacity: [0.42, 1, 0.42] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.12, ease: 'easeInOut' }}
      >
        <div className="h-14 w-14 shrink-0 rounded-[18px] bg-gd/12" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-3.5 w-2/3 rounded-full bg-black/8 dark:bg-white/10" />
          <div className="h-3 w-1/2 rounded-full bg-black/6 dark:bg-white/8" />
          <div className="h-3 w-1/3 rounded-full bg-black/5 dark:bg-white/7" />
        </div>
      </motion.div>
    ))}
  </div>
));

ExerciseCatalogLoadingState.displayName = 'ExerciseCatalogLoadingState';

const ExerciseCatalogItem = React.memo(({ exercise, presentation, isSelected, onSelect }: ExerciseCatalogItemProps) => {
  const rowRef = useRef<HTMLButtonElement | null>(null);
  const [shouldLoadImage, setShouldLoadImage] = useState(false);
  const { imageUrl, isLoading } = useExerciseImageById(exercise.id, shouldLoadImage);

  useEffect(() => {
    if (!rowRef.current || shouldLoadImage) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShouldLoadImage(true);
        observer.disconnect();
      }
    }, { rootMargin: '220px' });

    observer.observe(rowRef.current);

    return () => observer.disconnect();
  }, [shouldLoadImage]);

  return (
    <button
      ref={rowRef}
      onClick={onSelect}
      aria-label={presentation.displayName}
      style={{ contentVisibility: 'auto', containIntrinsicSize: '0 72px' }}
      className={cn(
        'flex w-full items-center gap-3 rounded-[20px] border px-3 py-3 text-left transition-all',
        isSelected
          ? 'border-gd/45 bg-gd/10 shadow-[0_16px_32px_rgba(37,99,235,0.12)]'
          : 'border-black/6 bg-white/70 hover:border-gd/22 hover:bg-gd/[0.05] dark:border-white/8 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]',
      )}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-black/6 bg-black/[0.04] dark:border-white/8 dark:bg-white/[0.05]">
        {imageUrl ? (
          <img src={imageUrl} alt={exercise.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex flex-col items-center justify-center text-grl">
            {isLoading ? <ImageIcon size={16} className="animate-pulse" /> : <ImageOff size={16} />}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="line-clamp-2 text-sm font-black text-dk dark:text-white">{presentation.displayName}</p>
          {isSelected ? <CheckCircle2 size={16} className="shrink-0 text-gd" /> : null}
        </div>
        <p className="mt-1 text-[11px] font-semibold text-gr dark:text-white/45">
          Região: {presentation.bodyPartLabel} • Foco: {presentation.targetLabel}
        </p>
        <p className="mt-1 truncate text-[11px] font-medium text-gr dark:text-white/55">
          Equipamento: {presentation.equipmentLabel}
        </p>
      </div>
    </button>
  );
});

ExerciseCatalogItem.displayName = 'ExerciseCatalogItem';

export const Treinos = React.memo(({ setActiveTab, setActiveSubTab }: { setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
  const { state, toggleWorkout, setExperienceLevel, setEvolutionPhase, addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, awardXP, unlockBadge, toggleFavoriteExercise } = useAppContext();
  const { workoutTimer, updateWorkoutTimer } = useTimerContext();
  const { playSound } = useSoundContext();
  const [workoutType, setWorkoutType] = useState<'casa' | 'academia'>('casa');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderDays, setReminderDays] = useState<number[]>([]);
  const [reminderSaved, setReminderSaved] = useState(false);
  const favoriteExerciseIds = useMemo(() => new Set(state.favoriteExercises || []), [state.favoriteExercises]);

  const toggleFavorite = React.useCallback((exerciseId: string) => {
    triggerHaptic('light');
    toggleFavoriteExercise(exerciseId);
  }, [toggleFavoriteExercise]);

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
  const [selectedExercise, setSelectedExercise] = useState<SelectedExercise | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customExercises, setCustomExercises] = useState<CustomExerciseDraft[]>([createEmptyCustomExercise()]);
  const [exerciseCatalog, setExerciseCatalog] = useState<ExerciseDbCatalogExercise[]>([]);
  const [isExerciseCatalogLoading, setIsExerciseCatalogLoading] = useState(false);
  const [exerciseCatalogError, setExerciseCatalogError] = useState<string | null>(null);
  const [exerciseCatalogLoadedCount, setExerciseCatalogLoadedCount] = useState(0);
  const [hasAttemptedExerciseCatalogLoad, setHasAttemptedExerciseCatalogLoad] = useState(false);
  const [exerciseCatalogSearch, setExerciseCatalogSearch] = useState('');
  const deferredExerciseCatalogSearch = useDeferredValue(exerciseCatalogSearch);
  const hasExerciseCatalogSearch = exerciseCatalogSearch.trim().length > 0;
  const [translatedExerciseCatalogSearch, setTranslatedExerciseCatalogSearch] = useState('');
  const [isExerciseCatalogSearchTranslating, setIsExerciseCatalogSearchTranslating] = useState(false);
  const [exerciseCatalogApiResults, setExerciseCatalogApiResults] = useState<ExerciseDbCatalogExercise[]>([]);
  const [isExerciseCatalogApiSearching, setIsExerciseCatalogApiSearching] = useState(false);
  const [activeCustomExerciseIndex, setActiveCustomExerciseIndex] = useState(0);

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
  const catalogListRef = useRef<HTMLDivElement>(null);

  const initialLevel = (state.experienceLevel as keyof typeof WORKOUTS) || 'intermediate';
  const [activeWorkout, setActiveWorkout] = useState<string>(initialLevel);

  const originalExerciseById = useMemo(() => {
    const map = new Map<string, any>(STATIC_EXERCISE_MAP);
    for (const type in state.customWorkouts) {
      for (const workout of state.customWorkouts[type as 'casa' | 'academia']) {
        for (const exercise of workout.exercises) {
          map.set(exercise.id, exercise);
        }
      }
    }
    return map;
  }, [state.customWorkouts]);

  const getOriginalExercise = React.useCallback((exerciseId: string) => {
    return originalExerciseById.get(exerciseId) || null;
  }, [originalExerciseById]);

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
        image: ex.image,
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

    // Badge unlocks based on workout history milestones
    const sessionCount = (state.workoutHistory?.length || 0) + 1;
    if (sessionCount === 1) unlockBadge('iron_will');      // First workout
    if (sessionCount === 5) unlockBadge('tita_forca');     // 5 sessions
    if (sessionCount === 10) unlockBadge('power_lifter');  // 10 sessions
    if (finalSession.totalVolume >= 1000) unlockBadge('fenix_treino'); // High volume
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

  // Intercept global Topbar back button
  useEffect(() => {
    const handleAppBackRequest = (e: Event) => {
      if (activeSession) {
        e.preventDefault();
        playSound('UI');
        setShowCancelModal(true);
      }
    };
    window.addEventListener('app-back-request', handleAppBackRequest);
    return () => window.removeEventListener('app-back-request', handleAppBackRequest);
  }, [activeSession, playSound]);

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

  const lastPerformanceByExercise = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>();
    const history = state.workoutHistory ?? [];
    for (let i = history.length - 1; i >= 0; i--) {
      const session = history[i];
      for (const exercise of session.exercises) {
        if (!map.has(exercise.name) && exercise.sets.length > 0) {
          map.set(exercise.name, exercise.sets);
        }
      }
    }
    return map;
  }, [state.workoutHistory]);

  const getAnteriorData = React.useCallback((exerciseName: string, setIndex: number) => {
    const previousSets = lastPerformanceByExercise.get(exerciseName);
    if (!previousSets || previousSets.length === 0) return "---";
    const lastSet = previousSets[setIndex] || previousSets[previousSets.length - 1];
    if (!lastSet) return "---";
    return `${lastSet.weight}kg x ${lastSet.reps}`;
  }, [lastPerformanceByExercise]);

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

  const trackerCompletedExercises = useMemo(() => (
    activeSession?.exercises.filter((exercise) => exercise.sets.every((set) => set.completed)).length ?? 0
  ), [activeSession]);

  const handleExerciseNameChange = (idx: number, value: string) => {
    setCustomExercises(prev => {
      const next = [...prev];
      const current = next[idx];
      if (!current) return prev;
      next[idx] = {
        ...current,
        name: value,
        exerciseDbId: '',
      };
      return next;
    });
  };

  useEffect(() => {
    setActiveCustomExerciseIndex((currentIndex) => {
      if (customExercises.length === 0) return 0;
      return Math.min(currentIndex, customExercises.length - 1);
    });
  }, [customExercises.length]);

  useEffect(() => {
    if (!showCustomModal || exerciseCatalog.length > 0 || isExerciseCatalogLoading || hasAttemptedExerciseCatalogLoad) {
      return;
    }

    let isCancelled = false;

    const loadExerciseCatalog = async () => {
      setIsExerciseCatalogLoading(true);
      setExerciseCatalogError(null);
      setHasAttemptedExerciseCatalogLoad(true);

      try {
        const pageSize = EXERCISE_CATALOG_PREVIEW_PAGE_SIZE;
        const offsets = Array.from(
          { length: EXERCISE_CATALOG_PREVIEW_PAGES },
          (_, index) => index * pageSize,
        );
        const seenIds = new Set<string>();
        const pages = await Promise.all(offsets.map((currentOffset) => fetchExerciseCatalogPage(currentOffset, pageSize)));
        const previewExercises: ExerciseDbCatalogExercise[] = [];

        pages.forEach((page) => {
          page.forEach((exercise) => {
            if (seenIds.has(exercise.id)) return;
            seenIds.add(exercise.id);
            previewExercises.push(exercise);
          });
        });

        if (isCancelled) return;

        setExerciseCatalog(previewExercises);
        setExerciseCatalogLoadedCount(previewExercises.length);

        if (!previewExercises.length && !isCancelled) {
          setExerciseCatalogError('Não foi possível carregar as sugestões iniciais da ExerciseDB.');
        }
      } catch (error) {
        if (!isCancelled) {
          console.warn('[ExerciseDB] Falha ao carregar sugestões iniciais de exercícios.', error);
          setExerciseCatalogError('Falha ao carregar sugestões de exercícios.');
        }
      } finally {
        if (!isCancelled) {
          setIsExerciseCatalogLoading(false);
        }
      }
    };

    loadExerciseCatalog();

    return () => {
      isCancelled = true;
    };
  }, [exerciseCatalog.length, hasAttemptedExerciseCatalogLoad, isExerciseCatalogLoading, showCustomModal]);

  useEffect(() => {
    if (!showCustomModal && exerciseCatalog.length === 0) {
      setHasAttemptedExerciseCatalogLoad(false);
    }
  }, [exerciseCatalog.length, showCustomModal]);

  useEffect(() => {
    const searchQuery = deferredExerciseCatalogSearch.trim();
    if (!searchQuery) {
      setTranslatedExerciseCatalogSearch('');
      setIsExerciseCatalogSearchTranslating(false);
      setExerciseCatalogApiResults([]);
      setIsExerciseCatalogApiSearching(false);
      return;
    }

    if (searchQuery.length < EXERCISE_CATALOG_REMOTE_SEARCH_MIN_LENGTH) {
      setTranslatedExerciseCatalogSearch('');
      setExerciseCatalogApiResults([]);
      setIsExerciseCatalogSearchTranslating(false);
      setIsExerciseCatalogApiSearching(false);
      return;
    }

    const localTranslation = localTranslatePtQueryToEn(searchQuery);
    setTranslatedExerciseCatalogSearch(localTranslation && localTranslation !== searchQuery ? localTranslation : '');

    let isCancelled = false;
    setIsExerciseCatalogApiSearching(true);

    const runSearch = async () => {
      try {
        const primaryTerm = localTranslation && localTranslation !== searchQuery
          ? localTranslation
          : searchQuery;

        let results = await searchExerciseCatalogByName(primaryTerm, 16);

        if (!results.length && primaryTerm !== searchQuery) {
          results = await searchExerciseCatalogByName(searchQuery, 16);
        }

        if (!results.length && !localTranslation && searchQuery.length >= 3) {
          setIsExerciseCatalogSearchTranslating(true);
          const translatedQuery = await translatePortugueseQueryToEnglish(searchQuery);
          if (isCancelled) return;

          const normalizedTranslated = translatedQuery.trim();
          if (normalizedTranslated && normalizedTranslated !== searchQuery) {
            setTranslatedExerciseCatalogSearch(normalizedTranslated);
            results = await searchExerciseCatalogByName(normalizedTranslated, 16);
          }
        }

        if (!isCancelled) {
          setExerciseCatalogApiResults(results);
        }
      } catch (error) {
        if (!isCancelled) {
          console.warn('[ExerciseDB] Falha ao buscar exercícios para série personalizada.', { searchQuery, error });
          setExerciseCatalogApiResults([]);
        }
      } finally {
        if (!isCancelled) {
          setIsExerciseCatalogSearchTranslating(false);
          setIsExerciseCatalogApiSearching(false);
        }
      }
    };

    void runSearch();

    return () => {
      isCancelled = true;
    };
  }, [deferredExerciseCatalogSearch]);

  const exerciseCatalogEntries = useMemo<ExerciseCatalogEntry[]>(() => (
    exerciseCatalog.map((exercise) => ({
      exercise,
      presentation: getExerciseCatalogPresentation(exercise),
    }))
  ), [exerciseCatalog]);

  const filteredExerciseCatalog = useMemo(() => {
    const searchQuery = deferredExerciseCatalogSearch.trim();

    if (!searchQuery) {
      return exerciseCatalogEntries;
    }

    const translatedQuery = translatedExerciseCatalogSearch.trim();

    // Filter local catalog
    const localResults = exerciseCatalogEntries.filter(({ presentation }) => (
      matchesExerciseCatalogSearch(presentation.searchIndex, searchQuery)
      || (!!translatedQuery && translatedQuery !== searchQuery && matchesExerciseCatalogSearch(presentation.searchIndex, translatedQuery))
    ));

    // Merge API search results (prepend, deduplicate against local)
    const localIds = new Set(localResults.map((e) => e.exercise.id));
    const apiEntries = exerciseCatalogApiResults
      .filter((ex) => !localIds.has(ex.id))
      .map((ex) => ({ exercise: ex, presentation: getExerciseCatalogPresentation(ex) }));

    return [...apiEntries, ...localResults];
  }, [deferredExerciseCatalogSearch, exerciseCatalogApiResults, exerciseCatalogEntries, translatedExerciseCatalogSearch]);

  const catalogVirtualizer = useVirtualizer({
    count: filteredExerciseCatalog.length,
    getScrollElement: () => catalogListRef.current,
    estimateSize: () => 80,
    overscan: 4,
  });

  const handleSelectExerciseFromCatalog = React.useCallback((idx: number, catalogEntry: ExerciseCatalogEntry) => {
    const { exercise, presentation } = catalogEntry;

    triggerHaptic('light');
    playSound('UI');
    setActiveCustomExerciseIndex(idx);
    setCustomExercises((prev) => {
      const next = [...prev];
      const current = next[idx];
      if (!current) return prev;

      next[idx] = {
        ...current,
        name: presentation.displayName,
        desc: exercise.description?.trim() || presentation.description,
        image: '',
        exerciseDbId: exercise.id,
      };

      return next;
    });
  }, [playSound]);

  const handleAddCustomWorkout = React.useCallback(() => {
    if (!customTitle.trim() || customExercises.some(ex => !ex.name.trim())) {
      return;
    }

    triggerHaptic('success');
    const newWorkout: CustomWorkout = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      exercises: customExercises.map((ex, i) => ({
        id: `ex-${Date.now()}-${i}`,
        name: ex.name,
        reps: ex.reps,
        desc: ex.desc,
        icon: ex.icon,
        image: ex.image,
      }))
    };

    addCustomWorkout(workoutType, newWorkout);
    playSound('SUCCESS');
    setShowCustomModal(false);
    setCustomTitle('');
    setCustomExercises([createEmptyCustomExercise()]);
    setExerciseCatalogSearch('');
    setExerciseCatalogApiResults([]);
    setActiveCustomExerciseIndex(0);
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
          className="bg-linear-to-r from-gd to-gm rounded-2xl p-4 text-white shadow-lg border border-white/20 overflow-hidden"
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
              <div className="absolute inset-0 bg-linear-to-br from-gm/20 via-transparent to-gd/10 pointer-events-none" />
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
              <div className="absolute inset-0 bg-linear-to-br from-gd/20 via-transparent to-gm/10 pointer-events-none" />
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

          {/* ── Jornada Card ──────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, "relative overflow-hidden")}>
            {/* Accent stripe */}
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${currentPhaseInfo.color}`} />

            <div className="p-5 sm:p-6 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gd/15 text-gd">
                    {workoutType === 'academia' ? <Dumbbell size={13} /> : <Activity size={13} />}
                  </div>
                  <span className="text-[10px] font-black text-gd uppercase tracking-[2.5px]">
                    {workoutType === 'academia' ? 'Jornada de Força' : 'Jornada de Bem-Estar'}
                  </span>
                </div>
                {/* Phase navigation */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => { playSound('UI'); setEvolutionPhase(Math.max(1, phase - 1)); }}
                    aria-label="Fase anterior"
                    disabled={phase <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/10 text-gr hover:text-dk dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/10 transition-all disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => { playSound('UI'); setEvolutionPhase(Math.min(12, phase + 1)); }}
                    aria-label="Próxima fase"
                    disabled={phase >= 12}
                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-gd/20 border border-gd/30 text-gd hover:bg-gd/30 transition-all disabled:opacity-30"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Phase hero */}
              <div className="flex items-center gap-4">
                {/* Ring indicator */}
                <div className="relative shrink-0">
                  <svg width="64" height="64" className="-rotate-90">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="4" className="text-black/5 dark:text-white/8" />
                    <motion.circle
                      cx="32" cy="32" r="26" fill="none" strokeWidth="4"
                      strokeLinecap="round"
                      stroke="url(#phaseGrad)"
                      strokeDasharray={`${2 * Math.PI * 26}`}
                      animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - phase / 12) }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="phaseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#2EC4B6" />
                        <stop offset="100%" stopColor="#3A86FF" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-black text-dk dark:text-white tabular-nums">{phase}</span>
                  </div>
                </div>

                {/* Phase info */}
                <div className="flex-1 min-w-0">
                  <motion.div
                    key={phase}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-xl font-black text-dk dark:text-white leading-tight line-clamp-2">
                      {currentPhaseInfo.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Target size={11} className="text-gd shrink-0" />
                      <p className="text-[10px] font-bold text-gd uppercase tracking-widest line-clamp-1">
                        {currentPhaseInfo.focus}
                      </p>
                    </div>
                    <p className="text-[10px] text-gr mt-1 font-medium">Fase {phase} de 12</p>
                  </motion.div>
                </div>
              </div>

              {/* Phase mini-map */}
              <div className="flex gap-1">
                {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                  <button
                    key={n}
                    aria-label={`Fase ${n}`}
                    onClick={() => { playSound('UI'); setEvolutionPhase(n); }}
                    className={cn(
                      'h-1.5 flex-1 rounded-full transition-all duration-300',
                      n === phase
                        ? 'bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] scale-y-[1.5]'
                        : n < phase
                          ? 'bg-gd/40'
                          : 'bg-black/8 dark:bg-white/8'
                    )}
                  />
                ))}
              </div>

              {/* Dica da fase */}
              <motion.div
                key={`tip-${phase}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl p-4 border border-black/5 dark:border-white/8 bg-black/3 dark:bg-white/3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gd/15 text-gd shrink-0">
                    <Heart size={13} />
                  </div>
                  <h4 className="text-[11px] font-black text-dk dark:text-white uppercase tracking-wider">
                    Dica da Fase
                  </h4>
                </div>
                <p className="text-[11px] leading-relaxed text-gr dark:text-white/60 italic">
                  "{currentPhaseInfo.tip}"
                </p>
              </motion.div>

              {/* Aquecimento */}
              <div className="rounded-2xl p-4 border border-black/5 dark:border-white/8 bg-black/3 dark:bg-white/3 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gd/15 text-gd shrink-0">
                    <RotateCcw size={13} />
                  </div>
                  <h4 className="text-[11px] font-black text-dk dark:text-white uppercase tracking-wider">
                    Aquecimento Sugerido
                  </h4>
                </div>
                <ul className="space-y-2">
                  {currentWarmup.map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-gd/15 flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-black text-gd">{i + 1}</span>
                      </div>
                      <span className="text-[11px] text-gr dark:text-white/60 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Coach tip */}
              <motion.div
                key={`coach-${activeWorkout}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.05 }}
                className="rounded-2xl p-4 border border-gd/15 bg-gd/5 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gd/20 text-gd shrink-0">
                    <Zap size={13} />
                  </div>
                  <div>
                    <h4 className={cn("text-[10px] font-black uppercase tracking-widest", coachTip.color)}>
                      Treinador Científico
                    </h4>
                    <p className="text-[9px] text-gr font-bold uppercase tracking-wider">{coachTip.focus}</p>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-dk dark:text-white/70 italic">
                  "{coachTip.tip}"
                </p>
              </motion.div>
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
                          <div className="absolute inset-0 bg-linear-to-r from-white/15 via-white/5 to-transparent pointer-events-none" />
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
                          {isActive && <div className="absolute inset-0 bg-linear-to-r from-gd/10 to-transparent pointer-events-none" />}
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
                          aria-label={`Remover série ${w.title}`}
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
          className="workout-tracker-shell space-y-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:space-y-7"
        >
          {/* ── Sticky Status Bar ─────────────────────────────────────────── */}
          <div className="sticky top-[76px] md:top-[100px] z-40">
            <div className={cn(glassCardClass, 'workout-tracker-status theme-chrome-surface relative overflow-hidden p-0')}>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/65 to-transparent" />
              <div className="pointer-events-none absolute -right-8 top-0 h-28 w-28 rounded-full bg-gd/10 blur-3xl" />
              <div className="relative p-4 lg:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-2 rounded-full border border-gd/18 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-gd">
                      <Activity size={12} />
                      Sessão ativa
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-none tracking-tight text-dk dark:text-white lg:text-xl">
                      {activeSession.workoutTitle}
                    </h2>
                    <p className="mt-1 text-[11px] font-semibold text-gr dark:text-white/55 lg:text-xs">
                      {workoutType === 'academia' ? 'Treino de academia' : 'Treino em casa'}
                    </p>
                  </div>

                  <button
                    onClick={finishWorkout}
                    className="inline-flex shrink-0 items-center gap-2 rounded-[20px] bg-gd px-4 py-3 text-xs font-black text-white shadow-[0_16px_32px_rgba(37,99,235,0.24)] transition-all hover:opacity-90 active:scale-[0.98] lg:px-5 lg:text-sm"
                  >
                    <Flag size={14} />
                    <span>Finalizar</span>
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-[20px] border border-gd/18 bg-gd/[0.07] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-gd/16 dark:bg-gd/[0.10]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <Timer size={11} className="text-gd" />
                      <span>Tempo</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-gd lg:text-[1.05rem]">{formatTime(workoutTimer.time)}</div>
                  </div>

                  <div className="rounded-[20px] border border-[color:var(--color-phys)]/16 bg-[color:var(--color-phys)]/[0.06] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-[color:var(--color-phys)]/14 dark:bg-[color:var(--color-phys)]/[0.08]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <Weight size={11} className="text-[color:var(--color-phys)]" />
                      <span>Volume</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-dk dark:text-white lg:text-[1.05rem]">
                      {activeSession.totalVolume}
                      <span className="ml-1 text-[10px] font-bold text-gr dark:text-white/45">kg</span>
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-gm/16 bg-gm/[0.06] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-gm/14 dark:bg-gm/[0.08]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <ListChecks size={11} className="text-gm" />
                      <span>Séries</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-dk dark:text-white lg:text-[1.05rem]">{activeSession.totalSets}</div>
                  </div>
                </div>

                <div className="mt-4 rounded-[26px] border border-black/6 bg-white/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] dark:border-white/8 dark:bg-white/[0.04]">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <div className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-[18px] shrink-0 transition-colors',
                        isResting ? 'bg-rose-500/15 text-rose-500' : 'bg-gd/10 text-gd'
                      )}>
                        <Timer size={18} className={isResting ? 'animate-pulse' : ''} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Descanso</p>
                        <p className="mt-1 text-[11px] font-semibold text-dk dark:text-white/85">
                          {isResting ? 'Cronômetro rodando' : 'Pronto para iniciar'}
                        </p>
                      </div>

                      <div className="ml-auto flex items-center gap-1.5 rounded-[18px] border border-black/6 bg-black/[0.03] px-2 py-2 dark:border-white/8 dark:bg-white/[0.04] lg:ml-0">
                        <button
                          onClick={() => { playSound('UI'); setRestTimer(Math.max(0, restTimer - 15)); }}
                          aria-label="-15 segundos"
                          className="tracker-rest-control flex h-8 w-8 items-center justify-center rounded-[14px] bg-black/[0.05] text-dk transition-colors hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-white"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-[66px] text-center font-mono text-xl font-black tabular-nums text-gd">{formatTime(restTimer)}</span>
                        <button
                          onClick={() => { playSound('UI'); setRestTimer(restTimer + 15); }}
                          aria-label="+15 segundos"
                          className="tracker-rest-control flex h-8 w-8 items-center justify-center rounded-[14px] bg-black/[0.05] text-dk transition-colors hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-white"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        playSound('UI');
                        if (isResting) { setIsResting(false); }
                        else { if (restTimer === 0) setRestTimer(restTime); setIsResting(true); }
                      }}
                      className={cn(
                        'tracker-rest-action inline-flex shrink-0 items-center justify-center gap-2 rounded-[20px] px-5 py-3 text-sm font-black text-white transition-all max-[375px]:w-full',
                        isResting
                          ? 'bg-rose-500 shadow-[0_14px_28px_rgba(244,63,94,0.22)] hover:bg-rose-600'
                          : 'bg-gd shadow-[0_14px_28px_rgba(37,99,235,0.22)] hover:opacity-90'
                      )}
                    >
                      {isResting ? <Square size={13} className="fill-current" /> : <Play size={13} className="fill-current" />}
                      {isResting ? 'Parar' : 'Iniciar'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Exercise Cards ──────────────────────────────────────────────── */}
          <section className="space-y-4 pt-1 lg:pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-black/6 bg-white/70 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:border-white/8 dark:bg-white/[0.04] dark:text-white/45">
                  <ClipboardList size={12} className="text-gd" />
                  Exercícios da sessão
                </div>
                <p className="mt-2 text-[12px] font-medium leading-relaxed text-gr dark:text-white/55">
                  Registre cargas, repetições e notas sem misturar a lista com a barra fixa da sessão.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-gd/18 bg-gd/[0.07] px-3 py-1.5 text-[11px] font-black text-dk dark:border-gd/16 dark:bg-gd/[0.10] dark:text-white/85">
                <CheckCircle2 size={13} className="text-gd" />
                <span>{trackerCompletedExercises}/{activeSession.exercises.length} concluídos</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:gap-6 xl:grid-cols-2">
              {activeSession.exercises.map((ex) => {
                const allDone = ex.sets.every(s => s.completed);
                const completedSets = ex.sets.filter((set) => set.completed).length;
                return (
                  <motion.div
                    key={ex.exerciseId}
                    animate={{ opacity: allDone ? 0.75 : 1, scale: allDone ? 0.99 : 1 }}
                    className={cn(
                      glassCardClass,
                      'workout-exercise-card relative overflow-hidden p-0',
                      allDone
                        ? 'shadow-[0_22px_40px_rgba(13,148,136,0.12)]'
                        : 'shadow-[0_18px_34px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_38px_rgba(0,0,0,0.28)]'
                    )}
                  >
                    <div className={cn(
                      'absolute inset-x-4 top-0 h-[2px] rounded-full bg-linear-to-r',
                      allDone ? 'from-gm via-gd to-transparent' : 'from-gd/80 via-gm/60 to-transparent'
                    )} />
                    <div className="pointer-events-none absolute -right-8 top-8 h-24 w-24 rounded-full bg-gd/10 blur-3xl" />
                    {/* Exercise Header */}
                    <div className="relative flex items-start gap-4 border-b border-black/5 p-4 lg:p-5 dark:border-white/8">
                      {/* Thumbnail */}
                      <div
                        className={cn(
                          'relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[22px] border bg-black/5 shadow-[0_18px_30px_rgba(15,23,42,0.14)] dark:bg-white/[0.05] lg:h-[72px] lg:w-[72px]',
                          allDone ? 'border-gd/24 ring-2 ring-gd/10' : 'border-black/5 dark:border-white/10'
                        )}
                        onClick={() => {
                          playSound('UI');
                          const originalEx = getOriginalExercise(ex.exerciseId);
                          setSelectedExercise({
                            id: ex.exerciseId,
                            name: ex.name,
                            reps: originalEx?.reps || '',
                            desc: originalEx?.desc || '',
                            icon: originalEx?.icon || <Dumbbell size={16} />,
                            image: ex.image || originalEx?.image,
                          });
                        }}
                      >
                        <ResolvedExerciseImage
                          exerciseName={ex.name}
                          overrideSrc={ex.image}
                          alt={ex.name}
                          className="h-full w-full object-cover"
                        />
                        {allDone && (
                          <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gd text-white shadow-md shadow-gd/25">
                            <CheckCircle2 size={12} className="fill-current" />
                          </div>
                        )}
                      </div>
                      {/* Name + actions */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                          <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-dk dark:text-white lg:text-[1.05rem]">{ex.name}</h3>
                          <p className="mt-1 text-[11px] font-medium text-gr dark:text-white/45">{ex.sets.length} série{ex.sets.length > 1 ? 's' : ''} registrada{ex.sets.length > 1 ? 's' : ''}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => toggleFavorite(ex.exerciseId)} aria-label={favoriteExerciseIds.has(ex.exerciseId) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} className={cn('flex h-9 w-9 items-center justify-center rounded-[16px] border border-black/6 bg-white/70 transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-white/8 dark:bg-white/[0.04]', favoriteExerciseIds.has(ex.exerciseId) ? 'text-rose-500' : 'text-gr hover:text-rose-500')}>
                            <Heart size={16} className={favoriteExerciseIds.has(ex.exerciseId) ? "fill-current" : ""} />
                          </button>
                          <button onClick={() => shareExercise(ex)} aria-label="Compartilhar exercício" className="flex h-9 w-9 items-center justify-center rounded-[16px] border border-black/6 bg-white/70 text-gr transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:text-sky-500 dark:border-white/8 dark:bg-white/[0.04]">
                            <Share2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-black/6 bg-white/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-gr shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-white/8 dark:bg-white/[0.04] dark:text-white/55">
                          <ClipboardList size={11} className="text-gd" />
                          {completedSets}/{ex.sets.length} concluídas
                        </span>
                        <span className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em]',
                          allDone
                            ? 'border-gm/20 bg-gm/12 text-gm'
                            : 'border-amber-500/15 bg-amber-500/10 text-amber-500'
                        )}>
                          {allDone ? 'Concluído' : 'Em andamento'}
                        </span>
                      </div>
                      {/* Notes input */}
                      <div className="tracker-note-shell mt-3 flex items-center gap-2.5 border-t border-dashed border-black/6 pt-3 text-gr transition-colors focus-within:text-gd dark:border-white/8">
                        <MessageSquare size={14} className="shrink-0" />
                        <input
                          type="text"
                          placeholder="Notas..."
                          value={ex.notes}
                          onChange={(e) => updateNotes(ex.exerciseId, e.target.value)}
                          className="tracker-note-input w-full border-none bg-transparent p-0 text-[14px] font-semibold text-dk outline-none placeholder:font-semibold placeholder:text-gr/45 focus:ring-0 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sets Table */}
                  <div className="px-4 sm:px-5 pt-3 pb-4 sm:pb-5">
                    <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-3 lg:p-4 dark:border-white/8 dark:bg-white/[0.03]">
                      {/* Column headers */}
                      <div className="grid grid-cols-[26px_1fr_1fr_1.5fr_38px] lg:grid-cols-[32px_1fr_1fr_1fr_40px_40px] gap-1.5 px-1.5 mb-3 text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-gr">
                        <div className="text-center">#</div>
                        <div className="text-center">KG</div>
                        <div className="text-center">Reps</div>
                        <div className="hidden lg:block text-center">PSE</div>
                        <div className="text-center">Anterior</div>
                        <div className="text-center"><CheckCircle2 size={13} className="mx-auto" /></div>
                      </div>

                      {/* Set rows */}
                      <div className="space-y-2">
                        {ex.sets.map((set, idx) => (
                          <motion.div
                            key={set.id}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={cn(
                              'grid grid-cols-[26px_1fr_1fr_1.5fr_38px] items-center gap-1.5 rounded-[22px] border px-2 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-300 lg:grid-cols-[32px_1fr_1fr_1fr_40px_40px] lg:px-2.5',
                              set.completed
                                ? 'border-gd/18 bg-linear-to-r from-gd/[0.14] to-gm/[0.05] dark:border-gd/20 dark:from-gd/[0.16] dark:to-gm/[0.06]'
                                : 'border-black/6 bg-white/65 dark:border-white/8 dark:bg-white/[0.04]'
                            )}
                          >
                            {/* # */}
                            <div className="text-center font-black text-xs text-dk dark:text-white/80">
                              {set.type === 'W' ? 'W' : idx + 1}
                            </div>
                            {/* KG */}
                            <input
                              type="number"
                              inputMode="decimal"
                              placeholder="0"
                              value={set.weight || ''}
                              onChange={(e) => updateSet(ex.exerciseId, set.id, { weight: parseFloat(e.target.value) || 0 })}
                              className="tracker-set-input w-full px-1.5 py-2 text-center text-sm font-black text-dk transition-all outline-none placeholder:text-black/20 focus:ring-2 focus:ring-gd/60 dark:text-white dark:placeholder:text-white/20"
                            />
                            {/* Reps */}
                            <input
                              type="number"
                              inputMode="numeric"
                              placeholder="0"
                              value={set.reps || ''}
                              onChange={(e) => updateSet(ex.exerciseId, set.id, { reps: parseInt(e.target.value) || 0 })}
                              className="tracker-set-input w-full px-1.5 py-2 text-center text-sm font-black text-dk transition-all outline-none placeholder:text-black/20 focus:ring-2 focus:ring-gd/60 dark:text-white dark:placeholder:text-white/20"
                            />
                            {/* PSE — hidden on mobile */}
                            <button
                              onClick={() => { const nextRpe = ((set.rpe || 0) % 10) + 1; updateSet(ex.exerciseId, set.id, { rpe: nextRpe }); }}
                              className="tracker-rpe-button hidden w-full rounded-[16px] py-2.5 text-[10px] font-black text-gr transition-colors hover:text-gd lg:block"
                            >
                              {set.rpe || '—'}
                            </button>
                            {/* Anterior */}
                            <div className="px-1 text-center">
                              <span className="block truncate text-[9px] font-medium text-gr lg:text-[10px]">
                                {getAnteriorData(ex.name, idx)}
                              </span>
                            </div>
                            {/* Check */}
                            <button
                              onClick={() => toggleSetCompletion(ex.exerciseId, set.id)}
                              aria-label={set.completed ? 'Desmarcar série' : 'Marcar série como concluída'}
                              aria-pressed={set.completed}
                              className={cn(
                                'mx-auto flex h-9 w-9 items-center justify-center rounded-[16px] border transition-all lg:h-10 lg:w-10',
                                set.completed
                                  ? 'bg-gd border-gd text-white shadow-md shadow-gd/25 scale-105'
                                  : 'bg-white/80 dark:bg-black/30 border-black/8 dark:border-white/10 text-grl hover:border-gd/50 hover:text-gd'
                              )}
                            >
                              <motion.div animate={{ scale: set.completed ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.15 }}>
                                <CheckCircle2 size={15} className={set.completed ? 'fill-current' : ''} />
                              </motion.div>
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      {/* Add Set Button */}
                      <button
                        onClick={() => addSet(ex.exerciseId)}
                        className="tracker-add-set-button mt-3 flex w-full items-center justify-center gap-2 rounded-[22px] border border-dashed border-black/10 bg-black/[0.02] py-3.5 text-xs font-bold text-gr transition-all hover:border-gd/40 hover:bg-black/5 hover:text-gd dark:border-white/8 dark:bg-white/[0.02] dark:hover:bg-white/5"
                      >
                        <PlusCircle size={15} />
                        Adicionar Série
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          </section>

          {/* Cancel Workout Button */}
          <button
            onClick={() => {
              playSound('UI');
              setShowCancelModal(true);
            }}
            className="w-full rounded-[24px] border border-red-500/16 bg-red-500/[0.04] py-4 text-sm font-bold text-red-500 transition-all hover:bg-red-500/[0.08] dark:border-red-500/20 dark:hover:bg-red-500/10"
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
                <div className="absolute inset-0 bg-linear-to-r from-gd/5 to-transparent pointer-events-none" />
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

      {/* Workout History Timeline */}
      {!activeSession && (state.workoutHistory?.length ?? 0) > 0 && (
        <div>
          <div className="text-[10px] font-black uppercase tracking-[2.5px] text-gd flex items-center gap-2 mb-4">
            <Clock size={13} /> ✦ Histórico de Treinos
          </div>
          <WorkoutTimeline limit={8} />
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
              className={cn(
                glassCardClass,
                "flex max-h-[92vh] w-[min(96vw,980px)] flex-col overflow-hidden shadow-2xl"
              )}
            >
              <div className="relative h-[46vh] min-h-[280px] w-full shrink-0 bg-black/5 dark:bg-white/5 sm:h-[54vh] sm:min-h-[340px]">
                <ResolvedExerciseImage
                  exerciseName={selectedExercise.name}
                  overrideSrc={selectedExercise.image}
                  alt={selectedExercise.name}
                  className="h-full w-full object-contain"
                  fallbackClassName="bg-cd text-sm p-4 text-center"
                  iconSize={48}
                  emptyLabel="Sem imagem"
                  loadingLabel="Carregando imagem"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                <button
                  onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                  aria-label="Fechar detalhe do exercício"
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

              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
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
              className="fixed inset-0 z-[2999] bg-black/80 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowCustomModal(false);
              }}
            >
              <motion.div
                key="custom-modal-content"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className={cn(
                  glassCardClass,
                  "relative z-[3000] h-full w-full max-h-none max-w-none overflow-y-auto rounded-none border-0 p-5 shadow-none sm:p-6 md:p-7 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.1rem,env(safe-area-inset-bottom))]"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-dk dark:text-white flex items-center gap-2">
                    <Plus className="text-gd" size={24} />
                    Nova Série Personalizada
                  </h3>
                  <button
                    onClick={() => { playSound('UI'); setShowCustomModal(false); }}
                    aria-label="Fechar"
                    className="p-2 text-gr hover:bg-cr dark:hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-bold uppercase tracking-wider text-dk dark:text-white">Título da Série</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Ex: Treino de Feriado"
                      className="w-full rounded-xl border border-cd bg-cr p-3 text-sm font-bold text-dk transition-colors focus:border-gd focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-4 dark:border-white/8 dark:bg-white/[0.03]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-black uppercase tracking-[0.18em] text-dk dark:text-white">Biblioteca de Exercícios</p>
                          <p className="mt-1 text-xs font-medium text-gr dark:text-white/55">
                            Busque e toque em um exercício para preencher o item {activeCustomExerciseIndex + 1}.
                          </p>
                        </div>
                        <div className="rounded-full border border-gd/18 bg-gd/[0.08] px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gd">
                          {exerciseCatalogSearch.trim()
                            ? `${filteredExerciseCatalog.length} resultado${filteredExerciseCatalog.length === 1 ? '' : 's'}`
                            : `${exerciseCatalogLoadedCount} exercício${exerciseCatalogLoadedCount === 1 ? '' : 's'}`}
                        </div>
                      </div>

                      <div className="mt-4">
                        <input
                          type="text"
                          value={exerciseCatalogSearch}
                          onChange={(e) => setExerciseCatalogSearch(e.target.value)}
                          placeholder="Buscar por nome, região do corpo, músculo ou equipamento"
                          className="w-full rounded-xl border border-cd bg-white p-3 text-sm font-semibold text-dk focus:border-gd focus:outline-none dark:border-white/10 dark:bg-black/20 dark:text-white"
                        />
                        {(isExerciseCatalogSearchTranslating || isExerciseCatalogApiSearching) && exerciseCatalogSearch.trim() && (
                          <p className="mt-2 text-[11px] font-semibold text-gd">
                            Buscando exercícios relacionados...
                          </p>
                        )}
                      </div>

                      <div
                        ref={catalogListRef}
                        className="mt-4 max-h-[56vh] overflow-y-auto pr-1"
                      >
                        {hasExerciseCatalogSearch && isExerciseCatalogLoading && !filteredExerciseCatalog.length && !isExerciseCatalogApiSearching && (
                          <ExerciseCatalogLoadingState loadedCount={exerciseCatalogLoadedCount} />
                        )}

                        {filteredExerciseCatalog.length > 0 && (
                          <div style={{ height: `${catalogVirtualizer.getTotalSize()}px`, position: 'relative' }}>
                            {catalogVirtualizer.getVirtualItems().map((virtualItem) => {
                              const { exercise, presentation } = filteredExerciseCatalog[virtualItem.index];
                              return (
                                <div
                                  key={virtualItem.key}
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    transform: `translateY(${virtualItem.start}px)`,
                                    paddingBottom: '8px',
                                  }}
                                >
                                  <ExerciseCatalogItem
                                    exercise={exercise}
                                    presentation={presentation}
                                    isSelected={customExercises[activeCustomExerciseIndex]?.exerciseDbId === exercise.id}
                                    onSelect={() => handleSelectExerciseFromCatalog(activeCustomExerciseIndex, { exercise, presentation })}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {!isExerciseCatalogLoading && !isExerciseCatalogApiSearching && !exerciseCatalogError && !filteredExerciseCatalog.length && (
                          <div className="rounded-[20px] border border-dashed border-black/10 px-4 py-8 text-center text-sm font-semibold text-gr dark:border-white/10 dark:text-white/55">
                            Nenhum exercício encontrado para essa busca.
                          </div>
                        )}
                      </div>

                      {hasExerciseCatalogSearch && isExerciseCatalogLoading && filteredExerciseCatalog.length > 0 && (
                        <ExerciseCatalogLoadingState loadedCount={exerciseCatalogLoadedCount} compact />
                      )}

                      {exerciseCatalogError && (
                        <div className="mt-4 rounded-[20px] border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm font-semibold text-red-500">
                          {exerciseCatalogError}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <label className="block text-sm font-bold uppercase tracking-wider text-dk dark:text-white">Exercícios da Série</label>
                        <span className="rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gd">
                          {customExercises.length} selecionado{customExercises.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {customExercises.map((ex, idx) => (
                          <div
                            key={`catalog-builder-${idx}`}
                            onClick={() => setActiveCustomExerciseIndex(idx)}
                            className={cn(
                              'rounded-[20px] border p-3 transition-all',
                              idx === activeCustomExerciseIndex
                                ? 'border-gd/35 bg-gd/[0.09] shadow-[0_14px_28px_rgba(37,99,235,0.10)]'
                                : 'border-black/6 bg-white/60 dark:border-white/10 dark:bg-white/[0.03]',
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-black/6 bg-white/70 dark:border-white/10 dark:bg-black/20">
                                <ResolvedExerciseImage
                                  exerciseName={ex.name}
                                  exerciseId={ex.exerciseDbId}
                                  overrideSrc={ex.image}
                                  alt={ex.name || `Exercício ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                  fallbackClassName="text-gr/30"
                                  iconSize={16}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Exercício {idx + 1}</p>
                                    <p className="mt-1 truncate text-sm font-black text-dk dark:text-white">
                                      {ex.name || 'Toque em um item da biblioteca'}
                                    </p>
                                  </div>
                                  {customExercises.length > 1 && (
                                    <button
                                      type="button"
                                      aria-label={`Remover exercício ${idx + 1}`}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        playSound('UI');
                                        setCustomExercises(customExercises.filter((_, i) => i !== idx));
                                      }}
                                      className="shrink-0 rounded-full bg-red-500 p-2 text-white shadow-md"
                                    >
                                      <X size={12} />
                                    </button>
                                  )}
                                </div>

                                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[170px_minmax(0,1fr)]">
                                  <input
                                    type="text"
                                    placeholder="Repetições"
                                    value={ex.reps}
                                    onChange={(e) => {
                                      const newExs = [...customExercises];
                                      newExs[idx] = { ...newExs[idx], reps: e.target.value };
                                      setCustomExercises(newExs);
                                    }}
                                    className="rounded-lg border border-cd bg-sb px-3 py-2 text-xs font-bold dark:border-white/10 dark:bg-black/20"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Descrição curta ou dica"
                                    value={ex.desc}
                                    onChange={(e) => {
                                      const newExs = [...customExercises];
                                      newExs[idx] = { ...newExs[idx], desc: e.target.value };
                                      setCustomExercises(newExs);
                                    }}
                                    className="rounded-lg border border-cd bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-black/20"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => {
                          playSound('UI');
                          setCustomExercises([...customExercises, createEmptyCustomExercise()]);
                          setActiveCustomExerciseIndex(customExercises.length);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gd/30 py-3 text-xs font-bold text-gd transition-all hover:bg-gd/5"
                      >
                        <Plus size={14} /> Adicionar Exercício
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddCustomWorkout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gd py-4 font-black text-white shadow-lg transition-all hover:bg-gm"
                  >
                    <CheckCircle2 size={20} />
                    Criar Série
                  </button>
                </div>

                <div className="hidden space-y-6">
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
                            <ResolvedExerciseImage
                              exerciseName={ex.name}
                              overrideSrc={ex.image}
                              alt="Preview"
                              className="h-full w-full object-cover"
                              fallbackClassName="text-gr/30"
                              iconSize={16}
                            />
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

