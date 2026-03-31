export const TASKS = [
  { id: 'water', label: 'Beber pelo menos 2 litros de água por dia', category: 'Alimentação' },
  { id: 'sleep', label: 'Dormir no mínimo 7 horas por noite', category: 'Sono' },
  { id: 'workout', label: 'Realizar treino do dia (3 a 4x na semana)', category: 'Treino' },
  { id: 'walk', label: 'Caminhar pelo menos 150 minutos na semana', category: 'Treino' },
  { id: 'protein', label: 'Incluir proteína em todas as refeições principais', category: 'Alimentação' },
  { id: 'veggies', label: 'Consumir vegetais em pelo menos 2 refeições por dia', category: 'Alimentação' },
  { id: 'noultra', label: 'Reduzir alimentos ultraprocessados (máx 2 dias/sem)', category: 'Alimentação' },
  { id: 'nosoda', label: 'Evitar refrigerantes durante a semana', category: 'Alimentação' },
  { id: 'breathe', label: 'Praticar 5 minutos de respiração profunda diariamente', category: 'Estresse' },
  { id: 'morning', label: 'Aplicar rotina matinal produtiva', category: 'Rotina' },
  { id: 'evening', label: 'Cumprir rotina noturna consistente', category: 'Rotina' },
  { id: 'nosugar', label: 'Reduzir consumo de açúcar adicionado', category: 'Alimentação' },
  { id: 'read', label: 'Ler 10 páginas de um livro ou o Guia', category: 'Mente' },
  { id: 'sun', label: 'Tomar 15 minutos de sol (vitamina D)', category: 'Saúde' },
  { id: 'stretch', label: 'Fazer 10 minutos de alongamento', category: 'Corpo' },
];

export const MEAL_PLAN = [
  {
    day: 'Dia 1',
    meals: [
      { type: 'Café da manhã', name: 'Mingau de Aveia Proteico', desc: '3 colheres de aveia, 1 banana amassada, 1 colher de chia, 150ml de leite ou água. Cozinhe até engrossar.', ings: ['aveia', 'banana', 'chia', 'leite'] },
      { type: 'Almoço', name: 'Prato Equilibrado com Frango', desc: '100g de peito de frango grelhado, 3 colheres de arroz integral, 1 concha de feijão, salada verde à vontade com 1 fio de azeite.', ings: ['arroz integral', 'frango', 'salada', 'azeite', 'feijão'] },
      { type: 'Lanche da tarde', name: 'Iogurte com Maçã', desc: '1 pote de iogurte natural sem açúcar misturado com 1 maçã picada e canela a gosto.', ings: ['iogurte natural', 'maçã', 'canela'] },
      { type: 'Jantar', name: 'Omelete Nutritivo', desc: 'Omelete feito com 2 ovos inteiros, recheado com tomate, cebola e legumes salteados.', ings: ['ovos', 'legumes', 'tomate', 'cebola'] },
    ]
  },
  {
    day: 'Dia 2',
    meals: [
      { type: 'Café da manhã', name: 'Ovos com Espinafre', desc: '2 ovos mexidos com um punhado de espinafre fresco, acompanhado de 1 fatia de pão integral tostado.', ings: ['ovos', 'espinafre', 'pão integral'] },
      { type: 'Almoço', name: 'Carne Magra e Batata-doce', desc: '100g de patinho ou músculo cozido/grelhado, 100g de batata-doce cozida, brócolis no vapor à vontade.', ings: ['batata-doce', 'carne magra', 'brócolis'] },
      { type: 'Lanche da tarde', name: 'Mix de Castanhas', desc: 'Um punhado pequeno (aprox. 30g) de mix de castanhas (pará, caju, amêndoas) sem sal.', ings: ['castanhas'] },
      { type: 'Jantar', name: 'Sopa Leve de Frango', desc: 'Sopa caseira com cenoura, chuchu, abobrinha e 80g de frango desfiado. Evite macarrão na sopa.', ings: ['legumes', 'frango'] },
    ]
  },
  {
    day: 'Dia 3',
    meals: [
      { type: 'Café da manhã', name: 'Vitamina Energética', desc: 'Bata no liquidificador: 1 banana, 2 colheres de aveia, 200ml de leite desnatado ou vegetal e gelo.', ings: ['banana', 'aveia', 'leite'] },
      { type: 'Almoço', name: 'Peixe com Arroz Integral', desc: '1 filé de peixe (tilápia ou pescada) assado, 3 colheres de arroz integral, salada de folhas com tomate cereja.', ings: ['arroz integral', 'peixe', 'salada', 'tomate'] },
      { type: 'Lanche da tarde', name: 'Iogurte Proteico', desc: '1 pote de iogurte natural com 1 colher de sopa de sementes de abóbora ou girassol.', ings: ['iogurte natural', 'sementes'] },
      { type: 'Jantar', name: 'Salada Completa', desc: 'Tigela grande de folhas verdes, 80g de frango desfiado, cenoura ralada, tomate e 2 colheres de grão-de-bico cozido.', ings: ['frango', 'tomate', 'cenoura', 'grão-de-bico', 'salada'] },
    ]
  },
  {
    day: 'Dia 4',
    meals: [
      { type: 'Café da manhã', name: 'Ovos Mexidos e Fruta', desc: '2 ovos mexidos preparados com um fio de azeite e 1 fatia de mamão ou melão.', ings: ['ovos', 'fruta', 'azeite'] },
      { type: 'Almoço', name: 'Macarrão Integral com Carne', desc: '1 escumadeira de macarrão integral, molho de tomate caseiro e 100g de carne moída magra (patinho).', ings: ['macarrão integral', 'molho de tomate', 'carne moída'] },
      { type: 'Lanche da tarde', name: 'Banana com Pasta de Amendoim', desc: '1 banana cortada em rodelas com 1 colher de sopa rasa de pasta de amendoim integral (sem açúcar).', ings: ['banana', 'pasta de amendoim'] },
      { type: 'Jantar', name: 'Omelete Simples', desc: 'Omelete de 2 ovos acompanhado de uma salada verde generosa temperada com limão.', ings: ['ovos', 'salada', 'limão'] },
    ]
  },
  {
    day: 'Dia 5',
    meals: [
      { type: 'Café da manhã', name: 'Tapioca com Queijo', desc: '1 tapioca pequena (2 colheres de goma) recheada com 1 fatia de queijo branco (minas frescal). Acompanha café sem açúcar.', ings: ['tapioca', 'queijo branco', 'café'] },
      { type: 'Almoço', name: 'Prato Tradicional', desc: '3 colheres de arroz, 1 concha de feijão, 1 filé de frango grelhado e salada de repolho com cenoura.', ings: ['arroz', 'feijão', 'frango', 'salada', 'repolho', 'cenoura'] },
      { type: 'Lanche da tarde', name: 'Fruta e Castanhas', desc: '1 maçã ou pera acompanhada de 3 castanhas-do-pará.', ings: ['fruta', 'castanhas'] },
      { type: 'Jantar', name: 'Creme de Legumes', desc: 'Creme batido de abóbora ou cenoura com gengibre e um fio de azeite.', ings: ['legumes', 'abóbora', 'gengibre', 'azeite'] },
    ]
  },
  {
    day: 'Dia 6',
    meals: [
      { type: 'Café da manhã', name: 'Bowl de Iogurte', desc: '1 pote de iogurte natural coberto com 2 colheres de granola sem açúcar e morangos picados.', ings: ['iogurte natural', 'granola', 'morangos'] },
      { type: 'Almoço', name: 'Batata e Proteína', desc: '2 batatas inglesas médias cozidas, 100g de peixe ou frango assado, abobrinha e berinjela salteadas.', ings: ['batata', 'peixe', 'frango', 'legumes'] },
      { type: 'Lanche da tarde', name: 'Smoothie Refrescante', desc: 'Bata 1 polpa de fruta vermelha (sem açúcar) com água de coco ou água.', ings: ['frutas', 'água de coco'] },
      { type: 'Jantar', name: 'Salada com Atum', desc: 'Mix de folhas verdes, tomate, pepino e 1 lata de atum conservado em água (escorrido).', ings: ['salada', 'atum', 'tomate', 'pepino'] },
    ]
  },
  {
    day: 'Dia 7',
    meals: [
      { type: 'Café da manhã', name: 'Pão com Ovos', desc: '1 fatia de pão integral tostado com 2 ovos mexidos por cima. Acompanha 1 fatia de melancia.', ings: ['ovos', 'pão integral', 'fruta'] },
      { type: 'Almoço', name: 'Almoço de Domingo', desc: '3 colheres de arroz integral, 100g de carne magra assada, salada variada com palmito e azeitonas.', ings: ['arroz integral', 'carne magra', 'salada', 'palmito'] },
      { type: 'Lanche da tarde', name: 'Lanche Leve', desc: '1 pote de iogurte natural ou 1 fruta da sua preferência.', ings: ['iogurte natural', 'fruta'] },
      { type: 'Jantar', name: 'Refeição Livre', desc: 'Aproveite uma refeição livre (com moderação). Coma algo que você gosta muito, sem exageros.', ings: [] },
    ]
  }
];
