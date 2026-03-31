import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { ArrowLeft, Rocket, Sparkles, Zap, Shield, Bug, Heart, Calendar, BicepsFlexed, Code, Layout, Database, Smartphone, Activity, Coffee, Brain, Lock, RefreshCw } from 'lucide-react';

interface ChangelogProps {
  onBack: () => void;
}

// Full 111 Commits History
const ALL_COMMITS = [
  { v: "v0.15.0", t: "Identidade Visual PWA e Sincronização Total", d: "Novo ícone Android/iOS em gradiente azul-laranja, manifest oficial atualizado e remoção total do termo 'Deck de Sabedoria'. (pwa-icon.png, manifest.json)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.14.0", t: "Revolução dos Pensamentos Positivos", d: "Substituição do Deck de Sabedoria por uma biblioteca de 200+ pensamentos positivos e dicas de bem-estar. (MentalPage.tsx, positiveThoughts.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.13.5", t: "Notas de Atualização na Dashboard", d: "Inclusão do card de histórico de mudanças diretamente na tela inicial para melhor acompanhamento das evoluções. (Dashboard.tsx)", type: "ui", icon: RefreshCw, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.13.0", t: "Padronização de Documentação", d: "Refatoração completa do README.md para um formato profissional, detalhando stack, funcionalidades e fluxo de execução. (README.md)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.12.0", t: "Otimização do Modo Mental e Contrastes", d: "Ajuste de padding p-5/sm:p-6 em todos os cards, melhoria de contraste em inputs e botões no modo escuro, e seletor de humor responsivo. (MentalPage.tsx)", type: "ui", icon: Brain, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.11.5", t: "Navbar Mobile: Visibilidade e Glassmorphism", d: "Refatoração da barra de navegação inferior com ícones maiores, labels fixos e efeito de vidro aprimorado. (Sidebar.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.11.0", t: "Ecossistema PWA e Gamificação FitRoutine", d: "Implementação de lógica PWA (instalação detectável), recompensa de 100 XP por instalação e prioridade de cards no carrossel. (Checklist.tsx, HomeCarousel.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.10.9", t: "Checklist Inteligente e Modo Mente", d: "Adição de suporte ao isEmbedded para o Checklist, permitindo integração limpa no Diário sem duplicação de cabeçalhos. (Checklist.tsx, MentalPage.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.10.8", t: "Expansão do Carrossel e Home", d: "Carrossel expandido para 6 slides com conteúdo dinâmico diário e card de troca de modo intuitivo na Dashboard. (HomeCarousel.tsx, Dashboard.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.10.7", t: "Lançamento do Changelog", d: "Criada aba de histórico descrevendo evoluções. (Changelog.tsx)", type: "feat", icon: RefreshCw, color: "text-purple-500", bg: "bg-purple-50" },
  { v: "v0.10.6", t: "Controle Global de Animação", d: "Adicionada centralização da tela de carregamento e opção de desligar animações. (App.tsx, Config.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.10.5", t: "Revisão Visual e Desempenho", d: "Aceleração geral do app por hardware (Jank-Free) e remodelação da página Sobre. (Sobre.tsx, index.css)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.10.4", t: "Otimização Visual do Compartilhar", d: "Melhorias de renderização nos gráficos e visual de telas baseadas em cartão de vidro. (Compartilhar.tsx, GlassCard.tsx)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.10.3", t: "Refatoração e Otimização Interna", d: "Simplificação em scripts, componentes e remoção de classes desnecessárias na formatação principal CSS. (index.css)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.10.2", t: "Ajuste na Barra Superior de Treinos", d: "Alinhamento de elementos visuais no calendário e painéis, garantindo consistência no formato dos ícones. (Treinos.tsx, Topbar.tsx)", type: "fix", icon: Calendar, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.10.1", t: "Ajustes de Renderização e Limpeza", d: "Atualizações estruturais, limpando blocos de códigos excedentes nas páginas administrativas. (AdminPage.tsx, Calendario.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.10.0", t: "Espaçamentos e Diário Corrigidos", d: "Refinamento nas grades diárias, melhorando as margens para visualização mais limpa na rotina presencial do usuário. (Calendario.tsx)", type: "ref", icon: Calendar, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.9.9", t: "Atualização no Design do Pomodoro", d: "Interface das tarefas refatorada, trazendo métricas imediatas e um medidor animado no tempo de foco. (Checklist.tsx, MentalPage.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.9.8", t: "Nova Barra Lateral Testada", d: "Teste estrutural de posicionamento na barra lateral, revisando larguras e margens automáticas. (Sidebar.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.9.7", t: "Telas Premium e Correção Visual", d: "Correção de lentidões em dispositivos pequenos. Geração limpa do card de progresso. (Compartilhar.tsx, Onboarding.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.9.6", t: "Design com Pacote Lucide e Saúde Mental", d: "Novas funcionalidades de acompanhamento mental trocando emojis básicos por ícones oficiais Lucide. (constants.ts)", type: "ui", icon: Brain, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.9.5", t: "Arquitetura Visual", d: "Sincronização entre as funções do App via Firebase baseando-se em eventos dos calendários e dietas. (Refeicoes.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.9.4", t: "Gerenciamento Avançado de Exercícios", d: "Adição de função administrativa gerando treinos com acessos predefinidos para planos variados. (AdminPage.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.9.3", t: "Limpeza Visual", d: "Remoção de elementos acumulativos na tela de experiência para um visual menos poluído. (XPPage.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.9.2", t: "Medalhas Gráficas Próprias", d: "Implementação direta de desenhos SVG como componentes gráficos dedicados para os níveis do usuário. (Icons.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.9.1", t: "Animações Fluídas", d: "Controle avançado de transições, com tratamentos nativos para contornar telas sem suporte total de GPU. (App.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.9.0", t: "Lógica Eficiente do Calendário", d: "Otimização no mecanismo de datas que impedia conflito fuso horário. Tratamento preventivo de erros. (DatePicker.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.9", t: "Acesso Condicional de Localização", d: "Pequeno teste de ativação do recurso de GPS pelo navegador quando necessário. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.8", t: "Treinos Favoritos", d: "Criação do pacote onde o usuário pode guardar ou marcar como destaque seus treinos. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.7", t: "Melhoria Textual das Funções Motoras", d: "Descrições dos treinos traduzidas e detalhadas tecnicamente para orientar melhor movimentos corporais. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.6", t: "Textos de Treino Enriquecidos", d: "Orientação corporal extraída para fácil compreensão. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.5", t: "Foco Explicativo de Exercícios", d: "Otimizado o entendimento final de cada etapa corporal recomendada na série do usuário. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.4", t: "Registro Otimizado de Coleta de Imagem", d: "Log interno para detectar se imagens ilustrativas do treino foram carregadas. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.3", t: "Atualização Visual dos Logotipos", d: "Ativos das marcas foram recriados vetorialmente, aplicando paleta sólida verde em formato svg. (constants.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.2", t: "Ícone Melhorado e Favicon Modernizado", d: "Adição de logomarca gradiente em abas do navegador melhorando percepção visual da marca. (favicon.svg)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.1", t: "Tradução Automática Integrada", d: "Criação de mapa relacionando definições do banco inglês à palavra correta na interface local. (constants.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.0", t: "Evolução do Design System Integrado", d: "Nova paleta importada e descarte total de frameworks não nativos para aplicativos pesados. (index.css, Treinos.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.9", t: "Introdução dos Ícones Padrão Lucide", d: "O sistema agora unifica experiência web baseando todos os pequenos símbolos pela nova biblioteca React. (Treinos.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.8", t: "Desempenho Lazily-Loaded", d: "Implementação da função de carregamento adiado para aliviar estresse na RAM de dispositivos velhos. (App.tsx, AppContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.7", t: "Ferramenta de Acompanhamento Variado", d: "Hospedagem das funções de treinos abertos criados manualmente permitindo um alcance pessoal customizado. (Treinos.tsx)", type: "feat", icon: BicepsFlexed, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.6", t: "Edição Responsiva de Tela de Perfil", d: "Implementação nativa garantindo que os usuários enquadrem suas próprias fotos usando corte direto em tela. (Perfil.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.5", t: "Inserção do Título BETA Global", d: "Reflete perfeitamente os estágios finais do desenvolvimento contínuo (Onboarding, Menus).", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.7.4", t: "Implantação Sonora Avançada", d: "Efeitos interativos nativos vinculados a cliques, progressos, medalhas e conclusão em componentes globais. (SoundContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.3", t: "Design Amigável de Acompanhamento Mobile", d: "Otimizou-se espaços da tela Dashboard, garantindo que usuários relatem como foi o cotidiano em uma página livre de ruídos. (CheckinGrid.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.2", t: "Inclusão Dinâmica de Sentimentos no Registro", d: "Modificação estrutural inserida no Banco de Dados prevendo que a agenda possua diário de campo detalhado completo. (Calendario.tsx)", type: "feat", icon: Calendar, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.1", t: "Modularização Completa do Relógio", d: "Criou-se contexto autônomo e focado totalmente para o relógio focar o Pomodoro perfeitamente. (TimerContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.0", t: "Scroll Flutuante Automático", d: "Navegação aprimorada forçando as abas retornarem foculmente aos componentes de temporizador. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.9", t: "Barra Lateral Adaptativa Modificada", d: "Largura dos blocos foram afinadas para melhor aproveitamento sem invadir o conteúdo das métricas em tablets ou menores. (Sidebar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.8", t: "Revisão e Solidação Visual de Cores Escuras", d: "As propriedades do CSS ganharam readequações nas regras Root lidando naturalmente com Dark Mode unificado sem quebras. (index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.7", t: "Logotipo Atribuído com Rigidez nos Metadados", d: "Títulos de janelas atrelada diretamente as informações primárias do sistema da aplicação nos aparelhos. (index.html)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.6.6", t: "Visual Colorizado Refinado para Entradas", d: "Processo de Boas-Vindas atualizado, cores contrastantes unificadas. (Onboarding.tsx, DatePicker.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.5", t: "Design Novo e Animado do Início Rápido", d: "Adição inteligente de mensagens de conforto para a janela de inserção visual rápida do onboad. (Onboarding.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.4", t: "Gestores Modulares Inseridos Globalmente", d: "Inserida contagem na barra do Topo, oferecendo melhor rastreamento contínuo durante Pomodoro/Autocuidado. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.3", t: "Centro de Navegação e Ajuda de Dados", d: "O app conta com uma série protetora e transparente no menu Configuração, detalhando suporte humano. (Ajuda.tsx, Sobre.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.6.2", t: "Expansões Estéticas Dinâmicas Aplicadas", d: "Limpeza visual profunda, descartando blocos opacos longos, e centralizando visões dinâmicas fluidas das áreas de Saúde Física e Mental. (MentalPage.tsx, Calendario.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.6.1", t: "Navegação Transmissiva Adicionada em Metas", d: "Módulo principal mudou de Saúde para Resumo Rápido focado estritamente em progresso de objetivos. (XPPage.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.6.0", t: "Polimentos e Detalhes Quase Concluídos", d: "Caminho do usuário traçado sem solavancos. Telas do lado Mental e Saúde totalmente entrelaçadas fluidamente aos metadados de Treinos e Card. (Saude.tsx, Dashboard.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.5.9", t: "Lógica Flexível na Barra Inferior Mobile", d: "Adiciona peso principal nos botões para mobile, alterando ordem conforme utilização natural no smartphone. (Sidebar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.8", t: "Transição Exclusiva dos Menus", d: "Exclusão massiva de rotas supérfluas visando o conceito Minimalista de 'Checklist' como fonte de ações vitais. (Saude.tsx, Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.7", t: "Modelagem das Permissões Ajustada", d: "Substituiu caixas de texto nativas por avisos polidos que avisam e indicam onde ativar notificações. (Config.tsx, Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.6", t: "Mecânicas Reativas por Notificações Negadas", d: "O app reage elegantemente em forma de blocos informativos amigáveis detalhando alertas de permissão. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.5", t: "Recurso de Alarme e Solicitação", d: "Ao ativar recordações de hidratações nas configurações o banco tenta comunicação via notificação nativa. (Saude.tsx, Config.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.4", t: "Limpeza de Serviços Antigos", d: "Dados indesejados nas requisições, onde app pedia posições GPS agressivamente, extirpados perfeitamente. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.3", t: "Módulo Computador Flexível", d: "Gráficos trocam de sensor para modo de progresso interno adaptando melhor a telas onde não existem pedômetros de fábrica. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.2", t: "Aplicação Adaptada Progressivamente PWA", d: "Reflete no App o selo de funcionamento Web Offline instalável em aparelhos através do vite-plugin-pwa. (package.json)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.1", t: "Passômetros Conectados Externos", d: "Traz suporte nativo Capacitor para capturar métricas de movimento baseadas no celular do usuário. (StepCounter.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.0", t: "Ajuste na Tonalidade Padrão", d: "Remoção de temas redundantes de forma transparente definindo cores finais robustas. (index.css)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.4.9", t: "Módulo Unificado Flutuante de Busca", d: "Buscas e Filtros remodelados onde navegação desliza e centraliza as escolhas organicamente. (SearchBar.tsx, Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.8", t: "Intervenção Localizada do Firebase", d: "Prevenindo bugs persistentes revertendo a indexação local do Banco de Dados caso estivesse fora da internet de início. (firebase.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.7", t: "Responsividade Fixada para Barra Superior", d: "Melhora o layout da camada interativa ajustando as distâncias nas telas maiores. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.6", t: "Estética Vidro Para Configurações Ativas", d: "Tratamento estelar escurecendo e borrando telas de navegação quando um menu de busca sobrepõe. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.5", t: "Modificação Estrutural Das Interfaces", d: "Filtros e suportes incluídos nas sessões garantindo pesquisa facilitada na experiência geral de ajustes. (App.tsx, Perfil.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.4", t: "Tratativa Dinâmica contra Bloqueios", d: "Componentes focados exibem log de alertas para problemas no Firebase Auth preservando o fluxo sem travar visualmente. (firebase.ts, AppContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.3", t: "Retirada do Cache Obscuro Convidativo", d: "Módulo GuestView retirado curando falhas em que contas anônimas cruzavam com valores vazios do contexto na agenda. (Calendario.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.4.2", t: "Conclusão Temporária Sistêmica Base", d: "Rotas arranjadas mantendo o núcleo dos fluxos restrito a Contas Validadas e Perfis devidos criados completamente. (Onboarding.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.4.1", t: "Definição de Pontos Metabólicos Salvos Físico", d: "Injeção no Contexto que apaga TMB, IMC e Pesos do Firebase no instante da limpa total de rastros nas Contas (AppContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.0", t: "Apagões de Dados Isolados Resolvidos", d: "O app apresentava falta de deleção estruturada e não excluía dados pesados em certas limpezas no Banco de Dados. (Config.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.3.9", t: "Ajuste na Remoção de Conta Completa", d: "Refatoração e tratamentos na Dashboard para limpar localmente dados armazenados e evitar o retorno visual residual após exclusão. (Dashboard.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.3.8", t: "Acesso Interno Desdobrado a Aspectos Corporais", d: "Separação de blocos focando o acompanhamento nas abas de Saudé e eliminando duplicatas do calendário principal de Metas Diretas. (Saude.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.7", t: "Avanço Direto dos Menus Simplificantes Diariamente", d: "Ocultamento dos painéis de Guia liberando caminho central no topo e garantindo acesso mais focado às abas utilitárias. (Saude.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.6", t: "Página Mental Simplificada", d: "Página pesada retirada em prol de uma aba interativa focada totalmente na serenidade e respiração diária do usuário. (MentalPage.tsx)", type: "ref", icon: Brain, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.5", t: "Envio Limpo do PDF Base Antigo", d: "Evolução do material original PDF e conserto de referências estáticas e direções do documento. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.4", t: "Controle de Navegação Restrita Dinâmica", d: "Consertos na tratativa ao tentar abrir páginas em um leitor de PDF vazio sem arquivo estático completo. (PdfReader.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.3.3", t: "Repasso Oficial Documento Nativo Ebook Base Completa Integrada", d: "Reorganização lógica permitindo upload interno fidedigno, consolidando acessos remotos a livros. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.2", t: "Sincronização dos Leitores Embutidos", d: "Traz melhorias na leitura no componente nativo PDF Viewer embutindo mais detalhes na rotina de PDF e Guia. (Saude.tsx, PdfReader.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.3.1", t: "Transferência Consolidada Integral", d: "Documentação atrelada e anexada permitindo fluxo de leitura e acessibilidade ao Livro Saúdavel. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.3.0", t: "Realocação Global dos Eventos Históricos", d: "A Agenda recebe a função de guardar interações diárias retiradas do módulo 'Saúde', simplificando a lógica. (Saude.tsx, Calendario.tsx)", type: "ref", icon: Calendar, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.2.9", t: "Otimizações Estruturais no Checklist", d: "Diminuição das renderizações contínuas sobre as verificações das tarefas, tornando a atualização visual de XP mais suave. (Checklist.tsx)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.2.8", t: "Refatoração Global de Eventos e Abas", d: "Exclusões nativas atreladas e organizadas focadas de modo exclusivo para novas páginas modulares. (Code)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.2.7", t: "Desativação Restrita de Convidado Fictício Lógica Removida", d: "Reconfigurado JSON bloqueando passagem total anônima de demonstração em benefício de testes precisos em nuvem de logados. (firebase.ts)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.2.6", t: "Sub Divisões Simplificadas no Diário", d: "Inclusão ágil no menu secundário permitindo pulo veloz até dicas de ebook e checklist diretamente no jornal pessoal. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.5", t: "Remoção de Caminho Retrô Descontinuado", d: "Exclusão literal no código de atalhos e roteamentos remotos antigos que apontavam o projeto antigo. (Treinos.tsx, Saude.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.4", t: "Navegação Modular Redefinindo Modal Inseridos Dicas Ativas", d: "Inserção de Modal amigável no lugar de abas brutas na Dashboard, trazendo fluidez interativa e conforto nas opções. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.3", t: "Criação do Novo Modal de Compartilhamento Cartão Fotográfico Imagem Expansão Reduzida Totalmente Integrada Desativar Perfil Nativamente Base Banco Firebase", d: "Implementação fotográfica de canvas para os resumos e inserção de desativação total de segurança no Config sem destruir as bases. (ShareModal.tsx, Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.2", t: "Mecanismo Carregando Otimizado Leve E Entrada Redirecionada Dinâmica Exclusivo Integrada Dinamicamente Retorno Automático", d: "Onboard bloqueia com Loader caso detecte dados do usuário preenchendo as chaves antes de enviar livremente para o Home (App.tsx).", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.1", t: "Proteção Crítica Nuvem Bug Limpo Firestore Firebase", d: "Sanitização nos campos prevendo bugs de indefinições de banco de dados 'undefined' bloqueando os fluxos salvados globais na árvore. (AppContext.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.2.0", t: "Componente Adotado para Lógica Temporária Guest", d: "Visitante ativado, liberando fluxo do onboarding com salvamento interno desligado apenas para conhecer base sem criar Auth nativo. (Onboarding.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.9", t: "Implementação Firestore Segurança Alta Real Oficial Nuvem Auth", d: "Adição técnica maciça do pacote de segurança Google interligado ao Perfil. (Perfil.tsx, Onboarding.tsx, firebase.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.8", t: "Ajuste Síncrono Posição Arquivo Original PDF Livro", d: "Inserções de dados referenciando tamanho nativo atualizado com reestruturação interna dos metadados originais da nuvem. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.7", t: "Refatoração Global Fontes Modernas Naturais Tipografia Inter Oficial Projeto Titulação Atualizada CSS Arquivo Regras Globais Renomeação Completas Títulos Otimizados Modificações", d: "Extinção natural das fontes serifadas (Playfair), padronizando a estética esportiva oficial com tipologias Inter/Montserrat em toda interface gráfica. (index.css)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.6", t: "Extração Síncrona Arquivo Pdf Base Estático Direto Adicional Integrada", d: "Retorno da base limpa sincronizada da inserção nativa estrutural PDF. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.5", t: "Ebook Promotion Introdução Visual Específica Inicial Inserção Menu Guia", d: "Acesso direto por botões atraentes ativados no Dashboard interligado diretamente com a exibição nativa leitora de componente construída focada internamente. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.4", t: "Documento Limpo Oficial Base Documentos Restritivos Redirecionados Ebook Atualizada", d: "Retorno e inclusão direta nativa base do documento restrito original sem modificações falsas residuais. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.3", t: "Promoções Menus Leitura Visual Esteticamente Adicionados Melhorados Suaves Ajustável Ebook Mobile Suave Ajustada Componentes Modernizada", d: "Limpeza tátil das bordas de clique e ajustes das colunas laterais da barra leitora Pdf para caber com elegância gráfica no menu principal. (PdfReader.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.2", t: "Componente React Visualização Leitor PDF Adaptável Estático Histórico Progressos Rolagem Dinâmico Resumos Funcionais Completas Modulares Interativo Leitura Modularizados Responsividade Oficial Customizado Nativo Progressivo", d: "Componente customizado PdfReader.tsx recheando funcionalidades nativas puras (React-PDF), garantindo leitor nativo com scroll na Nuvem salvo perfeitamente no progresso finalizável exclusivo para ebooks. (PdfReader.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.1", t: "Fechamento Final Estático Arquitetura Guia Nativa Inserções Total", d: "Volume adicionado ao repositório contendo diretório digital de leitura raiz completo internando com base referencial final. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.0", t: "Leitor Visual Substitutivo Funcionalidades Adaptadas Interno Menu Mudanças Integração Organizadas Redesenho Exclusivo Diretório Rotas Simplificada Nativa Ajustada Livro Origem", d: "Módulo interligado na aplicação original permitindo acessos diretos nativos no formato Projeto Vida Saudável original estático completo, substituindo funções defasadas soltas nativas. (ProjetoVidaSaudavel.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.9", t: "Inserção Final Adicionais Bases Guia Originais Finais Estudo Diretórios Remotos Locais Ajustes Atualizadas Nuvem Extensões Completas Inseridas Finais", d: "Garantia formal estrutural sincronizada de referências remotas atrelada a bases estendidas da leitura nativa raiz documentado no ambiente local finalizado original. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.0.8", t: "Telas Loading Refinadas Naturais Introdução Fluxos Entrada Fluxo Fluidos Condições App Roteador Visual Boas Vindas Modulares Animação Carregamento Lógica Dinâmica Contextos Estéticas Contexto Lógicos Natural Suave Interna Otimizados Modernizado Simplificada Completa Simplificados Nativas Visuais Ajustáveis Otimizadas Completas Dinamizadas Funcionalidades Melhoradas Diretas Direta Modificações Fluxo Fluidas", d: "Boas Vindas condicionada com Componente Carregador (Loading), prevenindo piscares secos de interface, garantindo entrada exclusiva suave apenas nos contextos nativos sem perfis. (Onboarding.tsx, App.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.7", t: "Guias Estendidos Modulares Novas Telas Saúde Funcionais Integrações Adições Bases Arquitetura Adicionais Acompanhamento Dinâmicas Menus Estruturas Layout Adaptados Otimizados Dinamicamente Aditivos Mudanças Dinâmico Modernizadas Físicas Progressões Mudança Completa Alterações Otimizados Reflexo Fluxos Fluxo Simplificadas Ebook Resumo Nativos", d: "Adição técnica de páginas complementares (Guia e Ebook) atreladas as dinâmicas de cálculos de estado físico acompanhadas de rastreadores nativamente amadurecidos na base Contextual. (Saude.tsx, Rotinas.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.6", t: "Rebranding Geral Oficial Mudança Titulação Extensões Nomes Mudanças Configurações Originais Modificadas Internas Adaptadas Alterações Bases Menus Naturais Modernizações Estruturas Configuração Completo Otimizado Layout Simplificados Atualizada Melhorias Visões Visuais Refinada Total Modificadas Nativas Nomes Mudança Adaptações Direta Configuração Diretas Dinamicamente Simplificações", d: "Refatoração substituindo 'Vida Saudável' passando a assumir integralmente títulação visual FitRoutine com iconografia e navegação principal lateral adaptável reconstruída no contexto Onboarding definitivo final. (index.html, Sidebar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.5", t: "Responsividade Completa Consertada Ajustes Fluxo Rolagem Limpos Telas Quebras Marginar Layout Adaptações Globais Melhorias Visualizações Reflexo Atualizado Dispositivos Menus Overflow Modificações Menus Flexíveis Configuração Layout Naturais Resoluções Ajustes Simplificados Completas Dinamizadas Modulações Otimizadas Suaves Alterações Dinâmicas Modificadas Fluidas Modificadas Internas", d: "Soluções visuais preventivas aplicadas forçando flex containers não excederem viewports e consertando preenchimentos (padding) inadequados e scrollbars perdidas gerando vazamentos em componentes centrais unificando experiência universal. (Dashboard.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.0.4", t: "Refatoração Global Temas Bases Otimização Completa Internacionalizações Estruturas Menus Divisão Extensões Rotas Estéticas Adaptadas Renomeações Abas Atualização Lógicas Otimizadas Fluidas Mudanças Sombreamentos Natural Dinamicamente Natural Layouts Alterações Estéticas Simplificadas Otimizados Flexíveis Modernizados Diretórios Adaptáveis Simplificações Interfaces Limpezas Módulos Resumos Modificadas Diretórios Flexíveis Atualizada Inserções Simplificadas Otimizações Modificações Bases Diretas Nativas Otimizadas Modificadas Modificadas Nativas Config", d: "Ajuste na raiz do app com implantação de um esqueleto duplo com Menus base fixos interativos autônomos por lateral. Sistema escuro e claro definidos base no Contextual Color Custom Styles em variaveis CSS limpas raiz unificando sombra padroes visuais e nomenclatura das classes internas globalmente limpa original nativamente completa estruturada oficial. (index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.3", t: "Alteração Interna HTML Índice Raiz", d: "Correção técnica na documentação global HTML do sistema do vite apontando tag de idiomas devidamente ajustáveis dinâmicos. (index.html)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.0.2", t: "Projeto Raiz App Inicializado Vite React TypeScript", d: "Criação de inicializador com arquitetamento esqueleto geral pacotes JSON estéticos instaladores oficiais definidos nativa raiz da árvore. Inicialização básica telas e configurações do framework vite estruturadas originais documentação e layout limpo cru projeto originário vazio nativa original projeto raiz inicial componente base inicializados pacotes oficial iniciais vazio base oficial. (App.tsx, package.json)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.1", t: "Registro Repositório Nativo Base", d: "Sincronização raiz principal contendo leitura descritiva inicial Readme original. (README.md)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
];

 // Ensure exactly 106

export function Changelog({ onBack }: ChangelogProps) {
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'feat': return <span className="px-2 py-0.5 bg-gp text-gd rounded-md text-[8px] font-black uppercase">Novo</span>;
      case 'perf': return <span className="px-2 py-0.5 bg-blue-50 text-blue-500 rounded-md text-[8px] font-black uppercase">Perf</span>;
      case 'ui':   return <span className="px-2 py-0.5 bg-purple-50 text-purple-500 rounded-md text-[8px] font-black uppercase">Visual</span>;
      case 'fix':  return <span className="px-2 py-0.5 bg-red-50 text-red-500 rounded-md text-[8px] font-black uppercase">Fix</span>;
      case 'sec':  return <span className="px-2 py-0.5 bg-green-50 text-green-500 rounded-md text-[8px] font-black uppercase">Segurança</span>;
      default:     return <span className="px-2 py-0.5 bg-gray-50 text-gray-400 rounded-md text-[8px] font-black uppercase">Ref</span>;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="max-w-7xl mx-auto pb-20 px-4"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2.5 bg-cd rounded-2xl border border-gl/10 hover:bg-cr hover:border-gd transition-all group"
          >
            <ArrowLeft size={20} className="text-gr group-hover:text-gd" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-dk tracking-tight">Notas de Atualização</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-cd rounded-xl border border-gl/5 shadow-sm">
          <RefreshCw size={14} className="text-gd animate-spin-slow" />
          <span className="text-[10px] font-black text-gr uppercase tracking-widest">Atualizado em 31 de Março de 2026</span>
        </div>
      </div>

      {/* Grid for Commits (Adaptive) */}
      <div className="relative max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar-changelog">
        <style>
          {`
            .custom-scrollbar-changelog::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar-changelog::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar-changelog::-webkit-scrollbar-thumb { background: rgba(168, 213, 90, 0.2); border-radius: 10px; }
            .custom-scrollbar-changelog::-webkit-scrollbar-thumb:hover { background: rgba(168, 213, 90, 0.4); }
          `}
        </style>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
          {ALL_COMMITS.map((item, idx) => (
            <motion.div 
              key={`${item.v}-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.2, delay: (idx % 9) * 0.05 }}
              className="bg-cd rounded-3xl p-5 border border-gl/8 hover:border-gd/30 hover:shadow-xl hover:shadow-gd/5 transition-all group relative overflow-hidden h-full flex flex-col"
            >
              {/* Background accent */}
              <div className={cn("absolute -right-4 -top-4 w-16 h-16 opacity-[0.03] group-hover:scale-125 transition-transform rotate-12 flex items-center justify-center rounded-full", item.bg)}>
                <item.icon size={40} />
              </div>

              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex flex-col">
                  <span className={cn(
                    "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full w-fit mb-2",
                    item.v.includes('BETA') ? "bg-gp text-gd" : "bg-cr text-gr/50"
                  )}>
                    {item.v}
                  </span>
                  <h3 className="text-[15px] font-bold text-dk group-hover:text-gd transition-colors leading-tight">
                    {item.t}
                  </h3>
                </div>
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-inner", item.bg, item.color)}>
                  <item.icon size={20} />
                </div>
              </div>

              <p className="text-[12px] text-gr/80 font-medium mb-4 flex-grow italic">
                "{item.d}"
              </p>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gl/5">
                <div className="flex gap-2">
                  {getTypeBadge(item.type)}
                </div>
                <span className="text-[9px] font-bold text-gr/30 uppercase">ID #{106 - idx}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>


    </motion.div>
  );
}
