import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Dumbbell,
  Filter,
  Layout,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { pageTransition } from '../lib/motion';
import { cn, glassCardClass } from '../lib/utils';
import { PageHero } from '../components/PageHero';

interface ChangelogProps {
  onBack: () => void;
}

type ChangeType = 'interface' | 'treinos' | 'privacidade' | 'desempenho' | 'premium' | 'correcao';
type FilterType = 'todos' | ChangeType;

type ChangeItem = {
  type: ChangeType;
  title: string;
  description: string;
};

type ReleaseNote = {
  version: string;
  date: string;
  summary: string;
  changes: ChangeItem[];
};

const RELEASES: ReleaseNote[] = [
  {
    version: 'Em preparação — Partes 2 e 3',
    date: '11 de setembro de 2026',
    summary: 'Jornadas de corpo e mente integradas e persistência consolidada. Alterações ainda aguardam publicação e aceite manual.',
    changes: [
      { type: 'interface', title: 'Um ciclo de cuidado diário', description: 'Check-in compartilhado, atividades escolhidas na rotina, refeições com porção, escrita com rascunho e pausas com controles claros.' },
      { type: 'treinos', title: 'Revisar antes de salvar', description: 'Acompanhamento simples ou avançado. Sessões salvas por ID, sem corte silencioso em 50 registros; perfis antigos grandes precisam de migração assistida.' },
      { type: 'interface', title: 'Aparência consistente', description: 'Conteúdo sólido, vidro discreto na navegação, três paletas iniciais e personalização avançada preservada.' },
      { type: 'correcao', title: 'Registros com contexto', description: 'Ocorrências reagendadas independentes, conclusão vinculada à atividade, datas locais e hidratação nova em ml, preservando valores antigos sem unidade definida.' },
      { type: 'desempenho', title: 'Carregar quando precisar', description: 'Relatórios e editor sob demanda, sem carregar treinos antecipadamente ao abrir Hoje.' },
      { type: 'privacidade', title: 'Conta e preferências claras', description: 'Medidas corporais opcionais, rascunho de perfil e ações distintas para gerenciar assinatura, desativar conta e excluir dados.' },
    ],
  },
  {
    version: 'Em preparação — Parte 1',
    date: '7 de setembro de 2026',
    summary: 'Registro da primeira etapa: corpo e mente organizados em quatro áreas.',
    changes: [
      { type: 'interface', title: 'Hoje, Minha rotina, Biblioteca e Evolução', description: 'Quatro destinos principais no computador e no celular. Atividades, semana, calendário e metas ficam na rotina; os recursos e ferramentas avançadas ficam na Biblioteca.' },
      { type: 'interface', title: 'Bem-estar sem pontos ou competição', description: 'XP, níveis, missões, desafios, escudos e avisos de sequência saíram da experiência ativa. Seus registros e dados antigos foram preservados; os atalhos antigos abrem Evolução.' },
      { type: 'interface', title: 'Conta e ajuda organizadas', description: 'Perfil, Configurações, Aparência e Ajuda ficam no menu da conta. Compartilhar resumo fica em Evolução. Emergência continua disponível sem login.' },
      { type: 'privacidade', title: 'Ferramentas opcionais, sem recomendações automáticas de doses', description: 'Suplementos e medidas continuam disponíveis como registros manuais. Sugestões automáticas de doses e classificação geral de risco foram retiradas.' },
      { type: 'premium', title: 'Planos preservados', description: 'Preços, limites Free/PRO, temas, exportações e históricos existentes não foram migrados nesta etapa.' },
    ],
  },
  {
    version: `v${__APP_VERSION__}`,
    date: '6 de setembro de 2026',
    summary: 'Um visual mais leve, com vidro líquido, movimentos suaves e um jeito mais simples de criar e personalizar seus temas.',
    changes: [
      {
        type: 'interface',
        title: 'Vidro líquido e movimentos suaves',
        description: 'Cartões e navegação ganharam transparência, reflexos e transições sutis. Escolha o acabamento em Aparência e ajuste as animações ao seu conforto.',
      },
      {
        type: 'interface',
        title: 'Crie um tema com prévia de verdade',
        description: 'Comece com uma paleta pronta, escolha cores visualmente e confira os modos claro e escuro com seu fundo. O primeiro tema personalizado está incluído no Free.',
      },
      {
        type: 'correcao',
        title: 'Navegação e edição mais consistentes',
        description: 'Busca sem acentos e sem resultados cortados, atalhos mais claros no celular e confirmação antes de descartar alterações de um tema.',
      },
      {
        type: 'interface',
        title: 'Reformulação de navegação e componentes',
        description: 'Sidebar, dock mobile, cabeçalho, botões, superfícies, diálogos, alertas e estados vazios passaram a seguir uma base visual única, com foco visível e alvos de toque maiores.',
      },
      {
        type: 'interface',
        title: 'Badges de conquista removidos',
        description: 'Medalhas, coleções, títulos equipáveis, toasts de desbloqueio e selos decorativos foram retirados dos fluxos. XP, níveis, metas, missões e históricos continuam disponíveis.',
      },
      {
        type: 'interface',
        title: 'Aparência e temas v2',
        description: 'A antiga tela Temas foi reorganizada como Aparência, com seis paletas essenciais, prévia isolada, aplicar/cancelar, modo do sistema e fallback seguro para configurações antigas.',
      },
      {
        type: 'correcao',
        title: 'Dados preservados durante a reformulação',
        description: 'Campos legados de badges não são apagados por patches de UI. O Diário mantém rascunho local por usuário e a limpeza de fundos espera confirmação do servidor.',
      },
      {
        type: 'desempenho',
        title: 'Validação desktop e mobile',
        description: 'Foram validados 152 testes unitários, 16 cenários E2E em desktop/mobile, typecheck, auditorias de conteúdo e build web.',
      },
      {
        type: 'correcao',
        title: 'iOS abre a tela de entrada sem atraso de OAuth web',
        description: 'A inicialização nativa não carrega o resolver de popup web antes da autenticação. O app deixa a tela de carregamento e apresenta a entrada mesmo sem sessão.',
      },
      {
        type: 'desempenho',
        title: 'Validação multiplataforma na CI',
        description: 'A CI compila Android Debug/Release e iOS Debug/Release. O simulador iOS verifica a abertura do app e a renderização da tela de entrada.',
      },
      {
        type: 'privacidade',
        title: 'Preflight de configuração de release',
        description: 'Checagens locais confirmam projeto Firebase, URL HTTPS, preços Stripe, uso de emuladores e ausência de segredos nas variáveis públicas.',
      },
      {
        type: 'interface',
        title: 'Documentação de publicação atualizada',
        description: 'As etapas manuais de Firebase, Stripe Sandbox, assinatura, homologação e deploy estão reunidas em PENDENCIAS_MANUAIS.md. O código está integrado na main; o Hosting aguarda a configuração Web de produção.',
      },
      {
        type: 'privacidade',
        title: 'Segurança e ciclo de vida da conta',
        description: 'Privilégios dependem do servidor. Exclusão exige autenticação recente e possui limpeza com retry de dados, arquivos e identidade.',
      },
      {
        type: 'correcao',
        title: 'Fotos, datas e sincronização',
        description: 'Fotos são enviadas ao Storage. Dias usam o horário local. Alterações têm fila persistente, patches e suporte a migração gradual para subcoleções.',
      },
      {
        type: 'correcao',
        title: 'Emergência acessível offline',
        description: 'Acesso sem login e reabertura offline após o armazenamento inicial dos arquivos do aplicativo.',
      },
      {
        type: 'premium',
        title: 'Cobrança e fundos personalizados',
        description: 'Eventos de cobrança têm lease e reprocessamento seguro. Fundos de temas possuem upload e remoção, com permissão PRO no servidor.',
      },
      {
        type: 'interface',
        title: 'Nova página de Metas',
        description: 'Sistema completo de definição e acompanhamento de metas mensuráveis. Suporte para templates (perda de peso, ganho muscular, sono, meditação), progresso com barra visual, e integração com sistema de cobrança (3 metas para FREE, ilimitado para PRO).',
      },
      {
        type: 'interface',
        title: 'Notificações web e nativas unificadas',
        description: 'Permissão, lembretes configurados, hidratação e teste usam a mesma interface. A agenda nativa é renovada ao abrir o app; notificações web não dependem de um serviço de push.',
      },
      {
        type: 'interface',
        title: 'Toast System global',
        description: 'Novo sistema de notificações toast não-bloqueantes substituindo alert() nativo. Melhor UX com feedback visual suave em toda a aplicação.',
      },
      {
        type: 'interface',
        title: 'Redesign premium da página de Perfil',
        description: 'Interface simplificada e mais moderna para edição de perfil. Cards organizados (Avatar + Info, Dados Pessoais, Saúde), melhor hierarquia visual, e adaptação automática a todos os temas.',
      },
      {
        type: 'interface',
        title: 'Ícones na barra de pesquisa',
        description: 'Resultados da pesquisa agora exibem ícones reais das páginas ao lado do nome, facilitando identificação visual. Mapeamento dinâmico de ícones Lucide.',
      },
      {
        type: 'interface',
        title: 'Histórico de Diário redesenhado',
        description: 'Registros de diário no calendário agora exibem ícones categorizados (respiração, exercício, reflexão) com cores distintas, similar ao design do Dia Selecionado. Layout mais limpo e informativo.',
      },
      {
        type: 'interface',
        title: 'Ajuste de foto de perfil otimizado',
        description: 'Modal de crop de foto redesenhado com melhor UX mobile e desktop. Controles de zoom mais acessíveis, preview responsivo, e animações suaves.',
      },
      {
        type: 'interface',
        title: 'Tema adaptável no Perfil',
        description: 'Fundo do header de perfil e cards de estatísticas (IMC, Idade, TMB) agora se adaptam automaticamente ao tema ativo do usuário.',
      },
      {
        type: 'correcao',
        title: 'Correção de bugs visuais',
        description: 'Corrigidas classes CSS inválidas no cálculo de IMC que causavam exibição vazia. Substituição de alert() por toast em toda a aplicação. Tipos TypeScript ajustados para maior consistência.',
      },
      {
        type: 'interface',
        title: 'Compartilhamento sem badge de dia',
        description: 'Removido o badge DIA X da imagem de compartilhamento para focar apenas nas métricas de progresso geral.',
      },
      {
        type: 'correcao',
        title: 'Visibilidade da barra de pesquisa no desktop',
        description: 'Corrigida opacidade do fundo da barra de pesquisa no desktop (aumentada para 70% no light e 50% no dark) para garantir visibilidade constante.',
      },
      {
        type: 'interface',
        title: 'Restrição de temas criados para usuários FREE',
        description: 'Em Meus Temas, usuários do plano FREE agora veem o modal "Libere os temas premium" ao tentar aplicar temas personalizados criados. Apenas usuários PRO podem criar e aplicar temas customizados.',
      },
      {
        type: 'interface',
        title: 'Configurações de notificações unificadas',
        description: 'Integradas as seções "Notificações" e "Notificações Inteligentes" em uma única lista organizada. Agora todas as opções de notificações (Lembrete diário, Hidratação, Metas, Streak, Dicas de saúde) estão agrupadas, com Feedback Tátil em seção separada.',
      },
      {
        type: 'interface',
        title: 'Layout de Configurações otimizado para desktop',
        description: 'Reorganizada página de Configurações para usar layout em 2 colunas no desktop (1180px+). Coluna esquerda: Navegação, Aparência, Notificações, Segurança. Coluna direita: Plano e assinatura, Suporte, Conta. Melhor aproveitamento do espaço em telas grandes.',
      },
      {
        type: 'correcao',
        title: 'Fundos de modais adaptáveis ao tema',
        description: 'Corrigidos fundos de modais em Perfil (ImageCropper), Saúde (Métricas, Suplementos, Peso & Meta, Prompt), Treinos (Detalhe de Exercício), Checklist (Detalhes da Tarefa) e Dashboard (Revisão Semanal). Todos agora usam bg-black/xx dark:bg-black/xx para adaptar corretamente ao tema claro/escuro.',
      },
      {
        type: 'interface',
        title: 'Cores adaptáveis na Hidratação Diária',
        description: 'Refinada seção de Hidratação Diária em Saúde para usar cores blue-500/blue-400 adaptáveis ao tema light/dark, garantindo melhor visibilidade e consistência visual.',
      },
      {
        type: 'desempenho',
        title: 'Animações otimizadas e padronizadas',
        description: 'Animações de modais simplificadas para máxima performance. Removidas configurações de perfil de animações das Configurações para padronização. Todas as animações agora seguem um padrão único otimizado para funcionar fluentemente até em dispositivos de entrada.',
      },
      {
        type: 'desempenho',
        title: 'Otimização de build',
        description: 'Configurações otimizadas no Vite (target es2022, sourcemap desativado, esbuild minify, optimizeDeps) e TypeScript (incremental) para builds mais rápidos e eficientes.',
      },
      {
        type: 'interface',
        title: 'Onboarding remodelado com copywriting persuasivo',
        description: 'Slides de welcome com textos focados em benefícios emocionais (Sua evolução começa aqui, Saúde em um só lugar, etc). CTAs atualizados ("Criar conta gratuita", "Entrar"). Mensagens de erro amigáveis e conversacionais. Títulos dos steps de cadastro mais contextualizados.',
      },
    ],
  },
  {
    version: 'v0.54.5',
    date: '17 de maio de 2026',
    summary: 'Interface de série personalizada otimizada para desktop, busca responsiva durante carregamento e bateria de testes automatizados.',
    changes: [
      {
        type: 'treinos',
        title: 'Montar série em duas colunas no desktop',
        description: 'No desktop, o modal de criação de série passou a exibir catálogo de exercícios à esquerda e painel de detalhes (nome, dias, lista montada) à direita, aproveitando toda a largura disponível.',
      },
      {
        type: 'correcao',
        title: 'Busca responsiva durante carregamento',
        description: 'Ao digitar enquanto a biblioteca ainda carrega, o ícone vira spinner e a lista exibe uma mensagem de busca pendente com o termo digitado. Os resultados aparecem automaticamente assim que o carregamento termina.',
      },
      {
        type: 'desempenho',
        title: 'Pré-carregamento da biblioteca de exercícios',
        description: 'A biblioteca de 800 exercícios passa a carregar em segundo plano assim que a tela Treinos abre, reduzindo o tempo de espera ao clicar em Nova série.',
      },
      {
        type: 'interface',
        title: '60 testes automatizados no criador de série',
        description: 'Criada cobertura de testes com Vitest: 40 testes de unidade para o serviço de catálogo e 20 testes de componente cobrindo busca, filtros, seleção, validação e layout desktop.',
      },
    ],
  },
  {
    version: 'v0.54.4',
    date: '17 de maio de 2026',
    summary: 'QA mobile completo, cards da Home validados e Rotina ajustada para telas pequenas.',
    changes: [
      {
        type: 'correcao',
        title: 'Rotina mobile sem vazamento lateral',
        description: 'O seletor de módulos da Rotina agora usa grade 2x2 no mobile, evitando cards cortados em telas de 390px.',
      },
      {
        type: 'interface',
        title: 'Navegação mobile validada',
        description: 'Cards da Home, menu Mais, páginas principais, abas de Saúde, Story/Feed em Compartilhar e salvamento do Diário foram testados com conta autenticada em viewport iPhone 13.',
      },
    ],
  },
  {
    version: 'v0.54.0',
    date: '15 de maio de 2026',
    summary: 'Premium pronto para gateway, históricos centralizados na Agenda e páginas de bem-estar reconstruídas.',
    changes: [
      {
        type: 'premium',
        title: 'Assinatura pronta para conectar o gateway',
        description: 'A camada Premium já possui checkout, portal de cobrança, webhook, leitura protegida no Firestore e sincronização pós-pagamento para validar a assinatura pelo backend.',
      },
      {
        type: 'premium',
        title: 'Bloqueios Premium aplicados',
        description: 'Temas, treinos, refeições, lembretes, suplementos, templates de compartilhamento e remoção da marca respeitam os limites do plano Free e liberam no Pro.',
      },
      {
        type: 'premium',
        title: 'Premium manual via backend',
        description: 'Acesso manual agora deve vir de custom claim ou documento server-owned, sem depender do nome editável do perfil.',
      },
      {
        type: 'interface',
        title: 'Históricos centralizados na Agenda',
        description: 'Diário, Mente, Sono, Saúde, Suplementos, Métricas, pontos, Passos e Treinos direcionam para o histórico correspondente na Agenda.',
      },
      {
        type: 'interface',
        title: 'Páginas de bem-estar refeitas',
        description: 'Mente, Diário, Meditação, Sono e Emergência foram refeitas com fluxos mais diretos e sem funcionalidades instáveis.',
      },
      {
        type: 'interface',
        title: 'Perfil com area Premium',
        description: 'Meu Perfil agora exibe benefícios do Premium para usuários Free e configurações de pagamento para usuários com acesso Pro.',
      },
    ],
  },
  {
    version: 'v0.53.0',
    date: '14 de maio de 2026',
    summary: 'Animações mais suaves, heros padronizados e telas de Treinos, Passos e Agenda no padrão XP.',
    changes: [
      {
        type: 'interface',
        title: 'Heros padronizados',
        description: 'Os painéis principais agora usam o mesmo selo, acento superior, brilho e cards de métricas inspirados em Progresso XP.',
      },
      {
        type: 'desempenho',
        title: 'Movimento mais leve',
        description: 'Transições bruscas foram suavizadas, escalas exageradas reduzidas e dispositivos com baixa taxa de atualização recebem movimento mínimo.',
      },
      {
        type: 'treinos',
        title: 'Treinos com painel XP',
        description: 'A tela de Treinos ganhou resumo de plano, semana, histórico e sessão ativa sem remover biblioteca, série personalizada ou treino em andamento.',
      },
      {
        type: 'interface',
        title: 'Passos e Agenda redesenhados',
        description: 'Passos e Agenda receberam painel de métricas, cards com acento e navegação mais consistente com a experiência de Progresso.',
      },
    ],
  },
  {
    version: 'v0.52.0',
    date: '14 de maio de 2026',
    summary: 'Páginas institucionais refeitas, exercícios locais em português e navegação mais leve.',
    changes: [
      {
        type: 'privacidade',
        title: 'Ajuda e Privacidade reescritas',
        description: 'A página foi refeita do zero com respostas diretas, resumo de privacidade e visual mais limpo.',
      },
      {
        type: 'interface',
        title: 'Notas de atualização simplificadas',
        description: 'As notas agora usam uma linha visual mais minimalista, com filtros discretos e leitura mais rápida.',
      },
      {
        type: 'treinos',
        title: '800 exercícios criados localmente',
        description: 'Foram definidos 500 exercícios de academia e 300 exercícios para casa com nomes, descrições e instruções em português.',
      },
      {
        type: 'treinos',
        title: 'Instruções em passo a passo',
        description: 'O detalhe do exercício passou a exibir etapas numeradas em vez de uma descrição única e genérica.',
      },
      {
        type: 'treinos',
        title: 'Nova série personalizada com filtros',
        description: 'O menu de criação agora usa apenas a biblioteca criada localmente e permite filtrar por grupo muscular e equipamento.',
      },
      {
        type: 'interface',
        title: 'Passos no desktop sem rastreio',
        description: 'A tela de Passos no desktop mostra a contagem e remove ações de início, parada e status de sensor.',
      },
      {
        type: 'desempenho',
        title: 'Troca de páginas mais fluida',
        description: 'A navegação deixou de usar loading com blur. O efeito de blur fica reservado para mudanças de tema.',
      },
      {
        type: 'interface',
        title: 'Sombras do modo claro suavizadas',
        description: 'Cartões, superfícies e sombras grandes ficaram mais discretos no modo claro.',
      },
      {
        type: 'correcao',
        title: 'Textos visíveis revisados',
        description: 'Termos em inglês encontrados na interface foram traduzidos para português com acentuação correta.',
      },
    ],
  },
  {
    version: 'v0.51.8',
    date: '14 de maio de 2026',
    summary: 'Conteúdo de Treinos em português e espaçamento global mais consistente.',
    changes: [
      {
        type: 'treinos',
        title: 'Conteúdo em português brasileiro',
        description: 'Treinos passou a priorizar títulos, descrições, instruções curtas, busca e imagens por exercício em português.',
      },
      {
        type: 'correcao',
        title: 'Busca preservada',
        description: 'A seleção de exercícios manteve compatibilidade com favoritos, imagens e séries personalizadas.',
      },
      {
        type: 'interface',
        title: 'Espaçamento padronizado',
        description: 'As telas principais receberam margens e largura mais consistentes com a tela de Início.',
      },
    ],
  },
  {
    version: 'v0.51.6',
    date: '14 de maio de 2026',
    summary: 'Emergência reconstruída, menu móvel animado e nova configuração de animações.',
    changes: [
      {
        type: 'interface',
        title: 'Emergência reconstruída',
        description: 'A tela recebeu ajuda imediata, plano de segurança, técnicas de aterramento e respiração guiada.',
      },
      {
        type: 'desempenho',
        title: 'Perfis de animação',
        description: 'Configurações passou a concentrar os modos Auto, Visual, Leve e Fluido para adaptar movimento e efeitos.',
      },
      {
        type: 'interface',
        title: 'Menu móvel mais suave',
        description: 'A abertura e o fechamento do menu receberam transições curtas e sincronizadas.',
      },
    ],
  },
  {
    version: 'v0.50.0',
    date: '15 de abril de 2026',
    summary: 'Catálogo local de exercícios para reduzir dependência externa.',
    changes: [
      {
        type: 'treinos',
        title: 'Catálogo local estático',
        description: 'A busca de exercícios passou a funcionar de forma local, com menor latência e melhor disponibilidade.',
      },
      {
        type: 'desempenho',
        title: 'Imagens diretas por exercício',
        description: 'Imagens passaram a carregar por URL do exercício, evitando processamento adicional no app.',
      },
      {
        type: 'correcao',
        title: 'Configuração simplificada',
        description: 'Chaves e dependências antigas de busca remota foram removidas da experiência principal.',
      },
    ],
  },
];

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'todos', label: 'Tudo' },
  { key: 'interface', label: 'Interface' },
  { key: 'treinos', label: 'Treinos' },
  { key: 'privacidade', label: 'Privacidade' },
  { key: 'desempenho', label: 'Desempenho' },
  { key: 'premium', label: 'Premium' },
  { key: 'correcao', label: 'Correções' },
];

const TYPE_META: Record<ChangeType, { label: string; icon: React.ComponentType<{ size?: number; className?: string }>; className: string }> = {
  interface: { label: 'Interface', icon: Layout, className: 'bg-sky-500/10 text-sky-500' },
  treinos: { label: 'Treinos', icon: Dumbbell, className: 'bg-gd/10 text-gd' },
  privacidade: { label: 'Privacidade', icon: ShieldCheck, className: 'bg-emerald-500/10 text-emerald-500' },
  desempenho: { label: 'Desempenho', icon: Zap, className: 'bg-amber-500/10 text-amber-500' },
  premium: { label: 'Premium', icon: CreditCard, className: 'bg-violet-500/10 text-violet-500' },
  correcao: { label: 'Correção', icon: Wrench, className: 'bg-rose-500/10 text-rose-500' },
};

export function Changelog({ onBack }: ChangelogProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('todos');

  const visibleReleases = useMemo(() => (
    RELEASES
      .map((release) => ({
        ...release,
        changes: activeFilter === 'todos'
          ? release.changes
          : release.changes.filter((change) => change.type === activeFilter),
      }))
      .filter((release) => release.changes.length > 0)
  ), [activeFilter]);

  const visibleCount = useMemo(
    () => visibleReleases.reduce((total, release) => total + release.changes.length, 0),
    [visibleReleases],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Notas de atualização"
        title="Mudanças recentes do FlexoraMind."
        description="Um registro enxuto do que mudou na interface, nos treinos e na experiência geral do app."
        icon={RefreshCw}
        actions={
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-[18px] border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition-colors hover:border-gd/25 hover:text-gd dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
          >
            <ArrowLeft size={15} />
            Voltar
          </button>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-black/[0.03] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60">
              <Sparkles size={11} className="text-gd" />
              {RELEASES[0].version}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-black/[0.03] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60">
              <Calendar size={11} className="text-gd" />
              {RELEASES[0].date}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-black/[0.03] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60">
              {visibleCount} item{visibleCount === 1 ? '' : 's'}
            </span>
          </>
        }
      />

      <section className={cn(glassCardClass, 'rounded-[24px] p-4 sm:p-5')}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-gr dark:border-white/10 dark:bg-white/[0.04] dark:text-white/65">
            <Filter size={12} className="text-gd" />
            Filtrar
          </span>
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-black transition-colors',
                  selected
                    ? 'border-gd/30 bg-gd/10 text-gd'
                    : 'border-black/8 bg-white/70 text-gr hover:border-gd/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60',
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="space-y-4">
        {visibleReleases.map((release) => (
          <section key={release.version} className={cn(glassCardClass, 'rounded-[24px] p-5 sm:p-6')}>
            <div className="flex flex-col gap-2 border-b border-black/6 pb-4 dark:border-white/8 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:bg-white/[0.06] dark:text-white/65">
                    {release.version}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-gr/70 dark:text-white/45">
                    {release.date}
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-dk dark:text-white">
                  {release.summary}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {release.changes.map((change) => {
                const meta = TYPE_META[change.type];
                const Icon = meta.icon;
                return (
                  <article key={`${release.version}-${change.title}`} className="rounded-[20px] border border-black/6 bg-white/55 p-4 dark:border-white/8 dark:bg-white/[0.03]">
                    <div className="mb-3 flex items-center gap-2">
                      <span className={cn('inline-flex h-8 w-8 items-center justify-center rounded-2xl', meta.className)}>
                        <Icon size={15} />
                      </span>
                      <span className={cn('rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em]', meta.className)}>
                        {meta.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-dk dark:text-white">{change.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-gr dark:text-white/58">{change.description}</p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </motion.div>
  );
}
