import React from 'react';
import { Dumbbell } from 'lucide-react';
import {
  GymAdvancedLevelIcon,
  GymBeginnerLevelIcon,
  GymIntermediateLevelIcon,
  HomeAdvancedLevelIcon,
  HomeBeginnerLevelIcon,
  HomeIntermediateLevelIcon,
} from '../../components/GymWorkoutLevelIcons';

const ex = (id: string, name: string, reps: string, desc: string) => ({
  id, name, reps, desc, icon: React.createElement(Dumbbell, { size: 16 }),
});

export type WorkoutDayPlan = {
  focus: string;
  exercises: ReturnType<typeof ex>[];
};

export type WorkoutPlan = {
  title: string;
  icon: React.ComponentType<any>;
  color: string;
  bg: string;
  border: string;
  desc: string;
  rounds: string;
  schedule: Partial<Record<number, WorkoutDayPlan>>;
};

// ── CASA ──────────────────────────────────────────────────────────────────────

export const WORKOUTS: Record<string, WorkoutPlan> = {
  beginner: {
    title: 'Iniciante',
    icon: HomeBeginnerLevelIcon,
    color: 'text-gd dark:text-gl',
    bg: 'bg-gp dark:bg-gd/20',
    border: 'border-gl/30 dark:border-gd/50',
    desc: 'Sair do sedentarismo, criar hábito e ativar o corpo.',
    rounds: 'Full Body · 3×/semana',
    schedule: {
      1: { focus: 'Full Body A', exercises: [
        ex('hb1a', 'Agachamento livre', '3×12', 'Pés na largura dos ombros; desça o quadril controladamente e suba com força nos calcanhares.'),
        ex('hb1b', 'Flexão de braço (joelho)', '3×10', 'Apoie os joelhos; mãos na largura dos ombros, desça o peito ao chão e empurre.'),
        ex('hb1c', 'Remada com mochila', '3×12', 'Tronco inclinado a 45°; puxe a mochila até o abdômen apertando as escápulas.'),
        ex('hb1d', 'Abdominal crunch', '3×15', 'Deitado; eleve apenas as escápulas do chão contraindo o abdômen.'),
        ex('hb1e', 'Prancha', '3×30s', 'Antebraços no chão; corpo em linha reta, abdômen e glúteos contraídos.'),
      ]},
      3: { focus: 'Full Body B', exercises: [
        ex('hb3a', 'Afundo alternado', '3×10 cada', 'Passo largo à frente; joelho traseiro quase toca o chão, torso ereto.'),
        ex('hb3b', 'Flexão inclinada (pés elevados)', '3×10', 'Pés no sofá ou cadeira; execute a flexão para ativar a parte superior do peito.'),
        ex('hb3c', 'Superman', '3×12', 'Deitado de bruços; eleve simultaneamente braços e pernas e segure 1 segundo.'),
        ex('hb3d', 'Bicicleta abdominal', '3×15', 'Cotovelo toca o joelho oposto de forma alternada e controlada.'),
        ex('hb3e', 'Ponte de glúteos', '3×15', 'Pés no chão; eleve o quadril contraindo glúteos, segure 1s no topo.'),
      ]},
      5: { focus: 'Full Body C', exercises: [
        ex('hb5a', 'Agachamento com pausa', '3×10', 'Agache e segure 2s na posição mais baixa antes de empurrar para cima.'),
        ex('hb5b', 'Flexão de braço normal', '3×12', 'Mãos na largura dos ombros; desça controlado e empurre firme.'),
        ex('hb5c', 'Remada invertida na mesa', '3×10', 'Deitado sob a mesa; puxe o peito até a borda retraindo as escápulas.'),
        ex('hb5d', 'Prancha lateral', '3×20s cada', 'Apoio no antebraço e pé; quadril elevado, corpo em linha reta.'),
        ex('hb5e', 'Mountain climbers', '3×20', 'Em posição de prancha; traga cada joelho alternadamente ao peito em ritmo cadenciado.'),
      ]},
    },
  },

  intermediate: {
    title: 'Intermediário',
    icon: HomeIntermediateLevelIcon,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Hipertrofia com divisão por grupos musculares.',
    rounds: 'Push/Pull/Legs · 4×/semana',
    schedule: {
      1: { focus: 'Superior Push', exercises: [
        ex('hi1a', 'Flexão de braço', '4×15', 'Corpo reto; desça até o peito quase tocar o chão, empurre firme.'),
        ex('hi1b', 'Flexão inclinada (pés elevados)', '3×10', 'Pés elevados em cadeira ou sofá para focar a parte superior do peito.'),
        ex('hi1c', 'Flexão diamante', '3×12', 'Polegares se tocam; enfatiza fortemente o tríceps e peitoral interno.'),
        ex('hi1d', 'Mergulho em cadeira', '3×12', 'Mãos na borda da cadeira atrás; desça flexionando os cotovelos a 90°.'),
        ex('hi1e', 'Elevação lateral com garrafa', '3×15', 'Eleve os braços levemente dobrados até a altura dos ombros.'),
      ]},
      2: { focus: 'Inferior A', exercises: [
        ex('hi2a', 'Agachamento livre', '4×15', 'Profundo; tronco ereto, joelhos alinhados com os pés.'),
        ex('hi2b', 'Afundo alternado', '3×12 cada', 'Alterne as pernas mantendo torso estável e joelho na linha do pé.'),
        ex('hi2c', 'Agachamento sumô', '3×15', 'Pés bem afastados, pontas para fora; desça profundo ativando glúteos e adutores.'),
        ex('hi2d', 'Panturrilha em pé', '4×20', 'Suba ao máximo na ponta dos pés; desça lentamente para maximizar o alongamento.'),
        ex('hi2e', 'Ponte de glúteos', '3×15', 'Quadril elevado, glúteos contraídos no topo por 1s.'),
      ]},
      4: { focus: 'Superior Pull', exercises: [
        ex('hi4a', 'Remada com mochila', '4×12', 'Tronco inclinado; puxe até o abdômen retraindo as escápulas.'),
        ex('hi4b', 'Remada unilateral', '3×10 cada', 'Um joelho e mão apoiados; puxe o peso com o cotovelo próximo ao corpo.'),
        ex('hi4c', 'Superman', '3×15', 'Eleve braços e pernas simultaneamente para ativar o dorso e lombar.'),
        ex('hi4d', 'Curl com garrafa', '3×12', 'Cotovelos fixos ao corpo; flexione trazendo as garrafas até os ombros.'),
        ex('hi4e', 'Face pull com elástico', '3×15', 'Puxe o elástico até a testa retraindo as escápulas e ativando o deltoide posterior.'),
      ]},
      5: { focus: 'Core + Funcional', exercises: [
        ex('hi5a', 'Agachamento com salto', '4×10', 'Agache profundo e exploda em salto vertical; aterrisse suavemente.'),
        ex('hi5b', 'Mountain climbers', '3×20', 'Em prancha; joelhos alternados em ritmo acelerado para elevar a frequência cardíaca.'),
        ex('hi5c', 'Prancha', '4×40s', 'Abdômen contraído, quadril nivelado, respiração controlada.'),
        ex('hi5d', 'Russian twist', '3×20', 'Sentado, tronco inclinado; gire de lado a lado segurando garrafa.'),
        ex('hi5e', 'Bicicleta abdominal', '3×20', 'Cotovelo ao joelho oposto em ritmo lento para máxima ativação do oblíquo.'),
      ]},
    },
  },

  advanced: {
    title: 'Avançado',
    icon: HomeAdvancedLevelIcon,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Alta intensidade com divisão Push/Pull/Legs e Full Power.',
    rounds: 'PPL + Power · 5×/semana',
    schedule: {
      1: { focus: 'Peito + Tríceps', exercises: [
        ex('ha1a', 'Flexão declinada', '4×12', 'Pés elevados; ativa a parte superior do peito com maior intensidade.'),
        ex('ha1b', 'Flexão explosiva', '4×8', 'Empurre com força para as mãos saírem do chão; aterrisse suavemente.'),
        ex('ha1c', 'Flexão diamante', '4×12', 'Polegares se tocam; máxima isolação do tríceps.'),
        ex('ha1d', 'Mergulho em cadeira (pernas estendidas)', '4×12', 'Pernas retas para aumentar a intensidade; desça até os cotovelos a 90°.'),
        ex('ha1e', 'Tríceps no chão', '3×15', 'Deitado; mãos na testa, estenda os cotovelos empurrando para cima.'),
      ]},
      2: { focus: 'Costas + Bíceps', exercises: [
        ex('ha2a', 'Remada com mochila pesada', '4×12', 'Máxima carga; retraia completamente as escápulas a cada repetição.'),
        ex('ha2b', 'Remada unilateral', '4×10 cada', 'Range of motion completo; cotovelo alto no topo da puxada.'),
        ex('ha2c', 'Superman com pausa', '4×12', 'Eleve e segure 2s no topo para maximizar a contração do dorso.'),
        ex('ha2d', 'Curl com garrafa', '4×12', 'Sem balanço; isole a contração do bíceps em todo o range.'),
        ex('ha2e', 'Isometria de remada', '3×20s', 'Segure a mochila contraída contra o abdômen por 20s sob tensão máxima.'),
      ]},
      3: { focus: 'Pernas', exercises: [
        ex('ha3a', 'Agachamento com salto', '4×12', 'Agache profundo e salte com máxima potência; aterrisse com os joelhos flexionados.'),
        ex('ha3b', 'Pistol squat', '3×6 cada', 'Agachamento unilateral completo; braços à frente para equilíbrio.'),
        ex('ha3c', 'Afundo búlgaro', '3×10 cada', 'Pé traseiro no sofá; desça com o joelho da frente alinhado ao pé.'),
        ex('ha3d', 'Agachamento sumô com pausa', '4×12', 'Pés afastados; pausa de 2s na posição mais baixa.'),
        ex('ha3e', 'Panturrilha unilateral', '4×15 cada', 'Em pé sobre um pé; suba ao máximo e desça controladamente.'),
      ]},
      4: { focus: 'Ombros + Core', exercises: [
        ex('ha4a', 'Pike push-up', '4×10', 'Em V invertido; flexione os cotovelos descendo a cabeça ao chão.'),
        ex('ha4b', 'Elevação lateral com garrafa', '3×15', 'Movimento controlado até a altura dos ombros; não balance.'),
        ex('ha4c', 'Prancha', '4×60s', 'Máxima contração do abdômen; sem deixar o quadril cair.'),
        ex('ha4d', 'Russian twist com garrafa', '4×20', 'Gire o tronco de lado a lado de forma explosiva; pés do chão para maior intensidade.'),
        ex('ha4e', 'Bicicleta abdominal', '3×25', 'Ritmo lento para maior ativação do oblíquo.'),
        ex('ha4f', 'Mountain climbers', '3×20', 'Máxima velocidade para elevar a frequência cardíaca.'),
      ]},
      5: { focus: 'Full Power', exercises: [
        ex('ha5a', 'Burpee', '4×10', 'Agache, apoie as mãos, jogue os pés atrás, flexão, pule com os braços acima.'),
        ex('ha5b', 'Agachamento com salto', '4×12', 'Máxima potência; encadeie as repetições sem pausa longa.'),
        ex('ha5c', 'Flexão explosiva', '4×8', 'Palmas batem durante o voo; máxima explosão em cada rep.'),
        ex('ha5d', 'Remada com mochila', '4×12', 'Fluxo contínuo sem pausa no topo; manter tensão constante.'),
        ex('ha5e', 'Prancha com elevação de braço', '3×10 cada', 'Em prancha, eleve um braço de cada vez sem rodar o quadril.'),
      ]},
    },
  },
};

// ── ACADEMIA ──────────────────────────────────────────────────────────────────

export const GYM_WORKOUTS: Record<string, WorkoutPlan> = {
  beginner: {
    title: 'Iniciante',
    icon: GymBeginnerLevelIcon,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    border: 'border-emerald-200 dark:border-emerald-800',
    desc: 'Adaptação muscular e neural com movimentos básicos.',
    rounds: 'Full Body · 3×/semana',
    schedule: {
      1: { focus: 'Full Body A', exercises: [
        ex('gb1a', 'Agachamento livre', '3×12', 'Barra nos ombros; pés na largura dos ombros, desça profundo e suba com força.'),
        ex('gb1b', 'Supino reto', '3×12', 'Barra desce controlada até quase tocar o peito; empurre de volta.'),
        ex('gb1c', 'Remada sentada (polia)', '3×12', 'Puxe o triângulo até o abdômen retraindo as escápulas completamente.'),
        ex('gb1d', 'Desenvolvimento com halteres', '3×12', 'Sente-se; empurre os halteres acima da cabeça até os braços estenderem.'),
        ex('gb1e', 'Abdômen na polia', '3×15', 'Ajoelhado; contraia o abdômen puxando a polia em direção ao chão.'),
      ]},
      3: { focus: 'Full Body B', exercises: [
        ex('gb3a', 'Leg press', '3×15', 'Posicione os pés na largura dos ombros; desça controlado e empurre sem travar os joelhos.'),
        ex('gb3b', 'Supino inclinado', '3×12', 'Banco a 45°; barra desce ao peitoral superior e empurre em arco.'),
        ex('gb3c', 'Puxada frontal', '3×12', 'Puxe a barra até a altura do queixo retraindo as escápulas.'),
        ex('gb3d', 'Elevação lateral', '3×15', 'Halteres ao lado; eleve até a altura dos ombros com cotovelos levemente flexionados.'),
        ex('gb3e', 'Prancha', '3×30s', 'Antebraços no chão; corpo reto, abdômen e glúteos contraídos.'),
      ]},
      5: { focus: 'Full Body C', exercises: [
        ex('gb5a', 'Cadeira extensora', '3×15', 'Sente-se; estenda completamente as pernas e retorne controlado.'),
        ex('gb5b', 'Crucifixo', '3×12', 'Halteres abertos; desça até o alongamento máximo e feche em arco.'),
        ex('gb5c', 'Pulldown (polia alta)', '3×12', 'Puxe a barra até abaixo do queixo ativando o grande dorsal.'),
        ex('gb5d', 'Rosca direta', '3×12', 'Cotovelos fixos ao corpo; flexione trazendo os halteres até os ombros.'),
        ex('gb5e', 'Abdominal crunch na máquina', '3×15', 'Contraia o abdômen puxando o peso; retorne devagar para não soltar a tensão.'),
      ]},
    },
  },

  intermediate: {
    title: 'Intermediário',
    icon: GymIntermediateLevelIcon,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Hipertrofia com divisão Push/Pull/Legs.',
    rounds: 'PPL · 4×/semana',
    schedule: {
      1: { focus: 'Push – Peito / Ombro / Tríceps', exercises: [
        ex('gi1a', 'Supino reto', '4×10', 'Barra até o meio do peitoral; empurre de volta em arco.'),
        ex('gi1b', 'Supino inclinado com halteres', '3×10', 'Banco a 45°; junte os halteres contraindo o peitoral superior.'),
        ex('gi1c', 'Crucifixo', '3×12', 'Aberturas com halteres sentindo o alongamento máximo do peitoral.'),
        ex('gi1d', 'Desenvolvimento com halteres', '4×10', 'Empurre acima da cabeça e desça lentamente até a linha das orelhas.'),
        ex('gi1e', 'Elevação lateral', '3×15', 'Eleve os halteres até os ombros sem balanço.'),
        ex('gi1f', 'Tríceps corda', '3×15', 'Puxe a corda na polia; abra as pontas na parte inferior para máxima extensão.'),
      ]},
      2: { focus: 'Pull – Costas / Bíceps', exercises: [
        ex('gi2a', 'Remada sentada (polia)', '4×10', 'Puxe o triângulo até o abdômen; retraia as escápulas completamente.'),
        ex('gi2b', 'Puxada frontal', '4×10', 'Puxe a barra até o queixo; sinta o dorsal contralateral.'),
        ex('gi2c', 'Remada curvada com barra', '3×10', 'Tronco inclinado; puxe a barra até o abdômen com as costas rígidas.'),
        ex('gi2d', 'Rosca direta com barra', '3×12', 'Cotovelos fixos; suba sem balançar e contraia no topo.'),
        ex('gi2e', 'Rosca martelo', '3×12', 'Pegada neutra; suba e desça controlando a velocidade.'),
      ]},
      4: { focus: 'Pernas', exercises: [
        ex('gi4a', 'Agachamento livre', '4×10', 'Barra nos ombros; desça até as coxas paralelas ao chão.'),
        ex('gi4b', 'Leg press', '4×15', 'Pés na largura dos ombros; desça até os joelhos a 90° e empurre.'),
        ex('gi4c', 'Cadeira extensora', '3×15', 'Estenda completamente e retorne sem deixar o peso cair.'),
        ex('gi4d', 'Cadeira flexora', '3×12', 'Flexione os joelhos puxando o rolete; contraia os isquiotibiais.'),
        ex('gi4e', 'Panturrilha na máquina', '4×20', 'Suba ao máximo e desça lentamente para máximo alongamento.'),
      ]},
      5: { focus: 'Core + Complementar', exercises: [
        ex('gi5a', 'Stiff com halteres', '3×12', 'Tronco inclinado; desça os halteres pela frente das pernas sentindo o isquiotibial.'),
        ex('gi5b', 'Cadeira adutora', '3×15', 'Feche as pernas contraindo os adutores; retorne controlado.'),
        ex('gi5c', 'Prancha', '4×45s', 'Abdômen contraído; sem deixar o quadril cair ou subir.'),
        ex('gi5d', 'Abdominal bicicleta', '3×20', 'Cotovelo ao joelho oposto em ritmo lento e controlado.'),
        ex('gi5e', 'Elevação de pernas deitado', '3×15', 'Pernas retas; eleve até 90° e desça sem tocar o chão.'),
      ]},
    },
  },

  advanced: {
    title: 'Avançado',
    icon: GymAdvancedLevelIcon,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Hipertrofia máxima com sobrecarga progressiva e divisão completa.',
    rounds: 'PPL + Posterior · 5×/semana',
    schedule: {
      1: { focus: 'Peito + Tríceps', exercises: [
        ex('ga1a', 'Supino reto (barra)', '5×6', 'Carga alta; barra até o peitoral, explosivo na subida.'),
        ex('ga1b', 'Supino inclinado (halteres)', '4×10', 'Banco a 45°; amplitude máxima para ativar o peitoral clavicular.'),
        ex('ga1c', 'Crucifixo inclinado', '4×12', 'Alongamento máximo do peitoral superior; contraia no fechamento.'),
        ex('ga1d', 'Fly cross na polia', '3×15', 'Polia alta; feche os braços em arco sentindo o peitoral inferior.'),
        ex('ga1e', 'Tríceps testa', '4×10', 'Barra Z desce à testa; estenda os cotovelos completamente.'),
        ex('ga1f', 'Tríceps corda', '4×12', 'Abra as pontas no final; máxima extensão da cabeça longa.'),
      ]},
      2: { focus: 'Costas + Bíceps', exercises: [
        ex('ga2a', 'Remada curvada (barra)', '5×6', 'Tronco a 45°; puxe até o abdômen retraindo fortemente as escápulas.'),
        ex('ga2b', 'Puxada frontal', '4×10', 'Pegada aberta; puxe até o queixo ativando dorsal e romboides.'),
        ex('ga2c', 'Serrote (halter)', '4×10 cada', 'Joelho e mão no banco; puxe o halter com cotovelo alto.'),
        ex('ga2d', 'Pullover com halter', '3×12', 'Deitado; halter atrás da cabeça, traga pelo arco ativando o dorsal.'),
        ex('ga2e', 'Rosca direta', '4×10', 'Sem balançar; isole a contração do bíceps no topo por 1s.'),
        ex('ga2f', 'Rosca concentrada', '3×12 cada', 'Cotovelo no joelho; máxima contração em cada repetição.'),
      ]},
      3: { focus: 'Pernas – Quadríceps', exercises: [
        ex('ga3a', 'Agachamento livre', '5×5', 'Carga alta; profundo com a coluna neutra.'),
        ex('ga3b', 'Leg press', '4×15', 'Pés médios; desça até os joelhos a 90° e empurre com os calcanhares.'),
        ex('ga3c', 'Cadeira extensora', '4×15', 'Estenda completamente; pausa de 1s no topo.'),
        ex('ga3d', 'Hack squat', '3×12', 'Máquina inclinada; profundo ativando o vasto medial.'),
        ex('ga3e', 'Panturrilha em pé', '4×20', 'Amplitude máxima; desça até o calcanhar ficar abaixo da plataforma.'),
        ex('ga3f', 'Panturrilha sentado', '4×20', 'Sóleo; desça lentamente e suba ao máximo.'),
      ]},
      4: { focus: 'Ombros + Core', exercises: [
        ex('ga4a', 'Desenvolvimento com halteres', '4×10', 'Sentado; empurre acima da cabeça sem arquear a lombar.'),
        ex('ga4b', 'Elevação lateral', '4×15', 'Halteres leves; controle total, cotovelo levemente flexionado.'),
        ex('ga4c', 'Elevação frontal', '3×12', 'Alternado; suba até a altura dos ombros sem balançar.'),
        ex('ga4d', 'Face pull', '3×15', 'Polia alta; puxe até a testa abrindo os cotovelos, ativando deltoide posterior.'),
        ex('ga4e', 'Prancha', '4×60s', 'Abdômen rígido; sem qualquer compensação.'),
        ex('ga4f', 'Abdominal bicicleta', '4×20', 'Lento; cotovelo ao joelho oposto com máxima rotação.'),
        ex('ga4g', 'Russian twist', '3×25', 'Segure anilha; gire o tronco com controle.'),
      ]},
      5: { focus: 'Posterior + Funcional', exercises: [
        ex('ga5a', 'Stiff (barra)', '4×8', 'Tronco inclinado; desça com as costas rígidas sentindo o isquiotibial.'),
        ex('ga5b', 'Levantamento terra', '4×6', 'Carga alta; empurre o chão com os pés, não apenas puxe a barra.'),
        ex('ga5c', 'Mesa flexora', '4×12', 'Flexione completamente e retorne sem soltar o peso.'),
        ex('ga5d', 'Agachamento romeno', '3×10', 'Unilateral ou com halteres; controle no excêntrico.'),
        ex('ga5e', 'Cadeira adutora', '3×15', 'Feche as pernas completamente; retorno controlado.'),
        ex('ga5f', 'Hiperextensão', '3×15', 'Eleve o tronco até ficar em linha com o quadril; não hiperestenda.'),
      ]},
    },
  },
};
