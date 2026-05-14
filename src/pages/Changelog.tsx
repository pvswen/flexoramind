import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import {
  ArrowLeft,
  Calendar,
  Filter,
  Info,
  Layout,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { PageHero, PageMetaPill, PagePanel } from '../components/PageScaffold';

interface ChangelogProps {
  onBack: () => void;
}

type ChangeType = 'feat' | 'fix' | 'ui' | 'perf' | 'sec' | 'ref';
type FilterType = 'all' | ChangeType;

type ChangeIcon = React.ComponentType<{ size?: number; className?: string }>;

interface ChangeItem {
  type: ChangeType;
  title: string;
  description: string;
  scope?: string;
}

interface ReleaseNote {
  version: string;
  date: string;
  summary: string;
  force?: boolean;
  changes: ChangeItem[];
}

const RELEASES: ReleaseNote[] = [
  {
    version: 'v0.51.8',
    date: '14 May 2026',
    summary: 'Exercícios em português, imagens preservadas e espaçamento global alinhado à tela de Início.',
    changes: [
      {
        type: 'feat',
        title: 'Conteúdo PT-BR em Treinos',
        description: 'O catálogo essencial de Treinos agora prioriza títulos, descrições, instruções curtas, aliases de busca e imagens por exercício em português brasileiro.',
        scope: 'src/data/exerciseContentPtBr.ts, src/services/exerciseCatalog.ts, src/pages/Treinos/index.tsx',
      },
      {
        type: 'fix',
        title: 'Fallbacks preservados',
        description: 'Exercícios fora da curadoria local continuam usando o catálogo antigo, evitando quebra de busca, seleção, imagem ou treino personalizado.',
        scope: 'src/services/exerciseCatalog.ts, src/hooks/useExerciseTranslation.ts',
      },
      {
        type: 'ui',
        title: 'Espaçamento padronizado',
        description: 'As principais telas passaram a usar o mesmo padrão de margem, largura, padding e espaçamento vertical da tela de Início.',
        scope: 'src/index.css, src/pages/*',
      },
      {
        type: 'ref',
        title: 'Auditoria de exercícios',
        description: 'Foi adicionada uma validação local para impedir que exercícios usados nos treinos fiquem sem conteúdo PT-BR obrigatório.',
        scope: 'scripts/auditExerciseContent.mjs, package.json',
      },
    ],
  },
  {
    version: 'v0.51.6',
    date: '14 May 2026',
    summary: 'Modo Crise refeito, menu mobile animado e nova configuração de animações.',
    changes: [
      {
        type: 'ui',
        title: 'Modo Crise reconstruído',
        description: 'A tela foi refeita com ajuda imediata, plano de segurança, técnicas de aterramento, respiração guiada e mensagem pronta para pedir apoio.',
        scope: 'src/pages/CrisisModePage/index.tsx',
      },
      {
        type: 'perf',
        title: 'Animações nas configurações',
        description: 'Configurações agora concentra os perfis Auto, Visual, Leve e Fluido em Animações, ajustando movimento, blur e efeitos conforme o dispositivo.',
        scope: 'src/pages/Config.tsx, src/App.tsx, src/index.css',
      },
      {
        type: 'ui',
        title: 'Menu mobile animado',
        description: 'A abertura e o fechamento do menu mobile receberam transições mais suaves, com overlay, folha inferior e alça sincronizados.',
        scope: 'src/components/Sidebar.tsx',
      },
      {
        type: 'ui',
        title: 'Vibração na web',
        description: 'A configuração agora se chama Vibração, ganhou intensidade Leve, Média e Forte, e também usa vibração em navegadores compatíveis.',
        scope: 'src/pages/Config.tsx, src/utils/haptic.ts',
      },
      {
        type: 'ref',
        title: 'Duplicações removidas',
        description: 'Controles de Configurações, permissão de notificações, navegação e dados legados foram simplificados para reduzir manutenção duplicada.',
        scope: 'src/components/SettingsControls.tsx, src/utils/notificationPermission.ts, src/constants.tsx',
      },
      {
        type: 'fix',
        title: 'Voltar mobile mais previsível',
        description: 'O gesto ou botão de voltar agora fecha busca e menu mobile antes de navegar para outra tela, preservando o usuário dentro do app.',
        scope: 'src/components/Topbar.tsx, src/components/Sidebar.tsx',
      },
    ],
  },
  {
    version: 'v0.51.5',
    date: '14 May 2026',
    summary: 'Correcoes na profundidade dos cards e no comportamento de voltar em dispositivos moveis.',
    changes: [
      {
        type: 'fix',
        title: 'Profundidade dos cards funcionando',
        description: 'A opcao em Temas agora aplica corretamente os modos Seco, Suave e Forte, alterando blur, sombra e sensacao de profundidade dos cards.',
        scope: 'src/components/ThemeController.tsx, src/index.css',
      },
      {
        type: 'fix',
        title: 'Voltar mobile fica dentro do app',
        description: 'O gesto ou botao de voltar do navegador em dispositivos moveis agora retorna para a tela anterior do app, ou para Inicio, sem redirecionar o usuario para fora da pagina.',
        scope: 'src/App.tsx, src/components/Topbar.tsx',
      },
    ],
  },
  {
    version: 'v0.51.4',
    date: '14 May 2026',
    summary: 'Adaptacao desktop aplicada as paginas restantes que ainda nao usavam a nova densidade.',
    changes: [
      {
        type: 'ui',
        title: 'Paginas restantes alinhadas ao desktop',
        description: 'Sobre e Notas de Atualizacao agora entram na mesma moldura desktop das telas principais, com largura e leitura mais equilibradas em monitores grandes.',
        scope: 'src/App.tsx, src/index.css',
      },
      {
        type: 'ui',
        title: 'Changelog com largura textual mais contida',
        description: 'A pagina de notas recebeu limite desktop proprio para evitar linhas e cards excessivamente largos, sem alterar mobile/tablet.',
        scope: 'src/index.css',
      },
    ],
  },
  {
    version: 'v0.51.3',
    date: '14 May 2026',
    summary: 'Ajuste de densidade dos conteudos em desktop, com calendario da Agenda Geral mais compacto.',
    changes: [
      {
        type: 'ui',
        title: 'Conteudo desktop com escala mais adequada',
        description: 'As paginas principais agora usam largura maxima mais controlada no desktop, evitando que cards e grids fiquem grandes demais em telas largas.',
        scope: 'src/index.css',
      },
      {
        type: 'ui',
        title: 'Agenda Geral compactada no desktop',
        description: 'O calendario deixou de esticar os dias como quadrados gigantes no desktop e agora usa altura controlada para melhorar leitura e proporcao.',
        scope: 'src/index.css',
      },
    ],
  },
  {
    version: 'v0.51.2',
    date: '14 May 2026',
    summary: 'Acabamento visual desktop nas paginas principais, sem impacto no layout mobile/tablet.',
    changes: [
      {
        type: 'ui',
        title: 'Aparencia desktop refinada',
        description: 'Inicio, Agenda Geral, Treinos, Refeicoes, Rotina, Saude, Passos, Mente, Diario, Meditacao, Balanco de Sono, Modo Crise, Progresso (XP), Meu Perfil, Configuracoes, Temas, Compartilhar e Ajuda/Privacidade receberam uma camada visual desktop com fundo sutil e realce tematico nos cards.',
        scope: 'src/index.css',
      },
    ],
  },
  {
    version: 'v0.51.1',
    date: '14 May 2026',
    summary: 'Adaptacao desktop das paginas principais do app, preservando a experiencia mobile.',
    changes: [
      {
        type: 'ui',
        title: 'Layout desktop padronizado nas telas principais',
        description: 'Inicio, Agenda Geral, Treinos, Refeicoes, Rotina, Saude, Passos, Mente, Diario, Meditacao, Balanco de Sono, Modo Crise, Progresso (XP), Meu Perfil, Configuracoes, Temas, Compartilhar e Ajuda/Privacidade agora usam uma moldura desktop consistente com gutters fluidos e largura maxima controlada.',
        scope: 'src/App.tsx, src/index.css',
      },
    ],
  },
  {
    version: 'v0.51.0',
    date: '14 May 2026',
    summary: 'Modernizacao da interface Desktop (Edge-to-Edge), novo Criador de Temas e sensores de passos web.',
    changes: [
      {
        type: 'ui',
        title: 'Novo Criador de Temas Premium',
        description: 'Interface refeita do zero com design edge-to-edge no desktop. Layout em duas colunas, seletor de cores em modal centralizado, sem scrolls longos e com novas animacoes suaves.',
        scope: 'src/components/CriadorTemas.tsx',
      },
      {
        type: 'feat',
        title: 'Integracao de Sensores Nativos na Web',
        description: 'Rastreio de passos agora compativel via web mobile usando sensores de movimento reais (DeviceMotionEvent). Desktop exibe aviso de exclusividade mobile.',
        scope: 'src/pages/Treinos/Passos.tsx',
      },
      {
        type: 'ui',
        title: 'Layout Edge-to-Edge no Desktop',
        description: 'As paginas principais (Dashboard, Configs, Sobre, Onboarding) agora se expandem em resolucoes grandes, utilizando grids responsivos fluidos no lugar de larguras restritas.',
        scope: 'Global',
      },
      {
        type: 'ui',
        title: 'Interface de Configuracoes Limpa',
        description: 'Removidas as descricoes secundarias dos botoes de acao na conta, deixando apenas o titulo para um visual direto e minimalista.',
        scope: 'src/pages/Config.tsx',
      },
      {
        type: 'ui',
        title: 'Onboarding Responsivo',
        description: 'Telas de apresentacao e login foram ajustadas para modelo centralizado no desktop, preservando totalmente a interface mobile.',
        scope: 'src/pages/Onboarding.tsx',
      },
      {
        type: 'ui',
        title: 'Diario Visualmente Rico',
        description: 'Praticas e entradas do Diario agora sao renderizadas com visual premium na Agenda Geral, exibindo icones tematicos.',
        scope: 'src/pages/Calendario/index.tsx',
      },
    ],
  },
  {
    version: 'v0.50.0',
    date: '15 Apr 2026',
    summary: 'Dataset local de exercícios (1324 itens) eliminando dependência de API externa e permitindo uso offline total.',
    changes: [
      {
        type: 'perf',
        title: 'ExerciseDB → Dataset Local Estático',
        description: 'Substituída API da RapidAPI por dataset local embutido. Busca instantânea, 100% offline e sem latência de rede.',
        scope: 'src/services/exerciseCatalog.ts, src/data/exercises.ts',
      },
      {
        type: 'ref',
        title: 'Novo serviço ExerciseCatalog',
        description: 'Implementação de busca e scoring local de exercícios, removendo dependência de chaves de API pagas.',
        scope: 'src/services/exerciseCatalog.ts',
      },
      {
        type: 'perf',
        title: 'Otimização de imagens de exercícios',
        description: 'Imagens agora carregam diretamente via URL (gifUrl), reduzindo processamento de blobs e melhorando o tempo de renderização.',
        scope: 'useExerciseImage.ts, exerciseImages.ts',
      },
      {
        type: 'ref',
        title: 'Cleanup de dependências legadas',
        description: 'Removidas chaves de API RapidAPI do .env e tipos associados no vite-env.d.ts.',
        scope: '.env, vite-env.d.ts',
      },
    ],
  },
  {
    version: 'v0.49.0',
    date: '15 Apr 2026',
    summary: 'Melhorias no Modo Crise, otimizacoes de performance, correcoes de tema e acessibilidade.',
    changes: [
      {
        type: 'feat',
        title: 'CrisisModePage renovado com novas funcionalidades',
        description: 'Titulos simplificados, botao CVV destacado, Safety Plan checklist, multiplas tecnicas de aterramento (5-4-3-2-1, gelo, relaxamento), seletor de tecnicas de respiracao, sistema de favoritos e afirmacoes personalizadas.',
        scope: 'src/pages/CrisisModePage/index.tsx',
      },
      {
        type: 'feat',
        title: 'SleepTracker com seletor customizado de hora',
        description: 'Novo input manual de hora de dormir com auto-formatacao e ajuste por passos. Renomeado para "Pontuacao Atual".',
        scope: 'src/components/SleepTracker.tsx',
      },
      {
        type: 'feat',
        title: 'Hook useReducedMotion para acessibilidade',
        description: 'Novo hook que detecta prefers-reduced-motion e dispositivos de baixa performance, permitindo adaptar animacoes.',
        scope: 'src/hooks/useReducedMotion.ts',
      },
      {
        type: 'perf',
        title: 'Otimizacoes de animacao em todos os componentes',
        description: 'will-change-transform adicionado, duracoes reduzidas (0.2s → 0.12s), AnimatePresence com mode="wait" e initial={false}, inline styles removidos de Config.tsx.',
        scope: 'Config.tsx, CrisisModePage.tsx, SleepTracker.tsx, Customizacao.tsx, Sidebar.tsx',
      },
      {
        type: 'fix',
        title: 'Tema Sistema agora aplica modo escuro/claro corretamente',
        description: 'Corrigido flash de cores na inicializacao. Tema padrao e tema aplicado respeitam imediatamente a preferencia do sistema.',
        scope: 'src/components/ThemeController.tsx',
      },
      {
        type: 'fix',
        title: 'ReferenceError no breathing animation corrigido',
        description: 'Variavel currentBreathingTech inicializada corretamente antes do useEffect.',
        scope: 'src/pages/CrisisModePage/index.tsx',
      },
      {
        type: 'ui',
        title: 'Scroll desabilitado quando menu mobile aberto',
        description: 'Body overflow hidden quando drawer menu esta aberto, impedindo scroll acidental na pagina de tras.',
        scope: 'src/components/Sidebar.tsx',
      },
      {
        type: 'ui',
        title: 'Interface mobile-first refinada',
        description: 'Touch targets melhorados, tamanhos de fonte otimizados, espacamentos ajustados para mobile.',
        scope: 'src/pages/CrisisModePage/index.tsx',
      },
      {
        type: 'fix',
        title: 'Android: Mapa nativo e permissão de notificações',
        description: 'Google Maps API Key configurado no local.properties. Permissão de notificações solicitada automaticamente na primeira inicialização quando usuário já está logado.',
        scope: 'android/local.properties, src/App.tsx',
      },
    ],
  },
  {
    version: 'v0.48.0',
    date: '13 Apr 2026',
    summary: 'Otimizacao de performance: carregamento de fontes, temas sem FOUC, bundle menor e correcoes de codigo.',
    changes: [
      {
        type: 'perf',
        title: 'Fontes Google carregadas de forma nao-bloqueante',
        description: 'Substituido @import CSS por <link rel="preload"> + <link media="print" onload> no HTML. Elimina request render-blocking e reduz FCP.',
        scope: 'index.html, src/index.css',
      },
      {
        type: 'perf',
        title: 'FOUC de tema eliminado',
        description: 'Variaveis CSS criticas injetadas inline no <head> antes do React montar. Tag <html> ja nasce com class="light" para evitar flash de conteudo sem estilo.',
        scope: 'index.html',
      },
      {
        type: 'ref',
        title: 'THEMES movido para modulo dedicado',
        description: 'Objeto THEMES separado de constants.tsx para src/data/themes.ts. Reduz o bundle sincrono inicial e permite que o controlador de temas seja importado isoladamente.',
        scope: 'src/data/themes.ts, src/constants.tsx, src/components/ThemeController.tsx',
      },
      {
        type: 'perf',
        title: 'Chunks manuais para bibliotecas grandes',
        description: '@tanstack/react-virtual e html-to-image agora em chunks separados (vendor-virtual, vendor-html-to-image) melhorando cache e paralelismo de download.',
        scope: 'vite.config.ts',
      },
      {
        type: 'perf',
        title: 'Prefetch idle no mobile habilitado',
        description: 'Mobile agora faz prefetch de ate 2 rotas em requestIdleCallback, melhorando a performance percebida na navegacao subsequente.',
        scope: 'src/App.tsx',
      },
      {
        type: 'fix',
        title: 'setTimeout dentro de setState corrigido',
        description: 'unlockBadge usava setTimeout dentro do updater de setState para disparar evento — substituido por Set de deduplicacao + queueMicrotask, evitando disparos duplos.',
        scope: 'src/context/AppContext.tsx',
      },
      {
        type: 'fix',
        title: 'Geracao de ID mais robusta em addCustomMeal',
        description: 'ID agora combina timestamp base-36 + random string, eliminando colisoes causadas por Math.random() puro.',
        scope: 'src/context/AppContext.tsx',
      },
      {
        type: 'fix',
        title: 'Tipo user corrigido para Firebase User | null',
        description: 'Estado user tipado como any substituido por User | null, eliminando lacunas de tipo no AppContext.',
        scope: 'src/context/AppContext.tsx',
      },
      {
        type: 'fix',
        title: 'Mutacao de dados de treino corrigida',
        description: 'EXERCISE_RECOMMENDATION_OVERRIDES agora aplicado via spread ao construir STATIC_EXERCISE_MAP, sem mutar o objeto importado.',
        scope: 'src/pages/Treinos/index.tsx',
      },
      {
        type: 'ref',
        title: 'Objetos de treino depreciados removidos',
        description: '_DEPRECATED_HOME_WORKOUTS e _DEPRECATED_GYM_WORKOUTS deletados junto com JSX associado, eliminando criacao de elementos React em nivel de modulo.',
        scope: 'src/pages/Treinos/index.tsx',
      },
    ],
  },
  {
    version: 'v0.47.0',
    date: '12 Apr 2026',
    summary: 'Refactor completo da Dashboard e Agenda Geral com novos recursos e UX refinado.',
    changes: [
      {
        type: 'ui',
        title: 'Agenda Geral completamente refinada',
        description: 'Novo header com data e badge de dias concluidos, tab bar com active state do tema, celulas do calendario com cores CSS vars, hint de toque quando nenhum dia esta selecionado.',
        scope: 'src/pages/Calendario/index.tsx',
      },
      {
        type: 'ui',
        title: 'Painel de dia com sub-tabs enriquecidos',
        description: 'Header com badge de status, inner tabs com active state solido. Diario mostra mood icon SVG e word count. Saude exibe grid peso/hidracao + card de sono. Treino lista exercicios com bullets tematicos.',
        scope: 'src/pages/Calendario/index.tsx',
      },
      {
        type: 'feat',
        title: 'Lembretes do sistema sempre visiveis',
        description: 'Diario e Hidracao agora aparecem como itens com toggle independente de estarem ativos. Suplementos de hoje listados com icone Pill e status Tomado/Pendente. Personalizados com empty state e link inline para adicionar.',
        scope: 'src/pages/Calendario/index.tsx',
      },
      {
        type: 'ui',
        title: 'Aba Resumo com stats em grid 2x2 e historico refinado',
        description: 'Cards de estatisticas em grade glassmorphism com accent stripe. Historico do diario com mood icon SVG, word count e botao de exclusao visivel no hover. Progresso semanal com header TrendingUp e barras tematicas.',
        scope: 'src/pages/Calendario/index.tsx',
      },
      {
        type: 'ui',
        title: 'Dashboard: Registro Rapido refinado',
        description: 'Layout clean em duas linhas: hidratacao + humor (ícones SVG sem label) na primeira, peso na segunda. Header sem redirecionamento. Sem emojis.',
        scope: 'src/pages/Dashboard.tsx',
      },
      {
        type: 'feat',
        title: 'Dashboard: Revisao Semanal com navegacao',
        description: 'Modal de revisao semanal com cards clicaveis que redirecionam a cada secao (calendario, treinos, saude, xp). Dados reais de sequencia, treinos, check-ins e XP da semana.',
        scope: 'src/pages/Dashboard.tsx',
      },
      {
        type: 'ui',
        title: 'Dashboard: Missoes Diarias sem emojis',
        description: 'Todos os emojis substituidos por icones Lucide SVG para maior consistencia visual e acessibilidade em todas as missoes.',
        scope: 'src/components/DailyMissions.tsx',
      },
      {
        type: 'ui',
        title: 'Dashboard: Timeline de Habitos refinada',
        description: 'Badge circular de progresso que fica solido ao 100%, barras de modulo animadas via motion, footer adaptativo com CTA contextual. Cards Inspiracao Diaria, Sua Rotina e Tendencia de Humor removidos.',
        scope: 'src/pages/Dashboard.tsx',
      },
      {
        type: 'fix',
        title: 'HomeCarousel: inline style substituido por Tailwind',
        description: 'Removido style={{ minHeight: 200 }} e substituido por classe min-h-52 do Tailwind para manter consistencia de estilo.',
        scope: 'src/components/HomeCarousel.tsx',
      },
      {
        type: 'fix',
        title: 'Comentarios JSX nao fechados corrigidos',
        description: 'Erros de sintaxe causados por comentarios JSX sem chave de fechamento corrigidos em Dashboard e Calendario.',
        scope: 'src/pages/Dashboard.tsx, src/pages/Calendario/index.tsx',
      },
    ],
  },
  {
    version: 'v0.46.2',
    date: '12 Apr 2026',
    summary: 'Notas de atualizacao refeitas e diagnostico web mais claro no login Google.',
    changes: [
      {
        type: 'ui',
        title: 'Pagina de notas de atualizacao refeita',
        description: 'Nova estrutura por versao, com leitura mais limpa e foco em usabilidade no mobile.',
        scope: 'src/pages/Changelog.tsx',
      },
      {
        type: 'fix',
        title: 'Login Google no web com fallback seguro',
        description: 'Fluxo agora tenta popup e alterna para redirect quando necessario, evitando falhas comuns no navegador.',
        scope: 'src/pages/Onboarding.tsx',
      },
      {
        type: 'fix',
        title: 'Erro real de autenticacao exibido no onboarding',
        description: 'Durante validacao, o app mostra o codigo/mensagem bruta para acelerar o diagnostico.',
        scope: 'src/pages/Onboarding.tsx',
      },
      {
        type: 'sec',
        title: 'Firebase Auth web inicializado com resolver de popup/redirect',
        description: 'Ajuste no initializeAuth para impedir auth/argument-error no login Google do web.',
        scope: 'src/firebase.ts',
      },
      {
        type: 'ref',
        title: 'Limpeza de textos com caracteres quebrados no modulo de notas',
        description: 'Removido historico poluido por mojibake para manter o changelog legivel e consistente.',
        scope: 'src/pages/Changelog.tsx',
      },
    ],
  },
  {
    version: 'v0.46.2',
    date: '11 Apr 2026',
    summary: 'Release obrigatoria de estabilidade para notificacoes, sessao e mapa nativo.',
    force: true,
    changes: [
      {
        type: 'fix',
        title: 'Ativacao de notificacoes abre direto o sistema',
        description: 'Removida tela intermediaria: ao ativar, o app abre direto as permissoes do Android.',
      },
      {
        type: 'fix',
        title: 'Sessao mantida apos atualizar o app',
        description: 'Persistencia de autenticacao reforcada para evitar novo login apos update.',
      },
      {
        type: 'ui',
        title: 'Ajustar foto de perfil mais intuitivo',
        description: 'Fluxo de corte/zoom refinado para facilitar centralizacao do rosto.',
      },
      {
        type: 'fix',
        title: 'Mapa de passos com localizacao atual mais estavel',
        description: 'Melhorias no fluxo de permissao e inicializacao da posicao no mapa nativo.',
      },
    ],
  },
  {
    version: 'v0.46.1',
    date: '10 Apr 2026',
    summary: 'Rebrand visual e tecnico para FlexoraMind.',
    changes: [
      {
        type: 'ui',
        title: 'Rebrand ZenFit -> FlexoraMind na interface',
        description: 'Nome, labels e elementos visuais atualizados para a nova marca.',
      },
      {
        type: 'ref',
        title: 'Pacote Android renomeado para novo namespace',
        description: 'Atualizacao tecnica do app id e classes Android para refletir o rebrand.',
      },
      {
        type: 'sec',
        title: 'Integracao Firebase revisada para novo projeto',
        description: 'Atualizacao de arquivos e chaves para manter autenticacao e servicos ativos.',
      },
    ],
  },
  {
    version: 'v0.46.0',
    date: '09 Apr 2026',
    summary: 'Redesign do onboarding e melhoria da primeira experiencia.',
    changes: [
      {
        type: 'ui',
        title: 'Onboarding premium em card unico',
        description: 'Novo layout com foco em clareza, ritmo visual e onboarding mais direto.',
      },
      {
        type: 'ui',
        title: 'Brand lockup refinado para mobile e tablet',
        description: 'Logo + assinatura da marca ajustados para ficar consistentes em diferentes telas.',
      },
      {
        type: 'fix',
        title: 'Fluxos de autenticacao e cadastro mais robustos',
        description: 'Ajustes de estados e mensagens para reduzir bloqueios no primeiro acesso.',
      },
    ],
  },
  {
    version: 'v0.45.1',
    date: '07 Apr 2026',
    summary: 'Polimento de UX em rotina, progresso e perfil.',
    changes: [
      {
        type: 'ui',
        title: 'Rotina refeita com estrutura mais clara',
        description: 'Tela reorganizada para facilitar acompanhamento diario e conclusao de tarefas.',
      },
      {
        type: 'feat',
        title: 'Pacote de badges exclusivos por missao',
        description: 'Novas conquistas visuais vinculadas a metas reais de uso do app.',
      },
      {
        type: 'ui',
        title: 'Tela de progresso (XP) redesenhada',
        description: 'Hierarquia visual mais forte, mantendo os dados e regras existentes.',
      },
    ],
  },
  {
    version: 'v0.45.0',
    date: '03 Apr 2026',
    summary: 'Base tecnica fortalecida para mapa, seguranca e navegacao.',
    changes: [
      {
        type: 'fix',
        title: 'Mapa de passos corrigido com chave valida',
        description: 'A API key passou para variavel de ambiente e eliminou erro de inicializacao.',
      },
      {
        type: 'sec',
        title: 'Config Firebase migrada para variaveis de ambiente',
        description: 'Chaves removidas de arquivo commitado e fluxo de setup padronizado.',
      },
      {
        type: 'ui',
        title: 'Navegacao mobile e desktop refinada',
        description: 'Aba ativa com maior destaque visual e leitura melhor da navegacao lateral.',
      },
    ],
  },
];

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Tudo' },
  { key: 'feat', label: 'Novos recursos' },
  { key: 'fix', label: 'Correcoes' },
  { key: 'ui', label: 'Visual' },
  { key: 'perf', label: 'Performance' },
  { key: 'sec', label: 'Seguranca' },
  { key: 'ref', label: 'Tecnico' },
];

const TYPE_META: Record<ChangeType, { label: string; badgeClass: string; icon: ChangeIcon }> = {
  feat: {
    label: 'Novo',
    badgeClass: 'bg-gp text-gd',
    icon: Rocket,
  },
  fix: {
    label: 'Fix',
    badgeClass: 'bg-red-500/10 text-red-500',
    icon: Wrench,
  },
  ui: {
    label: 'Visual',
    badgeClass: 'bg-[#3A86FF]/10 text-[#3A86FF]',
    icon: Layout,
  },
  perf: {
    label: 'Perf',
    badgeClass: 'bg-amber-500/10 text-amber-500',
    icon: Zap,
  },
  sec: {
    label: 'Seguranca',
    badgeClass: 'bg-emerald-500/10 text-emerald-500',
    icon: ShieldCheck,
  },
  ref: {
    label: 'Tecnico',
    badgeClass: 'bg-white/10 text-gr dark:bg-white/10 dark:text-white/70',
    icon: Info,
  },
};

export function Changelog({ onBack }: ChangelogProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const visibleReleases = useMemo(() => {
    return RELEASES
      .map((release) => ({
        ...release,
        changes:
          activeFilter === 'all'
            ? release.changes
            : release.changes.filter((change) => change.type === activeFilter),
      }))
      .filter((release) => release.changes.length > 0);
  }, [activeFilter]);

  const totalVisibleChanges = useMemo(() => {
    return visibleReleases.reduce((total, release) => total + release.changes.length, 0);
  }, [visibleReleases]);

  const latestVersion = RELEASES[0]?.version || 'v0.0.0';
  const latestDate = RELEASES[0]?.date || '-';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.18 }}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        icon={RefreshCw}
        eyebrow="Notas de Atualizacao"
        actions={(
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-[18px] border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition hover:border-gd/25 hover:text-gd dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
          >
            <ArrowLeft size={15} />
            Voltar
          </button>
        )}
        meta={(
          <>
            <PageMetaPill tone="accent">{latestVersion}</PageMetaPill>
            <PageMetaPill>{totalVisibleChanges} itens visiveis</PageMetaPill>
            <PageMetaPill>{visibleReleases.length} releases</PageMetaPill>
            <PageMetaPill tone="success">
              <Calendar size={11} />
              Atualizado em {latestDate}
            </PageMetaPill>
          </>
        )}
      />

      <PagePanel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/80 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-gr dark:border-white/10 dark:bg-white/[0.05] dark:text-white/75">
            <Filter size={12} className="text-gd" />
            Filtro rapido
          </div>

          {FILTERS.map((filter) => {
            const selected = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-bold transition border',
                  selected
                    ? 'bg-gp text-gd border-gd/30'
                    : 'bg-white/70 text-gr border-black/8 hover:border-gd/20 hover:text-dk dark:bg-white/[0.05] dark:text-white/75 dark:border-white/10',
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </PagePanel>

      <div className="space-y-4">
        {visibleReleases.length === 0 ? (
          <PagePanel className="p-6 text-center text-sm font-medium text-gr dark:text-white/70">
            Nenhuma atualizacao encontrada para este filtro.
          </PagePanel>
        ) : (
          visibleReleases.map((release) => (
            <PagePanel
              key={`${release.version}-${release.date}`}
              className="p-5 sm:p-6 border border-black/8 dark:border-white/10"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="rounded-full bg-black/[0.06] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:bg-white/[0.08] dark:text-white/70">
                      {release.version}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-gr/75 dark:text-white/50">
                      {release.date}
                    </span>
                    {release.force ? (
                      <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-red-500">
                        Atualizacao obrigatoria
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm sm:text-[15px] font-semibold text-dk dark:text-white">
                    {release.summary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {release.changes.map((change, index) => {
                  const meta = TYPE_META[change.type];
                  const ChangeTypeIcon = meta.icon;
                  return (
                    <div
                      key={`${release.version}-${index}-${change.title}`}
                      className="rounded-2xl border border-black/8 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-xl bg-gd/10 text-gd flex items-center justify-center">
                            <ChangeTypeIcon size={14} />
                          </div>
                          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.12em]', meta.badgeClass)}>
                            {meta.label}
                          </span>
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-dk dark:text-white mb-1">{change.title}</h4>
                      <p className="text-xs leading-relaxed text-gr/85 dark:text-white/72">{change.description}</p>
                      {change.scope ? (
                        <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-gr/55 dark:text-white/45">
                          {change.scope}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </PagePanel>
          ))
        )}
      </div>

      <PagePanel className="p-4 sm:p-5">
        <div className="text-xs text-gr/80 dark:text-white/70 leading-relaxed">
          As notas acima mostram as mudancas mais relevantes das ultimas releases. Para suporte rapido,
          use a aba Ajuda e anexe print/erro com horario.
        </div>
      </PagePanel>
    </motion.div>
  );
}
