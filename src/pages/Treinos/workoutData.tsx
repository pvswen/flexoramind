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
    desc: 'Ative seu corpo com movimentos fundamentais e crie o hábito da saúde.',
    rounds: 'Corpo inteiro · 3×/semana',
    schedule: {
      1: { focus: 'Corpo Todo A', exercises: [
        ex('Bodyweight_Squat', 'Agachamento Livre', '3×12', 'Desça o quadril com controle e suba com força nos calcanhares.'),
        ex('Pushups', 'Flexão de Braço', '3×10', 'Mantenha o corpo reto e desça o peito com controle total.'),
        ex('One-Arm_Dumbbell_Row', 'Remada Alternada', '3×12', 'Puxe a carga em direção ao abdômen apertando as costas.'),
        ex('Crunches', 'Abdominal Crunch', '3×15', 'Eleve as escápulas do chão focando na contração do abdômen.'),
        ex('Plank', 'Prancha Isométrica', '3×30s', 'Firme o core e mantenha o corpo em linha reta por 30 segundos.'),
      ]},
      3: { focus: 'Corpo Todo B', exercises: [
        ex('Bodyweight_Walking_Lunge', 'Afundo Alternado', '3×12', 'Dê um passo à frente e flexione ambos os joelhos a 90 graus.'),
        ex('Inchworm', 'Caminhada de Mãos', '3×8', 'Caminhe com as mãos até a posição de prancha e retorne.'),
        ex('Hyperextensions_Back_Extensions', 'Superman', '3×12', 'Deitado de bruços, eleve braços e pernas suavemente.'),
        ex('Air_Bike', 'Bicicleta Abdominal', '3×15', 'Alterne cotovelo e joelho opostos em ritmo constante.'),
        ex('Butt_Lift_Bridge', 'Ponte de Glúteo', '3×15', 'Eleve o quadril apertando os glúteos no topo do movimento.'),
      ]},
      5: { focus: 'Corpo Todo C', exercises: [
        ex('Bodyweight_Squat', 'Agachamento Livre', '3×15', 'Execução perfeita focando na estabilidade do tronco.'),
        ex('Pushups', 'Flexão de Braço', '3×12', 'Tente realizar o movimento completo para máxima eficiência.'),
        ex('Side_Bridge', 'Prancha Lateral', '3×20s cada', 'Sustente o quadril elevado e mantenha o corpo alinhado.'),
        ex('Mountain_Climbers', 'Escalador', '3×20', 'Simule uma escalada em ritmo rápido para queimar energia.'),
      ]},
    },
  },

  intermediate: {
    title: 'Intermediário',
    icon: HomeIntermediateLevelIcon,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Evolução consistente com foco em hipertrofia e definição.',
    rounds: 'Empurrar/Puxar/Pernas · 4×/semana',
    schedule: {
      1: { focus: 'Empurrar (Superior)', exercises: [
        ex('Pushups', 'Flexão de Braço', '4×15', 'Controle a descida e exploda na subida para máximo peitoral.'),
        ex('Bench_Dips', 'Mergulho no Banco', '3×12', 'Ótimo para tríceps; use um banco ou cadeira firme.'),
      ]},
      2: { focus: 'Inferiores A', exercises: [
        ex('Bodyweight_Squat', 'Agachamento Livre', '4×15', 'Desça fundo e suba de forma contínua e controlada.'),
        ex('Dumbbell_Lunges', 'Afundo Dinâmico', '3×12 cada', 'Mantenha o equilíbrio e foque na força da perna da frente.'),
        ex('Butt_Lift_Bridge', 'Ponte de Glúteo', '3×15', 'Segure 1 segundo no topo para máxima ativação.'),
      ]},
      4: { focus: 'Puxar (Superior)', exercises: [
        ex('Pullups', 'Barra Fixa', '4×Máx', 'Puxe até o queixo passar a barra; use elástico se necessário.'),
        ex('Chin-Up', 'Barra Supinada', '3×Máx', 'Flexione os bíceps intensamente em cada repetição.'),
        ex('Hyperextensions_Back_Extensions', 'Hiperextensão Lombar', '3×15', 'Fortaleça sua lombar com controle e melhore a postura.'),
      ]},
      5: { focus: 'Abdômen e funcional', exercises: [
        ex('Freehand_Jump_Squat', 'Agachamento com Salto', '3×10', 'Agache e salte de forma explosiva, amorteça a queda suavemente na volta.'),
        ex('Plank', 'Prancha Abdominal', '4×45s', 'Respiração controlada sob tensão máxima do core.'),
        ex('Lying_Leg_Curls', 'Mesa Flexora', '3×12', 'Puxe o rolo em direção aos glúteos focando nos posteriores.'),
        ex('Cross-Body_Crunch', 'Abdominal Cruzado', '3×20', 'Alterne cotovelo ao joelho oposto com controle.'),
      ]},
    },
  },

  advanced: {
    title: 'Avançado',
    icon: HomeAdvancedLevelIcon,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Atinga o seu ápice físico com treinos de alta performance.',
    rounds: 'Empurrar/Puxar/Pernas + potência · 5×/semana',
    schedule: {
      1: { focus: 'Peito & Tríceps', exercises: [
        ex('Pushups', 'Flexão até Falha', '3×Máx', 'Termine o treino esgotando as fibras do peitoral.'),
      ]},
      2: { focus: 'Costas & Bíceps', exercises: [
        ex('Pullups', 'Barra Fixa Aberta', '4×10', 'Amplitude completa para densidade nas dorsais.'),
        ex('Chin-Up', 'Barra Supinada', '4×10', 'Foco total na contração de pico do bíceps.'),
      ]},
      3: { focus: 'Pernas Explosivas', exercises: [
        ex('Freehand_Jump_Squat', 'Agachamento Salto', '4×12', 'Salto máximo seguido de aterrisagem estável.'),
        ex('Barbell_Full_Squat', 'Agachamento Barra', '3×12', 'Use carga se possível para maior recrutamento.'),
      ]},
      4: { focus: 'Ombros e abdômen', exercises: [
        ex('Handstand_Push-Ups', 'Flexão Parada Mão', '4×8', 'Máximo desafio para deltoides e estabilidade.'),
        ex('Plank', 'Prancha com Toque', '4×60s', 'Toque os ombros sem balançar o quadril na prancha.'),
        ex('Air_Bike', 'Bicicleta Abdominal', '3×25', 'Ritmo moderado com máxima amplitude de giro.'),
      ]},
      5: { focus: 'Potência total', exercises: [
        ex('Freehand_Jump_Squat', 'Salto Contínuos', '4×12', 'Mínimo tempo de contato com o solo entre saltos.'),
        ex('Pushups', 'Flexão Dinâmica', '4×15', 'Mantenha um ritmo rápido sem perder a postura.'),
        ex('Mountain_Climbers', 'Escalador Veloz', '4×30s', 'Velocidade de sprint para queima calórica máxima.'),
        ex('Plank', 'Prancha de Ferro', '3×60s', 'Contração total de todos os músculos do corpo.'),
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
    desc: 'Adaptação muscular com equipamentos modernos e seguros.',
    rounds: 'Corpo inteiro · 3×/semana',
    schedule: {
      1: { focus: 'Base Muscular A', exercises: [
        ex('Barbell_Full_Squat', 'Agachamento Barra', '3×12', 'Barra alta, desça com coluna neutra e suba firme.'),
        ex('Barbell_Bench_Press_-_Medium_Grip', 'Supino Reto', '3×12', 'Desça a barra ao peito e empurre com controle.'),
        ex('Seated_Cable_Rows', 'Remada Baixa Polia', '3×12', 'Puxe o triângulo ao abdômen apertando as escápulas.'),
        ex('Standing_Military_Press', 'Desenvolvimento Barra', '3×12', 'Empurre acima da cabeça mantendo o core estável.'),
        ex('Ab_Crunch_Machine', 'Abdominal Máquina', '3×15', 'Contraia o abdômen puxando o peso de forma controlada.'),
      ]},
      3: { focus: 'Base Muscular B', exercises: [
        ex('Leg_Press', 'Leg Press 45°', '3×15', 'Empurre a plataforma sem estender os joelhos totalmente.'),
        ex('Barbell_Incline_Bench_Press_-_Medium_Grip', 'Supino Inclinado', '3×12', 'Foco no peitoral superior para um tórax completo.'),
        ex('Wide-Grip_Lat_Pulldown', 'Puxada Frontal', '3×12', 'Puxe a barra até o queixo sentindo o grande dorsal.'),
        ex('Plank', 'Prancha Abdominal', '3×30s', 'Sustente o corpo firme sem deixar a lombar cair.'),
      ]},
      5: { focus: 'Base Muscular C', exercises: [
        ex('Leg_Extensions', 'Cadeira Extensora', '3×15', 'Estenda as pernas isolando totalmente o quadríceps.'),
        ex('Dips_-_Chest_Version', 'Mergulho Paralelas', '3×10', 'Corpo inclinado para frente para enfatizar o peitoral.'),
        ex('Preacher_Curl', 'Rosca Scott', '3×12', 'Apoie os braços no banco para isolamento total.'),
        ex('Push-Ups_-_Close_Triceps_Position', 'Flexão Diamante', '3×12', 'Mãos juntas formando um diamante para focar no tríceps.'),
      ]},
    },
  },

  intermediate: {
    title: 'Intermediário',
    icon: GymIntermediateLevelIcon,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Intensidade elevada e divisões específicas para hipertrofia.',
    rounds: 'Empurrar/Puxar/Pernas · 4×/semana',
    schedule: {
      1: { focus: 'Empurrar (Peito/Ombro)', exercises: [
        ex('Barbell_Bench_Press_-_Medium_Grip', 'Supino Reto Barra', '4×10', 'Carga desafiadora com técnica perfeita.'),
        ex('Standing_Military_Press', 'Desenvolvimento Militar', '4×10', 'Pressione a barra com força e core travado.'),
        ex('Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head', 'Tríceps Testa', '3×12', 'Deitado, leve a barra em direção à testa.'),
        ex('Triceps_Pushdown', 'Tríceps Corda', '3×15', 'Abra a corda no final para pico de contração.'),
      ]},
      2: { focus: 'Puxar (Costas/Bíceps)', exercises: [
        ex('Seated_Cable_Rows', 'Remada Baixa Polia', '4×10', 'Sinta as costas trabalharem em cada puxada.'),
        ex('Wide-Grip_Lat_Pulldown', 'Puxada Frontal Aberta', '4×10', 'Foque em trazer os cotovelos para baixo.'),
        ex('Barbell_Curl', 'Rosca Direta Barra', '3×12', 'Máximo isolamento sem mover os cotovelos.'),
        ex('Dumbbell_Alternate_Bicep_Curl', 'Rosca Alternada', '3×12', 'Gire o punho no topo para pico de bíceps.'),
      ]},
      4: { focus: 'Pernas Completas', exercises: [
        ex('Barbell_Full_Squat', 'Agachamento Livre', '4×10', 'Gere tensão e suba com potência total.'),
        ex('Leg_Press', 'Leg Press 45°', '4×15', 'Carga alta com controle total na descida.'),
        ex('Leg_Extensions', 'Cadeira Extensora', '3×15', 'Aperte o quadríceps no topo por 1 segundo.'),
        ex('Burpees', 'Burpees', '3×10', 'Movimento dinâmico para condicionamento total.'),
      ]},
      5: { focus: 'Abdômen e força real', exercises: [
        ex('Barbell_Deadlift', 'Levantamento Terra', '3×8', 'Recrute toda a cadeia posterior com força pura.'),
        ex('Ab_Crunch_Machine', 'Abdominal Máquina', '4×15', 'Mantenha a contração constante no abdômen.'),
        ex('Plank', 'Prancha Pró', '4×45s', 'Alinhamento perfeito sem qualquer oscilação.'),
        ex('Hanging_Leg_Raise', 'Elevação de Pernas', '3×15', 'Pernas retas para máxima exigência infra-abdominal.'),
      ]},
    },
  },

  advanced: {
    title: 'Avançado',
    icon: GymAdvancedLevelIcon,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Volume máximo e técnicas avançadas para atletas de elite.',
    rounds: 'Empurrar/Puxar/Pernas + foco · 5×/semana',
    schedule: {
      1: { focus: 'Força de peitoral', exercises: [
        ex('Barbell_Bench_Press_-_Medium_Grip', 'Supino Reto Pesado', '5×6', 'Foco em força máxima com técnica de elite.'),
        ex('Triceps_Pushdown', 'Tríceps Pulley V', '4×12', 'Finalize o tríceps com volume e pump máximo.'),
      ]},
      2: { focus: 'Dorsais em V', exercises: [
        ex('Wide-Grip_Lat_Pulldown', 'Puxada Frontal Larga', '4×10', 'Expansão lateral do grande dorsal.'),
        ex('Barbell_Curl', 'Rosca Direta Pesada', '4×10', 'Bíceps sob tensão máxima de carga.'),
      ]},
      3: { focus: 'Pernas Titânicas', exercises: [
        ex('Barbell_Full_Squat', 'Agachamento Barra Profundo', '5×5', 'Força bruta e estabilidade medidos em carga.'),
        ex('Leg_Press', 'Leg Press de Elite', '4×15', 'Volume alto com cadência controlada 3-0-1.'),
        ex('Leg_Extensions', 'Cadeira Extensora Pro', '4×15', 'Isometria no topo em cada repetição.'),
      ]},
      4: { focus: 'Ombros 3D', exercises: [
        ex('Standing_Military_Press', 'Desenvolvimento Militar', '4×8', 'Potência vertical e estabilidade escapular.'),
        ex('Ab_Crunch_Machine', 'Abdominal Pesado', '4×15', 'Carga progressiva para gomos profundos.'),
        ex('Plank', 'Prancha com Carga', '4×45s', 'Estabilidade de ferro sob carga adicional.'),
      ]},
      5: { focus: 'Cadeia Posterior', exercises: [
        ex('Barbell_Deadlift', 'Levantamento Terra', '4×6', 'O rei dos exercícios para força global.'),
        ex('Adductor', 'Cadeira Adutora', '3×15', 'Fortalecimento da parte interna da coxa.'),
        ex('Hyperextensions_Back_Extensions', 'Hiperextensão Lombar', '3×15', 'Saúde e força para os eretores da espinha.'),
      ]},
    },
  },
};
