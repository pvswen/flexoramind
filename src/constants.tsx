import {
  Calendar, Brain, Trophy, CheckSquare, Dumbbell, Utensils, Target, Heart,
  Settings, Edit3, Activity, Flame, TrendingUp, Share2, Smile, User, Droplets,
  Leaf, Star, Crown, Medal, CheckCircle2, Droplet, Frown, Meh, Laugh, Book, Zap, X, Sun, Moon, SmilePlus, Wind, MessageCircle,
  BookOpen, GlassWater, Drumstick, Carrot, Ban, Smartphone, BedDouble, Clock, HeartPulse, ClipboardList, Anchor, Lightbulb, Apple, Coffee, MessageSquare
} from 'lucide-react';
import {
  LevelBeginnerIcon, LevelApprenticeIcon, LevelCommittedIcon, LevelDedicatedIcon, LevelMasterIcon, LevelLegendaryIcon
} from './components/Icons';

export const QUOTES = [
  "Cada pequena escolha que você faz hoje molda a versão mais saudável de amanhã.",
  "Disciplina é a ponte entre seus objetivos e suas conquistas.",
  "Você não precisa ser perfeito — precisa ser consistente.",
  "O maior erro é desistir porque o progresso é lento. Lento ainda é progresso.",
  "Cuide do seu corpo como se fosse o único lugar que você tem para viver.",
  "Hábitos pequenos criam transformações grandes. Confie no processo.",
  "Você é capaz de muito mais do que imagina. Prove isso hoje.",
  "O bem-estar não é um destino, é uma jornada de escolhas diárias.",
  "Cada dia que você se levanta e tenta é uma vitória que merece ser celebrada.",
  "Seu futuro eu agradece pelas decisões que você toma agora.",
  "A motivação começa a jornada, mas os hábitos a mantêm.",
  "Transformar o corpo começa por transformar a mente.",
  "Não compare sua jornada com a de ninguém.",
  "Energia e disposição não são presentes — são resultados.",
  "O desconforto de hoje é a força de amanhã.",
  "Você merece sentir-se bem no seu próprio corpo.",
  "Cada refeição saudável é um ato de amor próprio.",
  "Quando a motivação faltar, lembre-se do porquê você começou.",
  "Resultados extraordinários vêm de ações ordinárias bem praticadas.",
  "Você está escrevendo uma nova história. Faça cada capítulo valer.",
  "O sono é a recuperação que seu corpo merece.",
  "Estresse é inevitável. Como você responde é o que importa.",
  "Hidratação, movimento, descanso e gratidão — os quatro pilares.",
  "Você já chegou até aqui. Isso diz muito sobre você.",
  "Cada dia saudável somado cria uma vida inteiramente diferente.",
  "Seu corpo é uma obra em constante evolução. Cuide dele.",
  "A consistência que ninguém vê cria resultados que todos admiram.",
  "Desafios provam que você está crescendo. Enfrente hoje com tudo.",
  "Você transformou seus hábitos. Agora eles transformam você.",
  "Cada dia é uma nova oportunidade. Você é capaz de conquistas incríveis!"
];

export const MODULES = [
  {
    id: 'm', icon: <Brain size={20} />, title: 'Mentalidade', color: '#9fc19f', tasks: [
      { text: 'Escrevi 3 gratidões no diário', icon: <Heart size={16} />, actionTab: 'diario' },
      { text: 'Fiz meditação ou respiração consciente (5 min)', icon: <Wind size={16} />, actionTab: 'meditacao' },
      { text: 'Visualizei meu objetivo de bem-estar', icon: <Target size={16} /> },
      { text: 'Li ou ouvi algo inspirador por 10 minutos', icon: <BookOpen size={16} /> }
    ]
  },
  {
    id: 'a', icon: <Apple size={20} />, title: 'Alimentação', color: '#9bc1b5', tasks: [
      { text: 'Bebi pelo menos 2L de água', icon: <GlassWater size={16} /> },
      { text: 'Comi proteína nas refeições principais', icon: <Drumstick size={16} /> },
      { text: 'Consumi frutas e vegetais (2+ refeições)', icon: <Carrot size={16} /> },
      { text: 'Evitei ultraprocessados e refrigerantes', icon: <Ban size={16} /> }
    ]
  },
  {
    id: 's', icon: <Moon size={20} />, title: 'Sono', color: '#a08eb1', tasks: [
      { text: 'Desliguei telas 30 min antes de dormir', icon: <Smartphone size={16} /> },
      { text: 'Fiz minha rotina noturna', icon: <BedDouble size={16} /> },
      { text: 'Dormi entre 7 e 9 horas', icon: <Clock size={16} /> },
      { text: 'Acordei no horário definido', icon: <Sun size={16} /> }
    ]
  },
  {
    id: 'e', icon: <HeartPulse size={20} />, title: 'Estresse', color: '#cfbca6', tasks: [
      { text: 'Pratiquei exercício de respiração', icon: <Wind size={16} /> },
      { text: 'Tirei pausa consciente de 5 min', icon: <Coffee size={16} /> },
      { text: 'Fiz algo que me deu alegria', icon: <Smile size={16} /> },
      { text: 'Escrevi sobre como me senti', icon: <Edit3 size={16} /> }
    ]
  },
  {
    id: 'h', icon: <CheckCircle2 size={20} />, title: 'Hábitos', color: '#cfc9a6', tasks: [
      { text: 'Revisei meu diário de hábitos', icon: <ClipboardList size={16} /> },
      { text: 'Preparei ambiente para amanhã', icon: <Settings size={16} /> },
      { text: 'Pratiquei meu hábito âncora do dia', icon: <Anchor size={16} /> },
      { text: 'Refleti sobre o que funcionou bem', icon: <Lightbulb size={16} /> }
    ]
  }
];

export const TOTAL_TASKS = MODULES.reduce((a, m) => a + m.tasks.length, 0);

export const LEVELS = [
  { min: 0, name: 'Iniciante', icon: <LevelBeginnerIcon />, desc: 'Você está começando!' },
  { min: 201, name: 'Aprendiz', icon: <LevelApprenticeIcon />, desc: 'Os hábitos estão se formando!' },
  { min: 501, name: 'Comprometido', icon: <LevelCommittedIcon />, desc: 'Sua consistência é notável!' },
  { min: 1001, name: 'Dedicado', icon: <LevelDedicatedIcon />, desc: 'Você é uma inspiração!' },
  { min: 2001, name: 'Mestre', icon: <LevelMasterIcon />, desc: 'Você dominou o método!' },
  { min: 5001, name: 'Lendário', icon: <LevelLegendaryIcon />, desc: 'Lenda viva da saúde!' }
];

export const MISSIONS = [
  { id: 'w1', icon: <Calendar size={24} />, title: '5 Dias Completos', desc: 'Complete 100% do checklist em 5 dias', target: 5, xp: 200 },
  { id: 'w2', icon: <Heart size={24} />, title: 'Registro de 7 Dias', desc: 'Registre humor e energia em 7 dias diferentes', target: 7, xp: 150 },
  { id: 'w3', icon: <Edit3 size={24} />, title: '3 Entradas no Diário', desc: 'Escreva reflexões pessoais em 3 dias', target: 3, xp: 100 },
  { id: 'w4', icon: <Droplets size={24} />, title: 'Hidratação Consistente', desc: 'Complete a tarefa de água por 7 dias', target: 7, xp: 120 },
  { id: 'w5', icon: <Smartphone size={24} />, title: 'Instalar Aplicativo', desc: 'Instale o FitRoutine na tela inicial', target: 1, xp: 100 },
];

export const NAV_ITEMS = [
  { id: 'dashboard', icon: 'Home', label: 'Início' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Checklist' },
  { id: 'xp', icon: 'Trophy', label: 'Saúde Geral' },
  { id: 'saude', icon: 'Calendar', label: 'Agenda' },
  { id: 'mental', icon: 'Book', label: 'Mental' },
  { id: 'treinos', icon: 'Dumbbell', label: 'Treinos' },
  { id: 'desafios', icon: 'Target', label: 'Desafios' },
  { id: 'refeicoes', icon: 'Utensils', label: 'Refeições' },
  { id: 'compartilhar', icon: 'Share2', label: 'Compartilhar' },
  { id: 'perfil', icon: 'User', label: 'Meu Perfil' },
  { id: 'config', icon: 'Settings', label: 'Configurações' },
];

export const CHALLENGES = {
  7: { title: 'Desafio da Hidratação', icon: <Droplets size={24} />, desc: 'Beba pelo menos 3 litros de água hoje e registre no diário como se sentiu mais hidratado(a).', xp: 100, action: 'Marcar como concluído' },
  14: { title: 'Desafio do Treino Intenso', icon: <Dumbbell size={24} />, desc: 'Realize 45 minutos de atividade física contínua hoje. Caminhada, dança, ou qualquer movimento que te faça suar!', xp: 100, action: 'Confirmar treino' },
  21: { title: 'Desafio da Reflexão Profunda', icon: <Edit3 size={24} />, desc: 'Escreva pelo menos 200 palavras no diário hoje. Reflita sobre como você mudou nos últimos 21 dias.', xp: 100, action: 'Ir ao diário' },
  28: { title: 'Desafio Final — Dia Perfeito', icon: <Zap size={24} />, desc: 'Complete TODAS as 24 tarefas do dia sem exceção. O penúltimo desafio antes do grande final!', xp: 200, action: 'Ver checklist' },
};

export const MEAL_PLAN = [
  { day: 'Segunda', icon: <Sun size={24} />, meals: [{ type: 'Café da Manhã', kcal: 320, name: 'Aveia cremosa com banana e mel', ings: ['aveia em flocos', 'leite semidesnatado', 'banana', 'mel', 'canela'] }, { type: 'Lanche 1', kcal: 150, name: 'Maçã com pasta de amendoim', ings: ['maçã', 'pasta de amendoim integral'] }, { type: 'Almoço', kcal: 480, name: 'Frango grelhado + arroz integral + brócolis', ings: ['peito de frango', 'arroz integral', 'brócolis', 'azeite', 'alho', 'limão'] }, { type: 'Lanche 2', kcal: 180, name: 'Iogurte com granola e frutas vermelhas', ings: ['iogurte natural', 'granola sem açúcar', 'frutas vermelhas'] }, { type: 'Jantar', kcal: 300, name: 'Omelete de legumes com queijo', ings: ['ovos', 'abobrinha', 'tomate', 'queijo branco', 'ervas finas'] }] },
  { day: 'Terça', icon: <Leaf size={24} />, meals: [{ type: 'Café da Manhã', kcal: 280, name: 'Pão integral com abacate e ovo mexido', ings: ['pão integral', 'abacate', 'ovos', 'sal', 'limão', 'pimenta'] }, { type: 'Lanche 1', kcal: 120, name: 'Castanhas mix com fruta', ings: ['castanha-do-pará', 'amêndoas', 'laranja'] }, { type: 'Almoço', kcal: 500, name: 'Peixe assado com batata-doce e salada', ings: ['filé de tilápia', 'batata-doce', 'alface', 'pepino', 'azeite', 'alho'] }, { type: 'Lanche 2', kcal: 160, name: 'Vitamina de banana com cacau', ings: ['banana', 'leite de amêndoas', 'cacau em pó', 'mel'] }, { type: 'Jantar', kcal: 320, name: 'Sopa de legumes com frango desfiado', ings: ['cenoura', 'chuchu', 'abobrinha', 'frango desfiado', 'caldo caseiro'] }] },
  { day: 'Quarta', icon: <Sun size={24} />, meals: [{ type: 'Café da Manhã', kcal: 340, name: 'Tapioca com queijo e tomate', ings: ['goma de tapioca', 'queijo minas', 'tomate', 'orégano'] }, { type: 'Lanche 1', kcal: 140, name: 'Banana com canela', ings: ['banana', 'canela em pó'] }, { type: 'Almoço', kcal: 460, name: 'Carne magra + quinoa + espinafre refogado', ings: ['patinho moído', 'quinoa', 'espinafre', 'cebola', 'alho', 'azeite'] }, { type: 'Lanche 2', kcal: 190, name: 'Queijo branco com goiabada light', ings: ['queijo branco', 'goiabada diet'] }, { type: 'Jantar', kcal: 280, name: 'Wrap integral com atum e salada', ings: ['wrap integral', 'atum em água', 'alface', 'tomate', 'mostarda'] }] },
  { day: 'Quinta', icon: <Leaf size={24} />, meals: [{ type: 'Café da Manhã', kcal: 300, name: 'Mingau de aveia com frutas', ings: ['aveia', 'leite', 'morango', 'kiwi', 'mel'] }, { type: 'Lanche 1', kcal: 130, name: 'Cenoura baby com hummus', ings: ['cenoura baby', 'hummus caseiro'] }, { type: 'Almoço', kcal: 490, name: 'Frango ao molho de ervas + macarrão integral', ings: ['frango', 'macarrão integral', 'tomate', 'ervas finas', 'azeite'] }, { type: 'Lanche 2', kcal: 170, name: 'Iogurte grego com mel', ings: ['iogurte grego', 'mel', 'granola'] }, { type: 'Jantar', kcal: 310, name: 'Ovos mexidos com espinafre e torrada', ings: ['ovos', 'espinafre', 'pão integral', 'azeite', 'sal'] }] },
  { day: 'Sexta', icon: <Zap size={24} />, meals: [{ type: 'Café da Manhã', kcal: 350, name: 'Smoothie verde + torrada integral', ings: ['espinafre', 'banana', 'abacaxi', 'leite de coco', 'pão integral', 'pasta de amendoim'] }, { type: 'Lanche 1', kcal: 150, name: 'Mix de oleaginosas', ings: ['castanha-do-pará', 'nozes', 'amêndoas', 'uva-passa'] }, { type: 'Almoço', kcal: 510, name: 'Camarão grelhado + arroz de couve-flor', ings: ['camarão', 'couve-flor', 'alho', 'azeite', 'limão', 'páprica'] }, { type: 'Lanche 2', kcal: 200, name: 'Açaí light com granola', ings: ['açaí sem açúcar', 'granola', 'banana', 'mel'] }, { type: 'Jantar', kcal: 290, name: 'Peixe com legumes no vapor', ings: ['merluza', 'brócolis', 'cenoura', 'chuchu', 'shoyu light'] }] },
  { day: 'Sábado', icon: <Sun size={24} />, meals: [{ type: 'Café da Manhã', kcal: 400, name: 'Panquecas de banana com aveia', ings: ['banana', 'aveia', 'ovos', 'canela', 'mel', 'frutas frescas'] }, { type: 'Lanche 1', kcal: 160, name: 'Fruta com queijo cottage', ings: ['mamão', 'queijo cottage', 'mel'] }, { type: 'Almoço', kcal: 520, name: 'Churrasco saudável (frango + legumes)', ings: ['frango', 'pimentão', 'abobrinha', 'cebola', 'limão', 'ervas'] }, { type: 'Lanche 2', kcal: 180, name: 'Chocolate 70% com castanhas', ings: ['chocolate 70%', 'castanhas mix'] }, { type: 'Jantar', kcal: 330, name: 'Pizza integral caseira de vegetais', ings: ['massa integral', 'molho de tomate', 'queijo minas', 'rúcula', 'tomate cereja', 'manjericão'] }] },
  { day: 'Domingo', icon: <Moon size={24} />, meals: [{ type: 'Café da Manhã', kcal: 360, name: 'Cuscuz com ovos e legumes', ings: ['cuscuz', 'ovos', 'pimentão', 'cenoura', 'cebola', 'ervas'] }, { type: 'Lanche 1', kcal: 140, name: 'Vitamina de abacate', ings: ['abacate', 'leite', 'mel', 'limão'] }, { type: 'Almoço', kcal: 550, name: 'Feijão com arroz integral + frango + salada', ings: ['feijão carioca', 'arroz integral', 'frango grelhado', 'alface', 'tomate', 'couve', 'azeite'] }, { type: 'Lanche 2', kcal: 190, name: 'Musse de maracujá light', ings: ['maracujá', 'leite condensado light', 'creme de leite light', 'gelatina'] }, { type: 'Jantar', kcal: 300, name: 'Caldo verde com pão integral', ings: ['couve', 'batata', 'linguiça light', 'caldo de legumes', 'pão integral'] }] },
];

export const DIARY_TAGS = [
  { label: 'Feliz', icon: <Smile size={16} /> },
  { label: 'Motivado(a)', icon: <Dumbbell size={16} /> },
  { label: 'Tranquilo(a)', icon: <Wind size={16} /> },
  { label: 'Empolgado(a)', icon: <Zap size={16} /> },
  { label: 'Cansado(a)', icon: <Frown size={16} /> },
  { label: 'Estressado(a)', icon: <Meh size={16} /> },
  { label: 'Grato(a)', icon: <Heart size={16} /> },
  { label: 'Reflexivo(a)', icon: <Brain size={16} /> },
  { label: 'Difícil', icon: <Frown size={16} /> },
  { label: 'Energizado(a)', icon: <Zap size={16} /> }
];
export const AFFIRMATIONS = [
  "Eu sou capaz de superar qualquer desafio que surgir hoje.",
  "Minha mente está calma e focada no que realmente importa.",
  "Eu mereço cuidar de mim mesmo com amor e paciência.",
  "Cada passo que dou, por menor que seja, é um progresso.",
  "Eu tenho o poder de criar mudanças positivas em minha vida.",
  "Eu confio na minha jornada e no meu processo de evolução.",
  "Eu sou forte, resiliente e capaz de grandes conquistas."
];
export const JOURNALING_PROMPTS = [
  "O que me trouxe alegria hoje?",
  "Qual foi o maior desafio que enfrentei e como o superei?",
  "O que aprendi sobre mim mesmo hoje?",
  "Como posso tornar o dia de amanhã ainda melhor?",
  "Pelo que sou mais grato neste momento?"
];
export const MOOD_DATA = [{ v: 1, em: <Frown size={20} />, lb: 'Mal' }, { v: 2, em: <Meh size={20} />, lb: 'Regular' }, { v: 3, em: <Smile size={20} />, lb: 'Bem' }, { v: 4, em: <SmilePlus size={20} />, lb: 'Ótimo' }, { v: 5, em: <Laugh size={20} />, lb: 'Incrível' }];
export const MOOD_EMOJIS = [null, <Frown size={20} />, <Meh size={20} />, <Smile size={20} />, <SmilePlus size={20} />, <Laugh size={20} />];
export const ENERGY_LABELS = ['', 'Muito baixa', 'Baixa', 'Moderada', 'Alta', 'Máxima '];

export const DAILY_CARDS = [
  // Domingo
  [
    { id: 'func1', title: 'Acompanhe Sua Agenda', desc: 'Analise sua semana anterior e visualize todo o seu progresso diário.', icon: Calendar, actionTab: 'saude', actionText: 'Ver Agenda' },
    { id: 'func2', title: 'Modo Foco (Pomodoro)', desc: 'Concentre-se nas tarefas do dia com nosso temporizador inteligente.', icon: Brain, actionTab: 'mental', actionText: 'Focar' },
    { id: 'func3', title: 'Sistema de Nível', desc: 'Descubra seu nível de evolução e obtenha mais experiência completando missões.', icon: Trophy, actionTab: 'xp', actionText: 'Ver XP' }
  ],
  // Segunda
  [
    { id: 'func1', title: 'Checklist Diário', desc: 'Construa uma rotina inabalável marcando os seus principais hábitos saudáveis.', icon: CheckSquare, actionTab: 'checklist', actionText: 'Iniciar Rotina' },
    { id: 'func2', title: 'Biblioteca de Treinos', desc: 'Acesse os guias práticos, marque como favorito e comece a suar agora mesmo.', icon: Dumbbell, actionTab: 'treinos', actionText: 'Ir aos Treinos' },
    { id: 'func3', title: 'Cardápio Semanal', desc: 'Inspire-se no menu do dia para não fugir da dieta com facilidade.', icon: Utensils, actionTab: 'refeicoes', actionText: 'Ver Cardápio' }
  ],
  // Terça
  [
    { id: 'func1', title: 'Saúde Mental', desc: 'Alivie o estresse avaliando como o seu dia e sua respiração estão.', icon: Brain, actionTab: 'mental', actionText: 'Ir Para Aba Mental' },
    { id: 'func2', title: 'Meu Perfil', desc: 'Visualize e altere sua foto, ou reconfigure seus dados pessoais facilmente.', icon: User, actionTab: 'perfil', actionText: 'Ver Perfil' },
    { id: 'func3', title: 'Cardápio Refeições', desc: 'Descubra qual a inspiração do dia para almoçar opções nutritivas.', icon: Utensils, actionTab: 'refeicoes', actionText: 'Alimentar-se' }
  ],
  // Quarta
  [
    { id: 'func1', title: 'Pausas Guiadas', desc: 'Encontre a serenidade utilizando a respiração de Autocuidado no painel Mental.', icon: Heart, actionTab: 'mental', actionText: 'Respirar' },
    { id: 'func2', title: 'Missões Diárias', desc: 'Ganhe XP alcançando os novos checkpoints liberados para hoje!', icon: Flame, actionTab: 'xp', actionText: 'Ir para Status' },
    { id: 'func3', title: 'Seu Calendário', desc: 'Relembre quais foram os bons ventos preenchendo o diário da Agenda.', icon: Calendar, actionTab: 'saude', actionText: 'Abrir Agenda' }
  ],
  // Quinta
  [
    { id: 'func1', title: 'Modo Foco Inteligente', desc: 'Quebre suas tarefas em partes de 25 minutos para combater a procrastinação.', icon: Clock, actionTab: 'mental', actionText: 'Testar Pomodoro' },
    { id: 'func2', title: 'Checklist Rápido', desc: 'Marque como feita aquela atividade crucial que você se prometeu ao acordar.', icon: CheckSquare, actionTab: 'checklist', actionText: 'Cumprir Metas' },
    { id: 'func3', title: 'Compartilhe Evolução', desc: 'Exporte uma linda imagem da sua conta com todo o XP e Nível que angariou.', icon: Share2, actionTab: 'compartilhar', actionText: 'Exportar Avatar' }
  ],
  // Sexta
  [
    { id: 'func1', title: 'Bata Suas Missões', desc: 'Feche o checklist diário para colher mais 10 pontos em cada frente no fim de semana.', icon: Trophy, actionTab: 'xp', actionText: 'Buscar Metas' },
    { id: 'func2', title: 'Agenda Salva', desc: 'Dê chek-in do seu dia diretamente visualizando seus pontos antigos na tabela.', icon: Calendar, actionTab: 'saude', actionText: 'Histórico' },
    { id: 'func3', title: 'Biblioteca de Treino', desc: 'Não pule o treino porque é sexta. Busque algo que movimente na Biblioteca.', icon: Dumbbell, actionTab: 'treinos', actionText: 'Escolher Movimento' }
  ],
  // Sábado
  [
    { id: 'func1', title: 'Configurações Globais', desc: 'Ative alertas sonoros ou desligue as animações gerais e otimize para o sábado!', icon: Settings, actionTab: 'config', actionText: 'Ajustar Opções' },
    { id: 'func2', title: 'Aba de Mentalidade', desc: 'Aproveite o final de semana para esvaziar a mente nos botões guiados.', icon: Smile, actionTab: 'mental', actionText: 'Área Mental' },
    { id: 'func3', title: 'Registro do Humor', desc: 'Avalie sua energia diária com os medidores no topo da sua rotina.', icon: Target, actionTab: 'dashboard', actionText: 'Tela de Resumo' }
  ]
];

export const DESTAQUE_PHRASES = [
  // Domingo
  "Domingo é dia de renovar as energias para uma semana incrível.",
  // Segunda
  "Segunda-feira: o começo de uma nova história de sucesso.",
  // Terça
  "Terça-feira: mantenha o ritmo e o foco nos seus objetivos.",
  // Quarta
  "Quarta-feira: o meio da semana é o momento perfeito para revisar seu progresso.",
  // Quinta
  "Quinta-feira: quase lá! Continue firme no seu propósito.",
  // Sexta
  "Sexta-feira: celebre suas pequenas vitórias da semana.",
  // Sábado
  "Sábado: aproveite para descansar e recarregar suas forças."
];

export const SOUNDS = {
  SUCCESS: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_49a54d836e.mp3?filename=freesound_community-item-pick-up-38258.mp3",
  ALERT: "https://cdn.pixabay.com/download/audio/2025/03/07/audio_ba7d3793e2.mp3?filename=olivia_parker-notification-sound-soft-and-pleasant-demo-310485.mp3",
  UI: "https://cdn.pixabay.com/download/audio/2025/09/05/audio_2b677bbcc4.mp3?filename=lesiakower-minimalist-button-hover-sound-effect-399749.mp3",
  MOTIVATION: "https://cdn.pixabay.com/download/audio/2026/01/12/audio_edd359a3b3.mp3?filename=openmindaudio-podcast-sting-bright-pop-transition-464757.mp3",
  XP: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_49a54d836e.mp3?filename=freesound_community-item-pick-up-38258.mp3", 
};

export const EXERCISE_MAPPING: Record<string, string> = {
  "Sentar e Levantar": "squat",
  "Ponte Relaxante": "glute bridge",
  "Pausa em Prancha": "plank",
  "Movimento Lateral": "lateral",
  "Abdominal Suave": "crunch",
  "Elevação de Braços": "front raise",
  "Postura Gato-Vaca": "cat",
  "Agachamento Consciente": "bodyweight squat",
  "Flexão de Braço": "push-up",
  "Passada Alternada": "lunge",
  "Tríceps na Cadeira": "triceps dip",
  "Bicicleta Abdominal": "bicycle",
  "Escalador Calmo": "mountain climber",
  "Agachamento com Salto": "jump squat",
  "Flexão Desafiadora": "decline push",
  "Burpees de Energia": "burpee",
  "Prancha com Toque": "shoulder tap",
  "Salto em Passada": "jump lunge",
  "Elevação de Pernas": "leg raise",
  "Flexão Diamante": "diamond push",
  "Leg Press 45°": "leg press",
  "Puxada Aberta": "lat pulldown",
  "Supino Máquina": "machine bench",
  "Cadeira Extensora": "leg extension",
  "Mesa Flexora": "leg curl",
  "Desenvolvimento Máquina": "machine shoulder",
  "Rosca Direta Polia": "cable curl",
  "Tríceps Corda": "triceps pushdown",
  "Agachamento Livre": "barbell squat",
  "Supino com Halteres": "dumbbell bench press",
  "Remada Curvada": "bent over row",
  "Stiff com Barra": "romanian deadlift",
  "Elevação Lateral": "lateral raise",
  "Afundo com Halteres": "dumbbell lunge",
  "Paralelas": "dip",
  "Barra Fixa": "pull up",
  "Levantamento Terra": "deadlift",
  "Supino Inclinado Barra": "incline barbell",
  "Agachamento Frontal": "front squat",
  "Desenvolvimento Militar": "military press",
  "Remada Cavalinho": "t-bar row",
  "Supino Fechado": "close grip bench",
  "Rosca Scott": "preacher curl",
  "Elevação de Pernas Barra": "hanging leg raise",
  // Added English names
  "Bodyweight Squat": "squat",
  "Push Up": "push-up",
  "Glute Bridge": "glute bridge",
  "Plank": "plank",
  "Crunch": "crunch",
  "Lunge": "lunge",
  "Triceps Dip": "triceps dip",
  "Bicycle Crunch": "bicycle",
  "Jump Squat": "jump squat",
  "Decline Push Up": "decline push",
  "Jump Lunge": "jump lunge",
  "Shoulder Tap": "shoulder tap",
  "Mountain Climber": "mountain climber",
  "Diamond Push Up": "diamond push",
  "Leg Raise": "leg raise",
  "Burpee": "burpee",
  // Added missing PT mappings
  "Agachamento Básico": "bodyweight squat",
  "Flexão de Joelho": "push-up",
  "Prancha Estática": "plank",
  "Abdominal Básico": "crunch",
  "Ponte de Glúteo": "glute bridge",
  "Passada Simples": "lunge",
  "Elevação de Panturrilha": "calf raise",
  "Alongamento Gato-Vaca": "cat",
  "Agachamento Sumô": "sumo squat",
  "Flexão Fechada": "close grip push",
  "Escalador": "mountain climber",
  "Agachamento Lateral": "side lunge",
  "Prancha Lateral": "side plank",
  "Elevação de Quadril": "hip thrust",
  "Escalador Veloz": "mountain climber",
  "Flexão Declinada": "decline push",
  "Supino Reto": "bench press",
  "Puxada Frontal": "lat pulldown",
  "Abdominal": "crunch",
  "Leg Press": "leg press",
  "Supino Inclinado Halter": "incline dumbbell press",
  "Remada Baixa": "seated cable rows",
  "Rosca Bíceps": "bicep curl",
  "Tríceps Pulley": "triceps pushdown",
  "Supino Inclinado": "barbell incline bench press",
  "Crucifixo": "dumbbell flyes",
  "Agachamento": "barbell squat",
  "Tríceps Testa": "skull crusher",
  "Rosca Direta": "barbell curl",
  "Rosca Alternada": "dumbbell curl",
  "Desenvolvimento": "shoulder press",
  "Pulldown": "lat pulldown",
  "Rosca Martelo": "hammer curl",
  "Panturrilha": "calf raise",
  "Agachamento livre": "bodyweight squat",
  "Flexão de braço (joelho)": "pushups",
  "Remada com mochila": "bodyweight mid row",
  "Elevação de joelhos (abdômen)": "reverse crunch",
  "Prancha": "plank",
  "Flexão de braço": "pushups",
  "Flexão inclinada (pé elevado)": "decline push",
  "Afundo": "bodyweight walking lunge",
  "Elevação de panturrilha": "calf stretch",
  "Flexão declinada": "decline push",
  "Flexão explosiva": "plyo push",
  "Mergulho em cadeira": "bench dip",
  "Remada com mochila pesada": "bodyweight mid row",
  "Remada unilateral": "one arm dumbbell row",
  "Isometria de Remada": "plank",
  "Agachamento com salto": "freehand jump squat",
  "Pistol squat": "pistol squat"
};

export const THEMES = {
  default: {
    id: 'default',
    name: 'Padrão',
    light: {
      physical: {
        primary: '#d97706', secondary: '#f59e0b', accent: '#fcd34d', bg: '#f8f5f2', card: '#e0ddd0', text: '#171717'
      },
      mental: {
        primary: '#2563eb', secondary: '#3b82f6', accent: '#93c5fd', bg: '#f8f5f2', card: '#e0ddd0', text: '#171717'
      }
    },
    dark: {
      physical: {
        primary: '#d97706', secondary: '#92400e', accent: '#fbbf24', bg: '#0a0a0a', card: '#121212', text: '#f5f5f5'
      },
      mental: {
        primary: '#2563eb', secondary: '#1e40af', accent: '#60a5fa', bg: '#0a0a0a', card: '#121212', text: '#f5f5f5'
      }
    },
    bgImage: ''
  },

  'frutiger-aero': {
    id: 'frutiger-aero',
    name: 'Frutiger Aero',
    light: {
      physical: {
        primary: '#0077C8', secondary: '#00AEEF', accent: '#FFFFFF', bg: '#C8E8F8', card: 'rgba(255, 255, 255, 0.68)', text: '#013A63'
      },
      mental: {
        primary: '#00AEEF', secondary: '#0077C8', accent: '#FFFFFF', bg: '#C8E8F8', card: 'rgba(255, 255, 255, 0.68)', text: '#013A63'
      }
    },
    dark: {
      physical: {
        primary: '#A8FF78', secondary: '#00D4FF', accent: '#E0F8FF', bg: '#010D1A', card: 'rgba(0, 40, 70, 0.78)', text: '#C8F0FF'
      },
      mental: {
        primary: '#00D4FF', secondary: '#A8FF78', accent: '#E0F8FF', bg: '#010D1A', card: 'rgba(0, 40, 70, 0.78)', text: '#C8F0FF'
      }
    },
    bgImage: '/themes/aero_bg.png',
    bgImageLight: '/themes/aero_bg.png',
    bgImageDark: '/themes/aero_dark_bg.png'
  },
  y2k: {
    id: 'y2k',
    name: 'Y2K Cyber',
    light: {
      physical: {
        primary: '#E91E8C', secondary: '#00BCD4', accent: '#7C4DFF', bg: '#D8DCE0', card: '#EDEEF0', text: '#12002E'
      },
      mental: {
        primary: '#00BCD4', secondary: '#E91E8C', accent: '#7C4DFF', bg: '#D8DCE0', card: '#EDEEF0', text: '#12002E'
      }
    },
    dark: {
      physical: {
        primary: '#00FFC8', secondary: '#FF00FF', accent: '#00FFC8', bg: '#000000', card: 'rgba(0, 255, 200, 0.05)', text: '#E8FFF8'
      },
      mental: {
        primary: '#FF00FF', secondary: '#00FFC8', accent: '#FF00FF', bg: '#000000', card: 'rgba(255, 0, 255, 0.05)', text: '#FFE8FF'
      }
    },
    bgImage: '/themes/y2k_bg.png',
    bgImageLight: '/themes/y2k_light_bg.png',
    bgImageDark: '/themes/y2k_bg.png'
  },
  moderno: {
    id: 'moderno',
    name: 'Editorial Moderno',
    light: {
      physical: { primary: '#2C2C2C', secondary: '#7A8C5A', accent: '#C5A243', bg: '#EEEAE4', card: '#F7F5F0', text: '#1A1A1A' },
      mental: { primary: '#7A8C5A', secondary: '#2C2C2C', accent: '#C5A243', bg: '#EEEAE4', card: '#F7F5F0', text: '#1A1A1A' }
    },
    dark: {
      physical: { primary: '#D4E157', secondary: '#8A9E6A', accent: '#F5F5F0', bg: '#111210', card: '#1A1C18', text: '#F0F0EC' },
      mental: { primary: '#8A9E6A', secondary: '#D4E157', accent: '#F5F5F0', bg: '#111210', card: '#1A1C18', text: '#F0F0EC' }
    },
    bgImage: '/themes/moderno_bg.png',
    bgImageLight: '/themes/moderno_bg.png',
    bgImageDark: '/themes/moderno_dark_bg.png'
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist Editorial',
    light: {
      physical: { primary: '#1A1A1A', secondary: '#4A4A4A', accent: '#C8C8C8', bg: '#F2F0EB', card: '#E9E7E1', text: '#0A0A0A' },
      mental: { primary: '#4A4A4A', secondary: '#1A1A1A', accent: '#C8C8C8', bg: '#F2F0EB', card: '#E9E7E1', text: '#0A0A0A' }
    },
    dark: {
      physical: { primary: '#C8FF00', secondary: '#888888', accent: '#FFFFFF', bg: '#0A0A0A', card: '#111111', text: '#F5F5F5' },
      mental: { primary: '#888888', secondary: '#C8FF00', accent: '#FFFFFF', bg: '#0A0A0A', card: '#111111', text: '#F5F5F5' }
    },
    bgImage: '/themes/minimalist_bg.png',
    bgImageLight: '/themes/minimalist_bg.png',
    bgImageDark: '/themes/minimalist_dark_bg.png'
  },
  forest: {
    id: 'forest',
    name: 'Orgânico Floresta',
    light: {
      physical: { primary: '#3A6B1A', secondary: '#5E9E30', accent: '#E6A817', bg: '#EBF0E4', card: '#DDE8D5', text: '#1A2E0A' },
      mental: { primary: '#5E9E30', secondary: '#3A6B1A', accent: '#E6A817', bg: '#EBF0E4', card: '#DDE8D5', text: '#1A2E0A' }
    },
    dark: {
      physical: { primary: '#7EC850', secondary: '#4A8A28', accent: '#E6A817', bg: '#061408', card: '#0D2410', text: '#D8F0C0' },
      mental: { primary: '#4A8A28', secondary: '#7EC850', accent: '#E6A817', bg: '#061408', card: '#0D2410', text: '#D8F0C0' }
    },
    bgImage: '/themes/floresta_bg.png',
    bgImageLight: '/themes/floresta_light_bg.png',
    bgImageDark: '/themes/floresta_bg.png'
  },
  dreamcore: {
    id: 'dreamcore',
    name: 'Dreamcore Liminal',
    light: {
      physical: { primary: '#B19CD9', secondary: '#FFB7B2', accent: '#E2F0CB', bg: '#F8F4FF', card: 'rgba(255, 255, 255, 0.7)', text: '#4A3B69' },
      mental: { primary: '#FFB7B2', secondary: '#B19CD9', accent: '#E2F0CB', bg: '#F8F4FF', card: 'rgba(255, 255, 255, 0.7)', text: '#4A3B69' }
    },
    dark: {
      physical: { primary: '#C8A2C8', secondary: '#FF69B4', accent: '#87CEFA', bg: '#1A0B2E', card: 'rgba(40, 20, 60, 0.6)', text: '#E6E6FA' },
      mental: { primary: '#FF69B4', secondary: '#C8A2C8', accent: '#87CEFA', bg: '#1A0B2E', card: 'rgba(40, 20, 60, 0.6)', text: '#E6E6FA' }
    },
    bgImage: '/themes/dreamcore_bg.png',
    bgImageLight: '/themes/dreamcore_light_bg.png',
    bgImageDark: '/themes/dreamcore_bg.png'
  },
  gotico: {
    id: 'gotico',
    name: 'Gótico Sombrio',
    light: {
      physical: { primary: '#600000', secondary: '#333333', accent: '#800000', bg: '#E5E0E0', card: '#F2EDED', text: '#2B1A1A' },
      mental: { primary: '#333333', secondary: '#600000', accent: '#800000', bg: '#E5E0E0', card: '#F2EDED', text: '#2B1A1A' }
    },
    dark: {
      physical: { primary: '#8A0303', secondary: '#5C5C5C', accent: '#B30000', bg: '#0D0B0B', card: '#1A1414', text: '#D4C3C3' },
      mental: { primary: '#5C5C5C', secondary: '#8A0303', accent: '#B30000', bg: '#0A0A0A', card: '#1A1414', text: '#D4C3C3' }
    },
    bgImage: '/themes/gotico_bg.png',
    bgImageLight: '/themes/gotico_light_bg.png',
    bgImageDark: '/themes/gotico_bg.png'
  },
  cartoon: {
    id: 'cartoon',
    name: 'Toon Cartoon',
    light: {
      physical: { primary: '#FF3366', secondary: '#33CCFF', accent: '#FFCC00', bg: '#FFFFFF', card: '#F0F8FF', text: '#000000' },
      mental: { primary: '#33CCFF', secondary: '#FF3366', accent: '#FFCC00', bg: '#FFFFFF', card: '#F0F8FF', text: '#000000' }
    },
    dark: {
      physical: { primary: '#FF0055', secondary: '#00AAFF', accent: '#FFEA00', bg: '#1A1A24', card: '#2B2B3C', text: '#FFFFFF' },
      mental: { primary: '#00AAFF', secondary: '#FF0055', accent: '#FFEA00', bg: '#1A1A24', card: '#2B2B3C', text: '#FFFFFF' }
    },
    bgImage: '/themes/cartoon_bg.png',
    bgImageLight: '/themes/cartoon_light_bg.png',
    bgImageDark: '/themes/cartoon_bg.png'
  },
  retro: {
    id: 'retro',
    name: 'Retro 80s',
    light: {
      physical: { primary: '#FF007F', secondary: '#00E5FF', accent: '#FFD700', bg: '#FFEBFA', card: '#FFFFFF', text: '#2A0845' },
      mental: { primary: '#00E5FF', secondary: '#FF007F', accent: '#FFD700', bg: '#FFEBFA', card: '#FFFFFF', text: '#2A0845' }
    },
    dark: {
      physical: { primary: '#FF00AA', secondary: '#00FFFF', accent: '#FFFF00', bg: '#120428', card: '#240A4D', text: '#E0CCFF' },
      mental: { primary: '#00FFFF', secondary: '#FF00AA', accent: '#FFFF00', bg: '#120428', card: '#240A4D', text: '#E0CCFF' }
    },
    bgImage: '/themes/retro_bg.png',
    bgImageLight: '/themes/retro_light_bg.png',
    bgImageDark: '/themes/retro_bg.png'
  },
  'cyber-samurai': {
    id: 'cyber-samurai',
    name: 'Cyber-Samurai',
    light: {
      physical: { primary: '#D32F2F', secondary: '#1976D2', accent: '#FFC107', bg: '#F5F5F5', card: '#FFFFFF', text: '#212121' },
      mental: { primary: '#1976D2', secondary: '#D32F2F', accent: '#FFC107', bg: '#F5F5F5', card: '#FFFFFF', text: '#212121' }
    },
    dark: {
      physical: { primary: '#FF1744', secondary: '#00E676', accent: '#FFD600', bg: '#0A0A0A', card: '#1A1A1A', text: '#F5F5F5' },
      mental: { primary: '#00E676', secondary: '#FF1744', accent: '#FFD600', bg: '#0A0A0A', card: '#1A1A1A', text: '#F5F5F5' }
    },
    bgImage: '/themes/cybersamurai_bg.png',
    bgImageLight: '/themes/cybersamurai_light_bg.png',
    bgImageDark: '/themes/cybersamurai_bg.png'
  },
  solarpunk: {
    id: 'solarpunk',
    name: 'Eco Solarpunk',
    light: {
      physical: { primary: '#4CAF50', secondary: '#FF9800', accent: '#8BC34A', bg: '#F1F8E9', card: '#FFFFFF', text: '#33691E' },
      mental: { primary: '#FF9800', secondary: '#4CAF50', accent: '#8BC34A', bg: '#F1F8E9', card: '#FFFFFF', text: '#33691E' }
    },
    dark: {
      physical: { primary: '#69F0AE', secondary: '#FFAB40', accent: '#B2FF59', bg: '#1B5E20', card: '#2E7D32', text: '#F1F8E9' },
      mental: { primary: '#FFAB40', secondary: '#69F0AE', accent: '#B2FF59', bg: '#1B5E20', card: '#2E7D32', text: '#F1F8E9' }
    },
    bgImage: '/themes/solarpunk_bg.png',
    bgImageLight: '/themes/solarpunk_light_bg.png',
    bgImageDark: '/themes/solarpunk_bg.png'
  },
  'deep-sea': {
    id: 'deep-sea',
    name: 'Abissal Deep Sea',
    light: {
      physical: { primary: '#0097A7', secondary: '#00BCD4', accent: '#4DD0E1', bg: '#E0F7FA', card: '#FFFFFF', text: '#006064' },
      mental: { primary: '#00BCD4', secondary: '#0097A7', accent: '#4DD0E1', bg: '#E0F7FA', card: '#FFFFFF', text: '#006064' }
    },
    dark: {
      physical: { primary: '#18FFFF', secondary: '#00E5FF', accent: '#84FFFF', bg: '#00162A', card: '#002642', text: '#E0F7FA' },
      mental: { primary: '#00E5FF', secondary: '#18FFFF', accent: '#84FFFF', bg: '#00162A', card: '#002642', text: '#E0F7FA' }
    },
    bgImage: '/themes/deepsea_bg.png',
    bgImageLight: '/themes/deepsea_light_bg.png',
    bgImageDark: '/themes/deepsea_bg.png'
  }
};

export const BADGES = [
  { id: 'early_bird', name: 'Atleta do Amanhecer', desc: 'Sua marca de quem acorda antes do sol para treinar. (Antes das 7h)', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  )},
  { id: 'water_king', name: 'Mestre da Hidratação', desc: 'Exibe seu compromisso em bater a meta diária de água e vitalidade.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
    </svg>
  )},
  { id: 'zen_master', name: 'Mente Blindada', desc: 'Simboliza sua paz interior e foco em meditações e calma contínua.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a10 10 0 0 1 0 20M12 2a10 10 0 0 0 0 20M12 7v10M7 12h10" />
    </svg>
  )},
  { id: 'iron_will', name: 'Disciplina de Ferro', desc: 'Mostra para todos a sua sequência inabalável de dias seguidos de treino.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7h12M6 17h12M2 12h4M18 12h4M10 7v10" />
      <rect x="2" y="7" width="4" height="10" rx="1" />
      <rect x="18" y="7" width="4" height="10" rx="1" />
    </svg>
  )},
  { id: 'power_lifter', name: 'Força Bruta', desc: 'Representa sua evolução constante e superação de cargas máximas.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 7 14h5l-1 8 6-12h-5l1-8Z" />
    </svg>
  )},
  { id: 'yoga_flow', name: 'Fluidez & Paz', desc: 'Selo de maestria em flexibilidade, equilíbrio e controle corporal total.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )},
  { id: 'tita_forca', name: 'Titã da Força', desc: 'Sua marca de levantador de peso. Mostra sua incrível dedicação com pesos pesados.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 10A3.5 3.5 0 1 0 10 6.5h4a3.5 3.5 0 1 0 3.5 3.5v7A3.5 3.5 0 1 0 14 20.5h-4a3.5 3.5 0 1 0-3.5-3.5v-7z"/>
      <line x1="10" y1="10" x2="14" y2="10"/>
      <line x1="12" y1="10" x2="12" y2="17"/>
    </svg>
  )},
  { id: 'nomade_deserto', name: 'Nômade do Deserto', desc: 'Marcador de sua persistência caminhando passos diários ininterruptos no aplicativo.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 16v-2.5C4 11 6 9 8.5 9t4.5 2t4.5-2T20 13.5V16"/>
      <path d="M8.5 17c-2.5 0-4.5-2-4.5-4.5"/>
      <path d="M15.5 17c2.5 0 4.5-2 4.5-4.5"/>
      <circle cx="12" cy="5" r="2"/>
    </svg>
  )},
  { id: 'fenix_treino', name: 'Fênix de Treino', desc: 'Simboliza seu renascimento. Você voltou a treinar com tudo depois de uma longa pausa!', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
      <path d="M12 8v4"/>
      <path d="M12 16h.01"/>
      <path d="M10 11l4-4"/>
      <path d="M14 11l-4-4"/>
    </svg>
  )},
  { id: 'cerebro_ativo', name: 'Cérebro Ativo', desc: 'Recompensa por focar em saúde mental, meditações e rotinas de alívio do estresse.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.17C4.66 5.3 3 7.45 3 10c0 3.87 3.13 7 7 7h4c3.87 0 7-3.13 7-7 0-2.55-1.66-4.7-4-5.33V4.5A2.5 2.5 0 0 0 14.5 2h-5z"/>
      <path d="M12 17v4"/>
      <path d="M8 21h8"/>
    </svg>
  )},
  { id: 'chef_fit', name: 'Chef Fit', desc: 'Para quem atingiu consistência máxima em seguir uma nutrição perfeitamente balanceada.', icon: (color: string) => (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>
      <line x1="6" y1="17" x2="18" y2="17"/>
    </svg>
  )}
];

export const THEME_SFX = {
  default: {
    UI: SOUNDS.UI,
    SUCCESS: SOUNDS.SUCCESS,
    XP: SOUNDS.XP
  },

  'frutiger-aero': {
    UI: "https://cdn.pixabay.com/download/audio/2025/10/13/audio_fff979905f.mp3?filename=mrstokes302-juicy-bubble-pop-sfx-419513.mp3", 
    SUCCESS: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_180357ed0f.mp3?filename=freesound_community-melancholy-ui-chime-47804.mp3", 
    XP: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_180357ed0f.mp3?filename=freesound_community-melancholy-ui-chime-47804.mp3" 
  },
  y2k: {
    UI: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_35e85ca150.mp3?filename=freesound_community-one_beep-99630.mp3", 
    SUCCESS: "https://cdn.pixabay.com/download/audio/2023/04/10/audio_b837c83014.mp3?filename=make_more_sound-8-bit-video-game-win-level-sound-version-1-145827.mp3", 
    XP: "https://cdn.pixabay.com/download/audio/2023/04/10/audio_b837c83014.mp3?filename=make_more_sound-8-bit-video-game-win-level-sound-version-1-145827.mp3" 
  },
  moderno: { UI: SOUNDS.UI, SUCCESS: SOUNDS.SUCCESS, XP: SOUNDS.XP },
  minimalist: { 
    UI: "https://cdn.pixabay.com/download/audio/2023/05/29/audio_697c02e935.mp3?filename=r0t0r-click-151673.mp3", 
    SUCCESS: SOUNDS.SUCCESS, 
    XP: SOUNDS.XP 
  },
  forest: { 
    UI: "https://cdn.pixabay.com/download/audio/2023/05/29/audio_697c02e935.mp3?filename=r0t0r-click-151673.mp3", 
    SUCCESS: SOUNDS.SUCCESS, 
    XP: SOUNDS.XP 
  },
  dreamcore: {
    UI: "https://cdn.pixabay.com/download/audio/2026/03/02/audio_636f1beea9.mp3?filename=kauasilbershlachparodes-shutter-click-3-494029.mp3",
    SUCCESS: "https://cdn.pixabay.com/download/audio/2025/12/14/audio_9d0b8995bc.mp3?filename=humordome-fairy-sparkle-451415.mp3",
    XP: "https://cdn.pixabay.com/download/audio/2025/12/14/audio_9d0b8995bc.mp3?filename=humordome-fairy-sparkle-451415.mp3"
  },
  gotico: {
    UI: "https://freesound.org/people/F.M.Audio/sounds/570526/download/570526__fmaudio__clicking-large-stones-together-1.wav",
    SUCCESS: "https://freesound.org/people/Streetpoptunez/sounds/653752/download/653752__streetpoptunez__twin-bells.mp3",
    XP: "https://freesound.org/people/Streetpoptunez/sounds/653752/download/653752__streetpoptunez__twin-bells.mp3"
  },
  cartoon: {
    UI: "https://cdn.pixabay.com/download/audio/2021/08/09/audio_a5b8389250.mp3?filename=freesound_community-metal-hit-cartoon-7118.mp3",
    SUCCESS: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_473a42432c.mp3?filename=freesound_community-tada-fanfare-a-6313.mp3",
    XP: "https://cdn.pixabay.com/download/audio/2021/08/04/audio_473a42432c.mp3?filename=freesound_community-tada-fanfare-a-6313.mp3"
  },
  retro: {
    UI: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_35e85ca150.mp3?filename=freesound_community-one_beep-99630.mp3",
    SUCCESS: "https://freesound.org/people/Beetlemuse/sounds/528958/download/528958__beetlemuse__level-up-mission-complete.wav",
    XP: "https://freesound.org/people/Beetlemuse/sounds/528958/download/528958__beetlemuse__level-up-mission-complete.wav"
  },
  'cyber-samurai': {
    UI: "https://freesound.org/people/nextmaking/sounds/86016/download/86016__nextmaking__swing-samurai-sword.aiff",
    SUCCESS: "https://cdn.pixabay.com/download/audio/2024/10/08/audio_ca4437f6ae.mp3?filename=fxprosound-metal-plate-gong-4-248610.mp3",
    XP: "https://cdn.pixabay.com/download/audio/2024/10/08/audio_ca4437f6ae.mp3?filename=fxprosound-metal-plate-gong-4-248610.mp3"
  },
  solarpunk: {
    UI: "https://freesound.org/people/Robo9418/sounds/840321/download/840321__robo9418__wooden-short-click.wav",
    SUCCESS: "https://freesound.org/people/spitefuloctopus/sounds/315706/download/315706__spitefuloctopus__acousticguitar-c-chord.wav",
    XP: "https://freesound.org/people/spitefuloctopus/sounds/315706/download/315706__spitefuloctopus__acousticguitar-c-chord.wav"
  },
  'deep-sea': {
    UI: "https://cdn.pixabay.com/download/audio/2025/08/07/audio_4e272dd7c8.mp3?filename=dragon-studio-submarine-sonar-386154.mp3",
    SUCCESS: "https://freesound.org/people/kevp888/sounds/706246/download/706246__kevp888__cd_lumiere_006fx_whale_1.wav",
    XP: "https://freesound.org/people/kevp888/sounds/706246/download/706246__kevp888__cd_lumiere_006fx_whale_1.wav"
  }
};
