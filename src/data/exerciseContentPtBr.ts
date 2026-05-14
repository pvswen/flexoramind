export type ExerciseContentPtBr = {
  id: string;
  title: string;
  description: string;
  instructions: string[];
  aliases: string[];
  image: string;
};

const freeExerciseDbImage = (id: string) =>
  `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${id}/0.jpg`;

export const EXERCISE_CONTENT_PT_BR: Record<string, ExerciseContentPtBr> = {
  Ab_Crunch_Machine: {
    id: 'Ab_Crunch_Machine',
    title: 'Abdominal na máquina',
    description: 'Fortalece o abdômen com carga guiada, mantendo o movimento controlado e seguro.',
    instructions: [
      'Ajuste a carga e apoie os pés e braços nos suportes da máquina.',
      'Contraia o abdômen para aproximar o tronco das pernas.',
      'Volte devagar, sem relaxar totalmente a tensão no abdômen.',
    ],
    aliases: ['abdominal maquina', 'abdominal na maquina', 'crunch maquina', 'abdomen maquina'],
    image: freeExerciseDbImage('Ab_Crunch_Machine'),
  },
  Adductor: {
    id: 'Adductor',
    title: 'Cadeira adutora',
    description: 'Trabalha a parte interna das coxas, ajudando na estabilidade do quadril.',
    instructions: [
      'Sente-se com a lombar apoiada e ajuste as almofadas nas pernas.',
      'Aproxime as pernas contra a resistência sem tirar o quadril do banco.',
      'Retorne com controle até sentir alongar a parte interna das coxas.',
    ],
    aliases: ['adutora', 'cadeira adutora', 'parte interna da coxa', 'adutor'],
    image: freeExerciseDbImage('Adductor'),
  },
  Air_Bike: {
    id: 'Air_Bike',
    title: 'Bicicleta abdominal',
    description: 'Ativa abdômen e oblíquos com alternância de pernas e rotação de tronco.',
    instructions: [
      'Deite-se de barriga para cima com as mãos próximas à cabeça.',
      'Leve um cotovelo em direção ao joelho oposto enquanto estende a outra perna.',
      'Alterne os lados mantendo o abdômen contraído e o pescoço relaxado.',
    ],
    aliases: ['bicicleta abdominal', 'air bike', 'abdominal bicicleta', 'obliquos'],
    image: freeExerciseDbImage('Air_Bike'),
  },
  'Barbell_Bench_Press_-_Medium_Grip': {
    id: 'Barbell_Bench_Press_-_Medium_Grip',
    title: 'Supino reto com barra',
    description: 'Exercício base para peitoral, tríceps e ombros, com foco em força de empurrar.',
    instructions: [
      'Deite no banco com os pés firmes no chão e as escápulas encaixadas.',
      'Desça a barra até a linha do peito com controle.',
      'Empurre a barra para cima sem perder a estabilidade dos ombros.',
    ],
    aliases: ['supino reto', 'supino barra', 'bench press', 'peitoral'],
    image: freeExerciseDbImage('Barbell_Bench_Press_-_Medium_Grip'),
  },
  Barbell_Curl: {
    id: 'Barbell_Curl',
    title: 'Rosca direta com barra',
    description: 'Isola o bíceps com barra, favorecendo força e controle nos braços.',
    instructions: [
      'Segure a barra com as palmas voltadas para cima e cotovelos próximos ao corpo.',
      'Flexione os cotovelos levando a barra em direção ao peito.',
      'Desça devagar sem balançar o tronco.',
    ],
    aliases: ['rosca direta', 'rosca barra', 'barbell curl', 'biceps'],
    image: freeExerciseDbImage('Barbell_Curl'),
  },
  Barbell_Deadlift: {
    id: 'Barbell_Deadlift',
    title: 'Levantamento terra',
    description: 'Movimento completo para cadeia posterior, costas, glúteos e força geral.',
    instructions: [
      'Posicione a barra próxima às canelas e mantenha a coluna neutra.',
      'Empurre o chão com os pés e estenda quadril e joelhos ao mesmo tempo.',
      'Desça a barra próxima ao corpo, controlando todo o movimento.',
    ],
    aliases: ['levantamento terra', 'terra', 'deadlift', 'cadeia posterior'],
    image: freeExerciseDbImage('Barbell_Deadlift'),
  },
  Barbell_Full_Squat: {
    id: 'Barbell_Full_Squat',
    title: 'Agachamento com barra',
    description: 'Fortalece pernas e glúteos com grande demanda de estabilidade do tronco.',
    instructions: [
      'Apoie a barra nas costas e mantenha os pés firmes na largura dos ombros.',
      'Desça o quadril mantendo joelhos alinhados aos pés.',
      'Suba empurrando o chão e mantendo o peito aberto.',
    ],
    aliases: ['agachamento barra', 'agachamento livre', 'squat', 'pernas'],
    image: freeExerciseDbImage('Barbell_Full_Squat'),
  },
  'Barbell_Incline_Bench_Press_-_Medium_Grip': {
    id: 'Barbell_Incline_Bench_Press_-_Medium_Grip',
    title: 'Supino inclinado com barra',
    description: 'Dá ênfase à parte superior do peitoral, com participação de ombros e tríceps.',
    instructions: [
      'Ajuste o banco inclinado e estabilize pés, costas e escápulas.',
      'Desça a barra até a parte superior do peito.',
      'Empurre a barra para cima mantendo o controle da trajetória.',
    ],
    aliases: ['supino inclinado', 'supino superior', 'peitoral superior', 'incline bench press'],
    image: freeExerciseDbImage('Barbell_Incline_Bench_Press_-_Medium_Grip'),
  },
  Bench_Dips: {
    id: 'Bench_Dips',
    title: 'Mergulho no banco',
    description: 'Trabalha tríceps usando o peso corporal, com apoio em banco ou cadeira firme.',
    instructions: [
      'Apoie as mãos no banco e mantenha os pés à frente.',
      'Flexione os cotovelos descendo o corpo com controle.',
      'Empurre o banco para estender os braços sem travar agressivamente os cotovelos.',
    ],
    aliases: ['mergulho banco', 'bench dips', 'triceps banco', 'dips banco'],
    image: freeExerciseDbImage('Bench_Dips'),
  },
  Bodyweight_Squat: {
    id: 'Bodyweight_Squat',
    title: 'Agachamento livre',
    description: 'Movimento fundamental para pernas e glúteos, usando apenas o peso do corpo.',
    instructions: [
      'Fique em pé com os pés na largura dos ombros.',
      'Desça o quadril como se fosse sentar, mantendo o peito aberto.',
      'Suba empurrando o chão com os pés e contraindo os glúteos.',
    ],
    aliases: ['agachamento', 'agachamento livre', 'squat', 'bodyweight squat'],
    image: freeExerciseDbImage('Bodyweight_Squat'),
  },
  Bodyweight_Walking_Lunge: {
    id: 'Bodyweight_Walking_Lunge',
    title: 'Afundo alternado',
    description: 'Fortalece pernas e glúteos com trabalho unilateral e equilíbrio.',
    instructions: [
      'Dê um passo à frente mantendo o tronco ereto.',
      'Flexione os dois joelhos até formar ângulos próximos de 90 graus.',
      'Volte ou avance alternando as pernas com controle.',
    ],
    aliases: ['afundo', 'passada', 'lunge', 'afundo alternado'],
    image: freeExerciseDbImage('Bodyweight_Walking_Lunge'),
  },
  Burpees: {
    id: 'Burpees',
    title: 'Burpee',
    description: 'Exercício funcional de corpo inteiro para condicionamento, potência e resistência.',
    instructions: [
      'Agache e apoie as mãos no chão.',
      'Leve os pés para trás até a posição de prancha.',
      'Retorne os pés para perto das mãos e finalize com um salto controlado.',
    ],
    aliases: ['burpee', 'burpees', 'condicionamento', 'funcional'],
    image: freeExerciseDbImage('Burpees'),
  },
  Butt_Lift_Bridge: {
    id: 'Butt_Lift_Bridge',
    title: 'Ponte de glúteo',
    description: 'Ativa glúteos e posteriores, ajudando na estabilidade do quadril.',
    instructions: [
      'Deite-se com os joelhos dobrados e pés apoiados no chão.',
      'Eleve o quadril contraindo os glúteos no topo.',
      'Desça devagar sem perder o alinhamento dos joelhos.',
    ],
    aliases: ['ponte gluteo', 'ponte de gluteo', 'glute bridge', 'quadril'],
    image: freeExerciseDbImage('Butt_Lift_Bridge'),
  },
  'Chin-Up': {
    id: 'Chin-Up',
    title: 'Barra fixa supinada',
    description: 'Variação da barra fixa com mais participação de bíceps e dorsais.',
    instructions: [
      'Segure a barra com as palmas voltadas para você.',
      'Puxe o corpo até o queixo passar a barra.',
      'Desça com controle até estender os braços sem relaxar os ombros.',
    ],
    aliases: ['barra supinada', 'chin up', 'barra fixa supinada', 'biceps costas'],
    image: freeExerciseDbImage('Chin-Up'),
  },
  'Cross-Body_Crunch': {
    id: 'Cross-Body_Crunch',
    title: 'Abdominal cruzado',
    description: 'Trabalha abdômen e oblíquos com rotação controlada do tronco.',
    instructions: [
      'Deite-se com joelhos flexionados e mãos próximas à cabeça.',
      'Leve um ombro em direção ao joelho oposto.',
      'Alterne os lados sem puxar o pescoço.',
    ],
    aliases: ['abdominal cruzado', 'cross body crunch', 'obliquos', 'crunch cruzado'],
    image: freeExerciseDbImage('Cross-Body_Crunch'),
  },
  Crunches: {
    id: 'Crunches',
    title: 'Abdominal crunch',
    description: 'Exercício simples para fortalecer a parte superior do abdômen.',
    instructions: [
      'Deite-se com joelhos flexionados e pés apoiados.',
      'Eleve as escápulas do chão contraindo o abdômen.',
      'Retorne com controle sem descansar completamente.',
    ],
    aliases: ['abdominal', 'crunch', 'abdominal crunch', 'abdomen'],
    image: freeExerciseDbImage('Crunches'),
  },
  'Dips_-_Chest_Version': {
    id: 'Dips_-_Chest_Version',
    title: 'Mergulho nas paralelas',
    description: 'Trabalha peitoral, tríceps e ombros usando o peso corporal.',
    instructions: [
      'Apoie-se nas barras paralelas com braços estendidos.',
      'Incline levemente o tronco e desça flexionando os cotovelos.',
      'Suba empurrando as barras até recuperar o controle no topo.',
    ],
    aliases: ['paralelas', 'mergulho paralelas', 'dips', 'peitoral triceps'],
    image: freeExerciseDbImage('Dips_-_Chest_Version'),
  },
  Dumbbell_Alternate_Bicep_Curl: {
    id: 'Dumbbell_Alternate_Bicep_Curl',
    title: 'Rosca alternada com halteres',
    description: 'Fortalece o bíceps alternando os braços e controlando a rotação do punho.',
    instructions: [
      'Segure um halter em cada mão com os braços ao lado do corpo.',
      'Flexione um cotovelo por vez levando o halter em direção ao ombro.',
      'Desça com controle e alterne o lado.',
    ],
    aliases: ['rosca alternada', 'rosca halteres', 'biceps halteres', 'alternate curl'],
    image: freeExerciseDbImage('Dumbbell_Alternate_Bicep_Curl'),
  },
  Dumbbell_Lunges: {
    id: 'Dumbbell_Lunges',
    title: 'Afundo com halteres',
    description: 'Variação do afundo com carga para intensificar pernas e glúteos.',
    instructions: [
      'Segure os halteres ao lado do corpo e dê um passo à frente.',
      'Desça até os joelhos ficarem próximos de 90 graus.',
      'Suba empurrando o chão com a perna da frente.',
    ],
    aliases: ['afundo halteres', 'lunge halteres', 'passada com halteres', 'pernas gluteos'],
    image: freeExerciseDbImage('Dumbbell_Lunges'),
  },
  Freehand_Jump_Squat: {
    id: 'Freehand_Jump_Squat',
    title: 'Agachamento com salto',
    description: 'Combina força de pernas com potência e condicionamento.',
    instructions: [
      'Agache mantendo o tronco firme e os pés bem apoiados.',
      'Salte de forma explosiva usando a força das pernas.',
      'Aterrisse suavemente e já prepare a próxima repetição.',
    ],
    aliases: ['agachamento salto', 'jump squat', 'salto', 'potencia pernas'],
    image: freeExerciseDbImage('Freehand_Jump_Squat'),
  },
  'Handstand_Push-Ups': {
    id: 'Handstand_Push-Ups',
    title: 'Flexão em parada de mão',
    description: 'Exercício avançado para ombros, tríceps e estabilidade do core.',
    instructions: [
      'Fique em parada de mão, preferencialmente com apoio de parede.',
      'Flexione os cotovelos descendo a cabeça com controle.',
      'Empurre o chão até estender os braços novamente.',
    ],
    aliases: ['flexao parada de mao', 'handstand push up', 'ombros', 'flexao invertida'],
    image: freeExerciseDbImage('Handstand_Push-Ups'),
  },
  Hanging_Leg_Raise: {
    id: 'Hanging_Leg_Raise',
    title: 'Elevação de pernas suspenso',
    description: 'Exige abdômen e flexores do quadril com o corpo pendurado na barra.',
    instructions: [
      'Pendure-se na barra com os ombros firmes.',
      'Eleve as pernas à frente sem balançar o corpo.',
      'Desça devagar mantendo o abdômen ativo.',
    ],
    aliases: ['elevacao de pernas', 'hanging leg raise', 'abdominal na barra', 'infra abdominal'],
    image: freeExerciseDbImage('Hanging_Leg_Raise'),
  },
  Hyperextensions_Back_Extensions: {
    id: 'Hyperextensions_Back_Extensions',
    title: 'Hiperextensão lombar',
    description: 'Fortalece lombar, glúteos e posteriores com extensão controlada do tronco.',
    instructions: [
      'Apoie o corpo no banco de hiperextensão com quadril livre.',
      'Desça o tronco mantendo a coluna neutra.',
      'Suba até alinhar o corpo, sem exagerar a extensão lombar.',
    ],
    aliases: ['hiperextensao', 'hiperextensao lombar', 'back extension', 'lombar'],
    image: freeExerciseDbImage('Hyperextensions_Back_Extensions'),
  },
  Inchworm: {
    id: 'Inchworm',
    title: 'Caminhada de mãos',
    description: 'Mobiliza cadeia posterior e ativa ombros, abdômen e estabilidade corporal.',
    instructions: [
      'Comece em pé e incline o tronco até tocar o chão com as mãos.',
      'Caminhe com as mãos até chegar à posição de prancha.',
      'Volte caminhando com as mãos ou aproximando os pés com controle.',
    ],
    aliases: ['caminhada de maos', 'inchworm', 'mobilidade', 'prancha caminhada'],
    image: freeExerciseDbImage('Inchworm'),
  },
  Leg_Extensions: {
    id: 'Leg_Extensions',
    title: 'Cadeira extensora',
    description: 'Isola o quadríceps, ajudando a fortalecer a frente das coxas.',
    instructions: [
      'Ajuste o banco e posicione o rolo próximo ao tornozelo.',
      'Estenda os joelhos até contrair bem o quadríceps.',
      'Desça com controle sem deixar a carga bater.',
    ],
    aliases: ['cadeira extensora', 'extensora', 'leg extension', 'quadriceps'],
    image: freeExerciseDbImage('Leg_Extensions'),
  },
  Leg_Press: {
    id: 'Leg_Press',
    title: 'Leg press',
    description: 'Trabalha pernas e glúteos com apoio guiado, permitindo boa progressão de carga.',
    instructions: [
      'Apoie os pés na plataforma e mantenha a lombar encostada.',
      'Desça a plataforma até um ponto confortável e seguro.',
      'Empurre com os pés sem travar totalmente os joelhos.',
    ],
    aliases: ['leg press', 'leg 45', 'pernas', 'quadriceps gluteos'],
    image: freeExerciseDbImage('Leg_Press'),
  },
  'Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head': {
    id: 'Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head',
    title: 'Tríceps testa',
    description: 'Isola o tríceps com barra, exigindo cotovelos estáveis e controle na descida.',
    instructions: [
      'Deite no banco segurando a barra com pegada fechada.',
      'Flexione os cotovelos levando a barra em direção à testa ou atrás da cabeça.',
      'Estenda os braços usando o tríceps, sem abrir demais os cotovelos.',
    ],
    aliases: ['triceps testa', 'triceps barra', 'skull crusher', 'triceps'],
    image: freeExerciseDbImage('Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head'),
  },
  Lying_Leg_Curls: {
    id: 'Lying_Leg_Curls',
    title: 'Mesa flexora',
    description: 'Isola os posteriores de coxa com flexão de joelhos na máquina.',
    instructions: [
      'Deite na máquina e ajuste o rolo próximo aos tornozelos.',
      'Flexione os joelhos levando o rolo em direção aos glúteos.',
      'Retorne devagar sentindo alongar os posteriores.',
    ],
    aliases: ['mesa flexora', 'flexora', 'leg curl', 'posterior de coxa'],
    image: freeExerciseDbImage('Lying_Leg_Curls'),
  },
  Mountain_Climbers: {
    id: 'Mountain_Climbers',
    title: 'Escalador',
    description: 'Exercício de core e cardio feito em prancha com alternância rápida das pernas.',
    instructions: [
      'Entre em posição de prancha com mãos abaixo dos ombros.',
      'Traga um joelho por vez em direção ao peito.',
      'Alterne as pernas mantendo quadril estável e abdômen firme.',
    ],
    aliases: ['escalador', 'mountain climber', 'cardio', 'prancha dinamica'],
    image: freeExerciseDbImage('Mountain_Climbers'),
  },
  'One-Arm_Dumbbell_Row': {
    id: 'One-Arm_Dumbbell_Row',
    title: 'Remada unilateral com halter',
    description: 'Fortalece dorsais e costas com foco unilateral e boa amplitude.',
    instructions: [
      'Apoie uma mão e um joelho no banco, mantendo a coluna neutra.',
      'Puxe o halter em direção ao quadril.',
      'Desça com controle até alongar as costas sem perder postura.',
    ],
    aliases: ['remada unilateral', 'remada halter', 'one arm row', 'costas'],
    image: freeExerciseDbImage('One-Arm_Dumbbell_Row'),
  },
  Plank: {
    id: 'Plank',
    title: 'Prancha',
    description: 'Exercício isométrico para abdômen, lombar e estabilidade do corpo inteiro.',
    instructions: [
      'Apoie antebraços e pontas dos pés no chão.',
      'Mantenha corpo alinhado da cabeça aos calcanhares.',
      'Contraia abdômen e glúteos durante todo o tempo.',
    ],
    aliases: ['prancha', 'plank', 'prancha abdominal', 'core'],
    image: freeExerciseDbImage('Plank'),
  },
  Preacher_Curl: {
    id: 'Preacher_Curl',
    title: 'Rosca Scott',
    description: 'Isola o bíceps com apoio dos braços, reduzindo balanço do tronco.',
    instructions: [
      'Apoie os braços no banco Scott e segure a barra ou halteres.',
      'Flexione os cotovelos até contrair bem o bíceps.',
      'Desça devagar até quase estender os braços.',
    ],
    aliases: ['rosca scott', 'preacher curl', 'biceps scott', 'rosca banco'],
    image: freeExerciseDbImage('Preacher_Curl'),
  },
  Pullups: {
    id: 'Pullups',
    title: 'Barra fixa',
    description: 'Exercício de peso corporal para dorsais, bíceps e força de puxada.',
    instructions: [
      'Segure a barra com pegada firme e braços estendidos.',
      'Puxe o corpo até o queixo passar a barra.',
      'Desça com controle mantendo os ombros ativos.',
    ],
    aliases: ['barra fixa', 'pull up', 'pullup', 'costas biceps'],
    image: freeExerciseDbImage('Pullups'),
  },
  Pushups: {
    id: 'Pushups',
    title: 'Flexão de braço',
    description: 'Trabalha peitoral, tríceps, ombros e core usando o peso corporal.',
    instructions: [
      'Apoie as mãos no chão um pouco além da largura dos ombros.',
      'Mantenha o corpo em linha reta e abdômen contraído.',
      'Desça o peito com controle e empurre o chão para subir.',
    ],
    aliases: ['flexao', 'flexao de braco', 'push up', 'peitoral'],
    image: freeExerciseDbImage('Pushups'),
  },
  'Push-Ups_-_Close_Triceps_Position': {
    id: 'Push-Ups_-_Close_Triceps_Position',
    title: 'Flexão diamante',
    description: 'Variação da flexão com maior ênfase em tríceps e centro do peitoral.',
    instructions: [
      'Aproxime as mãos abaixo do peito, formando um triângulo ou diamante.',
      'Mantenha o corpo alinhado e desça com controle.',
      'Empurre o chão focando no tríceps.',
    ],
    aliases: ['flexao diamante', 'flexao triceps', 'diamond push up', 'triceps'],
    image: freeExerciseDbImage('Push-Ups_-_Close_Triceps_Position'),
  },
  Seated_Cable_Rows: {
    id: 'Seated_Cable_Rows',
    title: 'Remada baixa na polia',
    description: 'Fortalece costas com foco em dorsais, romboides e retração das escápulas.',
    instructions: [
      'Sente-se na polia com coluna neutra e pés apoiados.',
      'Puxe o pegador em direção ao abdômen retraindo as escápulas.',
      'Retorne devagar até alongar as costas sem curvar a lombar.',
    ],
    aliases: ['remada baixa', 'remada polia', 'seated cable row', 'costas'],
    image: freeExerciseDbImage('Seated_Cable_Rows'),
  },
  Side_Bridge: {
    id: 'Side_Bridge',
    title: 'Prancha lateral',
    description: 'Fortalece oblíquos e estabilidade lateral do tronco.',
    instructions: [
      'Apoie um antebraço no chão e alinhe ombro, quadril e pés.',
      'Eleve o quadril mantendo o corpo em linha reta.',
      'Sustente a posição respirando de forma controlada.',
    ],
    aliases: ['prancha lateral', 'side plank', 'side bridge', 'obliquos'],
    image: freeExerciseDbImage('Side_Bridge'),
  },
  Standing_Military_Press: {
    id: 'Standing_Military_Press',
    title: 'Desenvolvimento militar',
    description: 'Movimento de empurrar acima da cabeça para ombros, tríceps e estabilidade do core.',
    instructions: [
      'Segure a barra na altura dos ombros com abdômen firme.',
      'Empurre a barra acima da cabeça sem inclinar demais o tronco.',
      'Desça com controle até a posição inicial.',
    ],
    aliases: ['desenvolvimento militar', 'desenvolvimento barra', 'military press', 'ombros'],
    image: freeExerciseDbImage('Standing_Military_Press'),
  },
  Triceps_Pushdown: {
    id: 'Triceps_Pushdown',
    title: 'Tríceps na polia',
    description: 'Isola o tríceps com cabo, mantendo cotovelos fixos ao lado do corpo.',
    instructions: [
      'Segure a barra ou corda na polia alta com cotovelos próximos ao tronco.',
      'Empurre o acessório para baixo até estender os braços.',
      'Volte devagar sem deixar os cotovelos avançarem.',
    ],
    aliases: ['triceps polia', 'triceps pulley', 'triceps pushdown', 'corda triceps'],
    image: freeExerciseDbImage('Triceps_Pushdown'),
  },
  'Wide-Grip_Lat_Pulldown': {
    id: 'Wide-Grip_Lat_Pulldown',
    title: 'Puxada frontal aberta',
    description: 'Trabalha dorsais com pegada aberta, ajudando na largura das costas.',
    instructions: [
      'Sente-se na máquina e segure a barra com pegada aberta.',
      'Puxe a barra em direção à parte superior do peito.',
      'Suba com controle até alongar as dorsais sem perder postura.',
    ],
    aliases: ['puxada frontal', 'puxada aberta', 'lat pulldown', 'dorsais'],
    image: freeExerciseDbImage('Wide-Grip_Lat_Pulldown'),
  },
};

export const REQUIRED_WORKOUT_EXERCISE_IDS = Object.freeze(Object.keys(EXERCISE_CONTENT_PT_BR));

export const getExerciseContentPtBr = (id?: string | null): ExerciseContentPtBr | null => {
  if (!id) return null;
  return EXERCISE_CONTENT_PT_BR[id] || null;
};
