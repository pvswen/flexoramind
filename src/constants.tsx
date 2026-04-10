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
  { id: 'w5', icon: <Activity size={24} />, title: 'Meta de 5.000 Passos', desc: 'Atinja 5.000 passos em um dia usando o rastreador mobile', target: 5000, xp: 100 },
];

export const NAV_ITEMS = [
  { id: 'dashboard', icon: 'Home', label: 'Início' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Rotina' },
  { id: 'xp', icon: 'Trophy', label: 'Saúde Geral' },
  { id: 'saude', icon: 'Calendar', label: 'Agenda' },
  { id: 'passos', icon: 'Activity', label: 'Passos' },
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
    { id: 'func1', title: 'Rotina Diária', desc: 'Construa uma rotina inabalável marcando os seus principais hábitos saudáveis.', icon: CheckSquare, actionTab: 'checklist', actionText: 'Iniciar Rotina' },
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
    { id: 'func2', title: 'Rotina Rápida', desc: 'Marque como feita aquela atividade crucial que você se prometeu ao acordar.', icon: CheckSquare, actionTab: 'checklist', actionText: 'Cumprir Metas' },
    { id: 'func3', title: 'Compartilhe Evolução', desc: 'Exporte uma linda imagem da sua conta com todo o XP e Nível que angariou.', icon: Share2, actionTab: 'compartilhar', actionText: 'Exportar Avatar' }
  ],
  // Sexta
  [
    { id: 'func1', title: 'Bata Suas Missões', desc: 'Feche o checklist diário para colher mais 10 pontos em cada frente no fim de semana.', icon: Trophy, actionTab: 'xp', actionText: 'Buscar Metas' },
    { id: 'func2', title: 'Agenda Salva', desc: 'Dê check-in do seu dia diretamente visualizando seus pontos antigos na tabela.', icon: Calendar, actionTab: 'saude', actionText: 'Histórico' },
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
  "Prancha": "plank",
  "Agachamento livre": "bodyweight squat",
  "Flexão de braço (joelho)": "knee push-up",
  "Remada com mochila": "bent over row",
  "Elevação de joelhos (abdômen)": "knee raise",
  "Flexão de braço": "push-up",
  "Flexão inclinada (pé elevado)": "decline push-up",
  "Afundo": "lunge",
  "Flexão declinada": "decline push-up",
  "Flexão explosiva": "clap push up",
  "Mergulho em cadeira": "bench dip",
  "Remada com mochila pesada": "bent over row",
  "Remada unilateral": "one arm row",
  "Isometria de Remada": "one arm row",
  "Pistol squat": "pistol squat",
  "Panturrilha": "standing calf raise",
  "Supino Reto": "barbell bench press",
  "Supino Inclinado Halter": "dumbbell incline bench press",
  "Remada Baixa": "cable seated row",
  "Rosca Bíceps": "barbell curl",
  "Supino Inclinado": "barbell incline bench press",
  "Crucifixo": "dumbbell fly",
  "Tríceps Testa": "skull crusher",
  "Rosca Direta": "barbell curl",
  "Rosca Alternada": "alternate biceps curl",
  "Desenvolvimento": "shoulder press",
  "Rosca Martelo": "hammer curl",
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
  "Puxada Frontal": "lat pulldown",
  "Abdominal": "crunch",
  "Leg Press": "leg press",
  "Tríceps Pulley": "triceps pushdown",
  "Agachamento": "barbell squat",
  "Pulldown": "lat pulldown",
  "Agachamento com salto": "jump squat",
  "Elevação de panturrilha": "calf stretch",
  "Flexão diamante": "diamond push"
};

export const THEMES = {
  default: {
    id: 'default',
    name: 'Padrão',
    light: { primary: '#2563EB', secondary: '#0F766E', accent: '#F59E0B', bg: '#F5F7FB', card: 'rgba(255,255,255,0.92)', text: '#142033' },
    dark: { primary: '#7DB3FF', secondary: '#57C7BC', accent: '#F4C56E', bg: '#0E1522', card: 'rgba(19,28,43,0.88)', text: '#EDF4FF' },
    bgImage: ''
  },
  zen: {
    id: 'zen',
    name: 'Sereno',
    light: { primary: '#3A6B5F', secondary: '#7EA391', accent: '#C59A62', bg: '#F4F1EA', card: 'rgba(255,255,255,0.90)', text: '#1B2724' },
    dark: { primary: '#9BCABD', secondary: '#5D887C', accent: '#D5AE79', bg: '#101815', card: 'rgba(22,33,29,0.88)', text: '#ECF5F1' },
    bgImage: ''
  },
  vidro: {
    id: 'vidro',
    name: 'Brisa de Vidro',
    light: { primary: '#2E6BDF', secondary: '#76B9E8', accent: '#B7DBF6', bg: '#EEF5FD', card: 'rgba(255,255,255,0.74)', text: '#12324D' },
    dark: { primary: '#8BC3FF', secondary: '#79D6EA', accent: '#D8EAFB', bg: '#0C1521', card: 'rgba(15,28,45,0.74)', text: '#E7F4FF' },
    bgImage: ''
  },
  'frutiger-aero': {
    id: 'frutiger-aero',
    name: 'Aero Suave',
    light: { primary: '#1974C8', secondary: '#41B7D7', accent: '#69B86C', bg: '#E8F5FB', card: 'rgba(255,255,255,0.82)', text: '#0E2A40' },
    dark: { primary: '#82BCFF', secondary: '#6CD7E4', accent: '#8ED38A', bg: '#0B1524', card: 'rgba(17,35,54,0.80)', text: '#E3F3FF' },
    bgImage: '/themes/aero_bg.webp',
    bgImageLight: '/themes/aero_bg.webp',
    bgImageDark: '/themes/aero_dark_bg.webp'
  },
  y2k: {
    id: 'y2k',
    name: 'Orbit',
    light: { primary: '#6657F5', secondary: '#E35FA4', accent: '#21A7D8', bg: '#F4F1FF', card: 'rgba(255,255,255,0.88)', text: '#20194A' },
    dark: { primary: '#A496FF', secondary: '#FF9DCD', accent: '#72D8FF', bg: '#121021', card: 'rgba(27,24,44,0.88)', text: '#F2EEFF' },
    bgImage: '/themes/y2k_bg.webp',
    bgImageLight: '/themes/y2k_light_bg.webp',
    bgImageDark: '/themes/y2k_bg.webp'
  },
  moderno: {
    id: 'moderno',
    name: 'Editorial',
    light: { primary: '#556B3F', secondary: '#B07A3F', accent: '#20262A', bg: '#F3EEE7', card: 'rgba(255,255,255,0.88)', text: '#1A1E20' },
    dark: { primary: '#C6D98A', secondary: '#D5A56C', accent: '#F0E7D3', bg: '#151410', card: 'rgba(31,30,24,0.88)', text: '#F3F0E8' },
    bgImage: '/themes/moderno_bg.webp',
    bgImageLight: '/themes/moderno_bg.webp',
    bgImageDark: '/themes/moderno_dark_bg.webp'
  },
  minimalist: {
    id: 'minimalist',
    name: 'Monolito',
    light: { primary: '#18181B', secondary: '#6B7280', accent: '#D34B4B', bg: '#F5F2EC', card: 'rgba(255,255,255,0.90)', text: '#111315' },
    dark: { primary: '#F3F4F6', secondary: '#A3A3A3', accent: '#FF7A7A', bg: '#121214', card: 'rgba(26,26,29,0.90)', text: '#F5F5F5' },
    bgImage: '/themes/minimalist_bg.webp',
    bgImageLight: '/themes/minimalist_bg.webp',
    bgImageDark: '/themes/minimalist_dark_bg.webp'
  },
  forest: {
    id: 'forest',
    name: 'Bosque',
    light: { primary: '#2F6B3B', secondary: '#7DA55B', accent: '#C49757', bg: '#EDF3E7', card: 'rgba(255,255,255,0.88)', text: '#1A2A1D' },
    dark: { primary: '#8DCB91', secondary: '#5F8764', accent: '#D2A05D', bg: '#101712', card: 'rgba(22,31,24,0.88)', text: '#EDF7EE' },
    bgImage: '/themes/floresta_bg.webp',
    bgImageLight: '/themes/floresta_light_bg.webp',
    bgImageDark: '/themes/floresta_bg.webp'
  },
  dreamcore: {
    id: 'dreamcore',
    name: 'Neblina',
    light: { primary: '#7C63E8', secondary: '#D572B4', accent: '#74C7E8', bg: '#F6F0FF', card: 'rgba(255,255,255,0.86)', text: '#2C2452' },
    dark: { primary: '#B7A5FF', secondary: '#F0A8CF', accent: '#8EDFFF', bg: '#161128', card: 'rgba(31,24,50,0.88)', text: '#F4EFFF' },
    bgImage: '/themes/dreamcore_bg.webp',
    bgImageLight: '/themes/dreamcore_light_bg.webp',
    bgImageDark: '/themes/dreamcore_bg.webp'
  },
  gotico: {
    id: 'gotico',
    name: 'Noir',
    light: { primary: '#4E3A5C', secondary: '#8C5A6A', accent: '#B48B5E', bg: '#F2EDF3', card: 'rgba(255,255,255,0.90)', text: '#241C2D' },
    dark: { primary: '#B79BC8', secondary: '#D19AA6', accent: '#D9B178', bg: '#141018', card: 'rgba(29,22,34,0.90)', text: '#F4EFF8' },
    bgImage: '/themes/gotico_bg.webp',
    bgImageLight: '/themes/gotico_light_bg.webp',
    bgImageDark: '/themes/gotico_bg.webp'
  },
  cartoon: {
    id: 'cartoon',
    name: 'Studio Pop',
    light: { primary: '#FF6B6B', secondary: '#4DA7FF', accent: '#FFD166', bg: '#FFF7ED', card: 'rgba(255,255,255,0.92)', text: '#1C2230' },
    dark: { primary: '#FF9A9A', secondary: '#82C4FF', accent: '#FFD98A', bg: '#1E2130', card: 'rgba(35,39,58,0.92)', text: '#F8FAFF' },
    bgImage: '/themes/cartoon_bg.webp',
    bgImageLight: '/themes/cartoon_light_bg.webp',
    bgImageDark: '/themes/cartoon_bg.webp'
  },
  retro: {
    id: 'retro',
    name: 'Cassete',
    light: { primary: '#9D4EDD', secondary: '#F76E6E', accent: '#FFB84D', bg: '#FFF4F8', card: 'rgba(255,255,255,0.90)', text: '#2D183E' },
    dark: { primary: '#D4A5FF', secondary: '#FF9C8C', accent: '#FFD16A', bg: '#1A1227', card: 'rgba(34,23,50,0.90)', text: '#F7EEFF' },
    bgImage: '/themes/retro_bg.webp',
    bgImageLight: '/themes/retro_light_bg.webp',
    bgImageDark: '/themes/retro_bg.webp'
  },
  'cyber-samurai': {
    id: 'cyber-samurai',
    name: 'Katana',
    light: { primary: '#B64040', secondary: '#456F9E', accent: '#C49355', bg: '#F4F0EB', card: 'rgba(255,255,255,0.90)', text: '#1E2228' },
    dark: { primary: '#FF8080', secondary: '#7FB2E6', accent: '#D9B074', bg: '#141316', card: 'rgba(27,27,31,0.90)', text: '#F6F2EE' },
    bgImage: '/themes/cybersamurai_bg.webp',
    bgImageLight: '/themes/cybersamurai_light_bg.webp',
    bgImageDark: '/themes/cybersamurai_bg.webp'
  },
  solarpunk: {
    id: 'solarpunk',
    name: 'Horizonte Solar',
    light: { primary: '#2F7A4D', secondary: '#E29E44', accent: '#89BC67', bg: '#EEF5E9', card: 'rgba(255,255,255,0.90)', text: '#1D2A20' },
    dark: { primary: '#8FD3A5', secondary: '#F6C170', accent: '#B8E38B', bg: '#101914', card: 'rgba(24,35,28,0.90)', text: '#EEF7EF' },
    bgImage: '/themes/solarpunk_bg.webp',
    bgImageLight: '/themes/solarpunk_light_bg.webp',
    bgImageDark: '/themes/solarpunk_bg.webp'
  },
  'deep-sea': {
    id: 'deep-sea',
    name: 'Mar Profundo',
    light: { primary: '#156C80', secondary: '#4EA2B8', accent: '#74C8D4', bg: '#E9F4F7', card: 'rgba(255,255,255,0.88)', text: '#173041' },
    dark: { primary: '#6EC7D9', secondary: '#4C93C5', accent: '#8DE3F0', bg: '#0C1721', card: 'rgba(17,30,43,0.88)', text: '#E8F7FF' },
    bgImage: '/themes/deepsea_bg.webp',
    bgImageLight: '/themes/deepsea_light_bg.webp',
    bgImageDark: '/themes/deepsea_bg.webp'
  },
  ocean: {
    id: 'ocean',
    name: 'Oceano',
    light: { primary: '#0ea5e9', secondary: '#0891b2', accent: '#22d3ee', bg: '#E8F7FD', card: 'rgba(255,255,255,0.90)', text: '#0C2B38' },
    dark: { primary: '#38bdf8', secondary: '#22d3ee', accent: '#7de8f4', bg: '#081520', card: 'rgba(13,30,44,0.88)', text: '#E0F7FF' },
    bgImage: ''
  },
  sunset: {
    id: 'sunset',
    name: 'Pôr do Sol',
    light: { primary: '#f97316', secondary: '#ef4444', accent: '#fbbf24', bg: '#FFF5EE', card: 'rgba(255,255,255,0.90)', text: '#2D1407' },
    dark: { primary: '#fb923c', secondary: '#f87171', accent: '#fcd34d', bg: '#1A0F07', card: 'rgba(33,20,14,0.90)', text: '#FFF0E8' },
    bgImage: ''
  },
  berry: {
    id: 'berry',
    name: 'Baga',
    light: { primary: '#a855f7', secondary: '#ec4899', accent: '#f472b6', bg: '#FDF0FF', card: 'rgba(255,255,255,0.88)', text: '#2D1043' },
    dark: { primary: '#c084fc', secondary: '#f472b6', accent: '#f9a8d4', bg: '#160C24', card: 'rgba(30,22,44,0.88)', text: '#FCE8FF' },
    bgImage: ''
  },
  gold: {
    id: 'gold',
    name: 'Ouro',
    light: { primary: '#f59e0b', secondary: '#ea580c', accent: '#d97706', bg: '#FFFAEC', card: 'rgba(255,255,255,0.90)', text: '#2A1A00' },
    dark: { primary: '#fbbf24', secondary: '#fb923c', accent: '#fcd34d', bg: '#1A1000', card: 'rgba(35,24,5,0.90)', text: '#FFF8E8' },
    bgImage: ''
  },
  ice: {
    id: 'ice',
    name: 'Gelo',
    light: { primary: '#38bdf8', secondary: '#818cf8', accent: '#a5b4fc', bg: '#EEF6FF', card: 'rgba(255,255,255,0.90)', text: '#0F1D38' },
    dark: { primary: '#7dd3fc', secondary: '#a5b4fc', accent: '#c7d2fe', bg: '#09111F', card: 'rgba(15,24,42,0.90)', text: '#E0EEFF' },
    bgImage: ''
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    light: { primary: '#16a34a', secondary: '#22d3ee', accent: '#86efac', bg: '#F0FFF4', card: 'rgba(255,255,255,0.88)', text: '#0A1F15' },
    dark: { primary: '#4ade80', secondary: '#22d3ee', accent: '#a7f3d0', bg: '#071510', card: 'rgba(12,26,18,0.90)', text: '#D1FAE5' },
    bgImage: ''
  },
  cyber: {
    id: 'cyber',
    name: 'Ciberpunk',
    light: { primary: '#c026d3', secondary: '#7c3aed', accent: '#e879f9', bg: '#FDF3FF', card: 'rgba(255,255,255,0.88)', text: '#2D0838' },
    dark: { primary: '#e879f9', secondary: '#c084fc', accent: '#f0abfc', bg: '#140820', card: 'rgba(28,14,40,0.88)', text: '#FCE4FF' },
    bgImage: ''
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura',
    light: { primary: '#ec4899', secondary: '#fb7185', accent: '#fda4af', bg: '#FFF0F5', card: 'rgba(255,255,255,0.90)', text: '#2D0C1A' },
    dark: { primary: '#f9a8d4', secondary: '#fda4af', accent: '#fbcfe8', bg: '#1A0810', card: 'rgba(34,14,26,0.90)', text: '#FFE8F0' },
    bgImage: ''
  },
  lava: {
    id: 'lava',
    name: 'Lava',
    light: { primary: '#ef4444', secondary: '#7c3aed', accent: '#dc2626', bg: '#FFF1F1', card: 'rgba(255,255,255,0.88)', text: '#2A0814' },
    dark: { primary: '#f87171', secondary: '#a78bfa', accent: '#ef4444', bg: '#180808', card: 'rgba(30,10,10,0.90)', text: '#FFE8E8' },
    bgImage: ''
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix',
    light: { primary: '#16a34a', secondary: '#4ade80', accent: '#22c55e', bg: '#F0FFF4', card: 'rgba(255,255,255,0.88)', text: '#052E10' },
    dark: { primary: '#4ade80', secondary: '#86efac', accent: '#a7f3d0', bg: '#05140A', card: 'rgba(8,22,14,0.92)', text: '#D1FAE5' },
    bgImage: ''
  },
  void: {
    id: 'void',
    name: 'Vazio',
    light: { primary: '#6366f1', secondary: '#4f46e5', accent: '#818cf8', bg: '#F4F4FF', card: 'rgba(255,255,255,0.88)', text: '#1A1840' },
    dark: { primary: '#818cf8', secondary: '#a5b4fc', accent: '#c7d2fe', bg: '#090918', card: 'rgba(14,14,32,0.92)', text: '#E8E8FF' },
    bgImage: ''
  },
  carbon: {
    id: 'carbon',
    name: 'Carbono',
    light: { primary: '#374151', secondary: '#6b7280', accent: '#4b5563', bg: '#F5F4F2', card: 'rgba(255,255,255,0.90)', text: '#111317' },
    dark: { primary: '#9ca3af', secondary: '#d1d5db', accent: '#6b7280', bg: '#101214', card: 'rgba(22,24,28,0.92)', text: '#F3F4F6' },
    bgImage: ''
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
  vidro: {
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
