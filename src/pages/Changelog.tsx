import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { fixMojibake } from '../lib/text';
import { ArrowLeft, Rocket, Sparkles, Zap, Shield, Bug, Heart, Calendar, BicepsFlexed, Code, Layout, Database, Smartphone, Activity, Coffee, Brain, Lock, RefreshCw, Award, User, ShieldCheck, Info } from 'lucide-react';
import { PageHero, PageMetaPill, PagePanel } from '../components/PageScaffold';

interface ChangelogProps {
  onBack: () => void;
}

// Full 127 Commits History
const ALL_COMMITS = [
  { v: "v0.45.0", t: "Navegacao: Indicador Pill na Nav Inferior", d: "A barra de navegacao mobile ganhou um indicador visual de destaque: ao selecionar uma aba, um pill arredondado surge suavemente atras do icone ativo. Icones tambem ganham leve escala e elevacao ao serem ativados, com labels levemente maiores para melhor legibilidade. (Sidebar.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.45.0", t: "Navegacao: Sidebar Desktop Redesenhada", d: "O estado ativo na sidebar desktop passou de pill solido branco para fill sutil com tint da cor primaria do grupo, melhorando a leitura visual sem perder a hierarquia de navegacao. (Sidebar.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.45.0", t: "Fix: Mapa de Passos Inicializando Corretamente", d: "O Google Maps nao inicializava porque a chave de API estava ausente no bundle web. A chave foi movida para variavel de ambiente VITE_GOOGLE_MAPS_API_KEY, resolvendo o erro API_KEY_INVALID_OR_MISSING e restaurando o rastreio de rota no mapa nativo Android. (.env, vite-env.d.ts)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.45.0", t: "Seguranca: Config do Firebase em Variaveis de Ambiente", d: "As 8 chaves de configuracao do Firebase foram removidas do arquivo JSON commitado e movidas para variaveis de ambiente VITE_FIREBASE_*. O firebase-applet-config.json foi adicionado ao .gitignore e um .env.example foi criado para novos colaboradores. (firebase-config.ts, firebase.ts, .gitignore, .env.example)", type: "sec", icon: Lock, color: "text-purple-500", bg: "bg-purple-50" },
  { v: "v0.44.0", t: "Temas: Paleta Completa com 14 Opcoes Redesenhadas", d: "Todos os 14 temas tiveram suas cores primarias, secundarias e de superficie revisadas para maior coesao visual e contraste. O tema padrao agora usa fundo solido (sem blur) por default, e uma nova variavel CSS --color-phys foi adicionada para o grupo Fisico. (constants.tsx, index.css)", type: "ui", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.44.0", t: "Performance: Imagens Convertidas para WebP", d: "As 25 imagens PNG de exercicios foram convertidas para WebP com script sharp, reduzindo o total de 120MB para 7.77MB (-93.5%). Preload das imagens de fundo dos temas adicionado via ThemeController para eliminar flash de tela branca na troca de temas. (ThemeController.tsx, index.css)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.44.0", t: "Feature: Exercicios Favoritos Sincronizados", d: "A lista de exercicios favoritos, antes mantida apenas no localStorage, agora e sincronizada com o Firebase Firestore. Favoritos persistem entre dispositivos e sao carregados junto com os demais dados do usuario. (AppContext.tsx)", type: "feat", icon: Database, color: "text-gd", bg: "bg-gp" },
  { v: "v0.44.0", t: "Feature: Rastreio de Passos em Segundo Plano", d: "O hook useDeviceSteps passou a ouvir o evento visibilitychange para retomar o rastreio quando o usuario volta para o app apos colocar a tela em espera, evitando a perda de contagem por inatividade de aba. (useDeviceSteps.ts)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.44.0", t: "Config: Vibracao com Tres Niveis de Intensidade", d: "O toggle binario de vibracao foi substituido por um seletor segmentado com tres opcoes: Desativado, Suave e Forte. O campo vibration no estado do app passou de boolean para 'off'|'light'|'strong', com suporte completo no Config.tsx. (Config.tsx, AppContext.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.43.0", t: "Compartilhar: Integracao com Temas do App", d: "A pagina de compartilhamento agora utiliza os 14 temas reais do app (THEMES) em vez de estilos fixos. O card inicia com o tema ativo do usuario, com toggle Escuro/Claro para alternar paletas, suporte a imagem de fundo do tema no canvas e gradiente primary-secondary no anel de progresso. (Compartilhar.tsx, constants.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.43.0", t: "Compartilhar: Redesign Completo da Pagina", d: "Reescrita total da pagina de compartilhamento com novo seletor de formato (Story 9:16 / Feed 1:1), 4 mensagens rapidas, limite de 120 caracteres, canvas refinado com grid sutil, stats cards com bordas outlined e calculo real de streak consecutivo. (Compartilhar.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.43.0", t: "Customizacao: Redesign com Hero e Filtros", d: "Pagina de customizacao completamente redesenhada com hero section mostrando tema ativo, sistema de filtros por categoria (Todos/Clean/Imersivo/Bold), cards de tema com faixa de background real, e secao Atmosfera expandida com slider de opacidade (5-80%) e seletor de glass blur (Nenhum/Suave/Forte). (Customizacao.tsx)", type: "ui", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.43.0", t: "Atmosfera: Controle de Fundo e Vidro", d: "Novos campos bgOpacity e glassBlur no estado de customizacao, com suporte completo no ThemeController (CSS var --bg-opacity e atributo data-glass-blur) e estilos correspondentes no CSS global. Permite controle fino da opacidade do fundo e intensidade do glassmorphism. (AppContext.tsx, ThemeController.tsx, index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.43.0", t: "Fix: Toggle de Animacoes Restaurava Paginas", d: "Corrigido bug onde reativar animacoes globais nao restaurava as animacoes de transicao de pagina. A key do motion.div agora inclui sufixo do estado de animacao para forcar remontagem do componente. (App.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.43.0", t: "Config: Modos Claro e Escuro Renomeados", d: "Os modos de aparencia 'Solar' e 'Lunar' foram renomeados para 'Claro' e 'Escuro' para maior clareza e acessibilidade. (Config.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.42.0", t: "Topbar: Remocao de Descricoes de Aba", d: "As descricoes exibidas abaixo dos titulos de cada aba na topbar foram removidas. A excecao e a aba Inicio, que continua exibindo a data atual do dia abaixo do titulo. (Topbar.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.42.0", t: "Fix: Redimensionador de Foto com Zoom Correto", d: "Corrigido bug no ImageCropper em que aumentar o zoom deslocava a imagem para a esquerda. O problema era que natRef e baseRef eram refs simples que nao disparavam re-render ao serem preenchidos no onload; adicionado setImgReady(true) para forcara atualizacao antes do primeiro ajuste de zoom. (Perfil.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.42.0", t: "Config: Vibracao Exclusiva para Android Nativo", d: "A opcao de vibração nas configuracoes agora aparece apenas em instalacoes Android nativas via Capacitor (isNativeAndroid). Em browsers e PWA, o toggle permanece oculto. (Config.tsx)", type: "ui", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.41.0", t: "Atualizacao Beta via Pagina Web", d: "A secao de atualizacao do app mobile passou a abrir uma pagina oficial de release com versao e notas da build, mantendo o fluxo simples para beta-testers. (BetaUpdateContext.tsx, Config.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.41.0", t: "Distribuicao de APK no Google Drive", d: "O canal de instalacao beta foi ajustado para usar Google Drive como origem do APK, sem dependencia de upload de executaveis no Firebase Hosting. (.env, Config.tsx, Dashboard.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.39.0", t: "Sobre Mobile: Pagina O que e o ZenFit? Refeita", d: "A pagina Sobre foi redesenhada com foco total em dispositivos moveis, trocando a antiga grade tecnica por uma jornada guiada, mais clara e muito mais facil de tocar e entender no celular. (Sobre.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.39.0", t: "Sobre Mobile: Jornada Guiada e Blocos Touch-First", d: "A nova experiencia organiza o app em passos de uso, focos do dia, acessos rapidos e CTAs grandes para reduzir atrito e explicar o ecossistema ZenFit de forma mais natural. (Sobre.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.39.0", t: "Changelog Atualizado com a Nova Tela Sobre", d: "As notas de atualizacao passaram a registrar a nova versao mobile da pagina O que e o ZenFit?, mantendo o historico recente alinhado com a release atual. (Changelog.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.38.0", t: "Passos: Mapa Nativo Isolado e Estavel", d: "A tela de Passos foi reconstruida para manter o Google Maps nativo isolado do restante da interface, com renderizacao fixa dentro do container e sem interferencia no fluxo de rastreio no Android. (Passos.tsx, App.tsx, index.css)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.38.0", t: "Passos: Layout Mobile Edge-to-Edge", d: "O mapa agora ocupa toda a largura util logo abaixo da topbar, enquanto os cards receberam novo espacamento lateral e centralizacao mais consistente nas telas pequenas. (Passos.tsx, App.tsx, index.css)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.38.0", t: "Passos: Fundos dos Temas Restaurados", d: "A pagina voltou a exibir corretamente as imagens de fundo dos temas por meio de um clone local do background, preservando o visual tematico sem encostar no mapa nativo. (index.css, Passos.tsx)", type: "ui", icon: Sparkles, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.38.0", t: "Notas da Release Sincronizadas", d: "O changelog e o card de notas de atualizacao da Dashboard foram atualizados para refletir a release atual do Passos e manter o historico recente alinhado. (Changelog.tsx, Dashboard.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.37.0", t: "Dashboard: Card de Changelog em Atalhos", d: "Adicionado atalho dedicado para abrir o Changelog diretamente da seção de Atalhos Diretos na Dashboard, acelerando o acesso ao histórico completo de atualizações. (Dashboard.tsx)", type: "feat", icon: RefreshCw, color: "text-gd", bg: "bg-gp" },
  { v: "v0.37.0", t: "Loja de Temas: Novo Tema Vidro (Claro e Escuro)", d: "Incluído o tema Vidro na loja de temas com variações para modo claro e modo escuro, mantendo a identidade visual translúcida como opção personalizada para quem quiser esse estilo. (Customizacao.tsx, constants.tsx, index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.37.0", t: "Visual Padrão Sem Glass Completo", d: "A interface padrão foi ajustada para um estilo mais limpo e sólido, removendo o glassmorphism global do tema default para melhorar legibilidade e previsibilidade visual. (index.css, ThemeController.tsx)", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.37.0", t: "Changelog Atualizado com Release de Temas", d: "Notas de atualização renovadas com os itens da nova release, incluindo tema Vidro, padrão visual sem glass e acesso rápido via dashboard. (Changelog.tsx, Dashboard.tsx)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.36.0", t: "Release Mobile: Rastreio de Passos Dedicado", d: "Nova página exclusiva de passos para dispositivos móveis, com experiência focada em uso real no celular e bloqueio explícito no desktop para evitar comportamento inconsistente. (Passos.tsx, StepTracker.tsx, App.tsx, Sidebar.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.36.0", t: "Pedômetro Anti-Falso Positivo", d: "Refino completo do algoritmo de detecção de passos com filtros dinâmicos de ruído, validação de ritmo e calibração de sequência para impedir contagem por movimentos isolados ou tremores aleatórios. (StepTracker.tsx)", type: "perf", icon: Activity, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.36.0", t: "Fluidez Mobile e Otimização de Render", d: "Ajustes de carregamento no mobile e otimizações de desempenho com memoização de cálculos pesados nas páginas de Dashboard, Saúde e Treinos, reduzindo trabalho por render e melhorando a suavidade geral. (App.tsx, Dashboard.tsx, Saude.tsx, Treinos.tsx)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.36.0", t: "Remoção Completa de PWA", d: "Removidos arquivos e configurações de PWA para alinhar a aplicação ao fluxo mobile nativo via Android, incluindo limpeza de manifest e hooks relacionados. (vite.config.ts, package.json, public/manifest.json, src/hooks/usePWAInstall.ts)", type: "ref", icon: RefreshCw, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.35.0", t: "Refeições Customizadas & macros em Tempo Real", d: "Agora você pode criar suas próprias refeições com contagem detalhada de Proteínas, Carboidratos e Gorduras. O sistema calcula automaticamente o total diário para te ajudar a bater suas metas nutricionais.", type: "feat", icon: Coffee, color: "text-gd", bg: "bg-gp" },
  { v: "v0.35.0", t: "Gestão Sugestões & Disclaimer de Nutrição", d: "Implementamos a possibilidade de ocultar as refeições sugeridas pelo app, permitindo um plano alimentar 100% autoral. Adicionado também um aviso visual de 'Aviso' elegante para maior clareza.", type: "ui", icon: Info, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.35.0", t: "Tipos de Refeição Personalizados & UI UX Refresh", d: "Liberdade total para criar novos tipos de refeição (ex: Pós-Treino, Ceia) além dos padrões. O formulário de inclusão foi redesenhado com melhor usabilidade e ícone de fechar 'X' intuitivo.", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.34.4", t: "Persistência Nativa de Temas & Level Card Refresh", d: "Correção de Falha Silenciosa de Estado (`AppContext`): Usuários com contas antigas falhavam em carregar o ThemeId sob re-login porque a sincronização substituía todo o bloco em vez de dar Merge nos Defaults de Customização (resolvido injetando merge profundo no onSnapshot). O card 'Nível' na Dashboard sofreu Redesign para consertar o desaparecimento sumário de ícones SVG com classes gradient (adicionado base shield/box), resultando em um visual muito mais robusto. E o atalho 'Métricas Corporais' agora se chama orgulhosamente apenas 'Saúde' na navegação lateral/celular.", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.34.3", t: "Polimento Premium & Responsive Deck", d: "Ajuste cirúrgico do Grid Layout no tutorial interativo 'Sobre', onde os painéis de Gamificação e Saúde perfeitamente se alinham em displays grandes. No Carrossel Inicial da Dashboard, implementado engine invisível de padding/margins nativos (`py-6 -my-6`) que resolve o estrangulamento da animação Hover shadow-2xl. O aviso de instalação no mobile agora some inteligentemente nos modos Desktop (≥768px) e cede lugar para a frase Diária. Por fim, chancelada a emblemática e sublime tag 'BETA' ao lado de todos os logotipos na barra de status celular e sidebar.", type: "ui", icon: Layout, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.34.1", t: "Fix: Posição Absoluta do Calendário (Z-Index Engine)", d: "Correção crítica de 'Stacking Context' no DatePicker. No modo 'Meu Perfil', o modal de Data de Nascimento afundava por trás de elementos de fundo e acompanhava a rolagem por estar confinado no elemento pai animado (motion.div). Agora foi isolado utilizando Renderização via React Portal (createPortal), garantindo o travamento visual autêntico do calendário sobre toda a interface limpa. (DatePicker.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.34.0", t: "Jornadas & Sistema de Conquistas (Badges)", d: "Implementação nativa do novo motor de simulação por missões. Ao concluir treinamentos vitais e tarefas centrais do App, usuários são recompensados com exclusivas Badges SVGs através de uma notificação Toast cintilante flutuante. As antigas trilhas foram reconstruidas totalmente do Zero criando as imersivas 'Jornada de Bem-Estar' e 'Jornada de Força'. (BadgeToast.tsx, Gamification)", type: "feat", icon: Award, color: "text-gd", bg: "bg-gp" },
  { v: "v0.34.0", t: "UX Premium no Tracker de Treinos (Mobile)", d: "Reengenharia arquitetônica responsiva em telas pequenas: Topbar no Tracker alcançando largura Edge-to-Edge real. Layout Timer flex-centrado em displays compactos (<376px). Eliminação da quebra grotesca da UI dos cards de Exercícios com um Grid otimizado de 5-cols [26px_1fr_1fr_1.5fr_38px] ancorando de vez o Check de série à direita da área touch. (Treinos.tsx)", type: "ui", icon: Smartphone, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.34.0", t: "Navegação Anti-Abandono & Polimentos Diários", d: "Integração do evento global [app-back-request] forçando o Botão Voltar Navbar a comunicar as telas ativas antes de pular rota. Em treinos correntes, clicar em 'voltar' é fisicamente vetado com 'e.preventDefault()' chamando o Modal de Confirmação com segurança. Remoção de Scroll horizontal desfavorável do bloco de Histórico/XP Mobile. (Topbar.tsx, Treinos.tsx, App.tsx)", type: "sec", icon: Shield, color: "text-purple-500", bg: "bg-purple-50" },
  { v: "v0.33.2", t: "Harmonização de Inputs (Onboarding)", d: "Correção visual no gatilho do DatePicker dentro da tela de Onboarding. O botão de abrir o seletor agora condiz totalmente com os outros campos, possuindo efeito glassmorphism (bg-white/5), bordas suaves (border-white/10) e formato em pílula (rounded-full). (Onboarding.tsx)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.33.1", t: "Otimização de Velocidade (Zero Delay)", d: "Remoção dos delays artificiais de carregamento após login e registro. O tempo de transição da tela de carregamento para a Dashboard caiu de 1.5s/3.0s para apenas 50ms/100ms, proporcionando uma entrada instantânea na aplicação imediatamente após os dados estarem disponíveis na nuvem. (App.tsx)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.33.0", t: "DatePicker Drum-Roll Premium", d: "Reescrita completa do seletor de data de nascimento: substituído o calendário de grade por colunas de scroll estilo iOS (drum-roll) com efeito glassmorphism idêntico ao Onboarding. Inclui fades seamless, barra de seleção destacada, cantos arredondados por coluna, preview da data e botões alinhados à paleta ZenFit (#2EC4B6 → #3A86FF). (DatePicker.tsx)", type: "ui", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.33.0", t: "Glassmorphism Global - Tema Padrao", d: "Estetica glassmorphism do Onboarding propagada para todas as paginas da aplicacao via intensificacao do token `.glass` no tema default: blur(28px) no light, blur(40px) no dark, fundos mais translucidos, bordas mais sutis e sombras mais profundas. Nenhum dos 13 temas personalizados foi alterado. (index.css)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.33.0", t: "Fix: Foto de Perfil Google no Onboarding", d: "Foto de perfil de contas Google não era exibida no Onboarding e na página de Perfil devido a bloqueio CORS/Referrer Policy dos servidores lh3.googleusercontent.com. Corrigido adicionando referrerPolicy='no-referrer' nas tags img relevantes. (Onboarding.tsx, Perfil.tsx)", type: "fix", icon: ShieldCheck, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.32.0", t: "Reforço de Segurança & Privacidade", d: "Implementação de verificação de e-mail obrigatória, isolamento de dados sensíveis em subcoleção privada no Firestore e migração do acesso de desenvolvedor para o banco de dados. (AppContext.tsx, firestore.rules)", type: "feat", icon: ShieldCheck, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.31.0", t: "Migração de Repositório & Docs", d: "Atualização de todos os links de documentação e clones para o novo repositório oficial no GitHub: zenfit-app. (README.md)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.31.0", t: "Otimização de Espaçamento Mobile", d: "Redução de margens entre o logotipo e o carrossel na Dashboard para melhorar a densidade de informação em telas pequenas. (App.tsx)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.30.0", t: "Redesign do Perfil & Centralização de Badges", d: "Remodelação da aba Perfil com Novo Card de Identidade Visual, migração do seletor de Badges para o Perfil e inclusão de feedbacks para edição de foto. (Perfil.tsx, Customizacao.tsx)", type: "feat", icon: User, color: "text-gd", bg: "bg-gp" },
  { v: "v0.30.0", t: "Ajustes Responsivos & Bugs de Layout", d: "Correção de alinhamento do ícone de badge em nomes com quebra de linha, aumento de escala de ícones na Topbar e remoção do card de evolução redundante. (Perfil.tsx, Topbar.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.29.0", t: "Redesign da Rotina & Dash Diário", d: "Refatoração completa da página de Checklist com a nova seção 'Dashboard Diário' em largura total, navegação por categorias em scroll horizontal no mobile e bordas em glassmorphism refinadas. (Checklist.tsx, index.css)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.28.0", t: "Evolução da Agenda e Histórico de Diário", d: "Correção definitiva do bug de sobreposição de meses no Diário através de chaves temporais únicas. Implementação de exclusão de registros com modal de confirmação in-app e navegação inteligente no calendário ao clicar em entradas do histórico. (Calendario.tsx, MentalPage.tsx, AppContext.tsx)", type: "feat", icon: Calendar, color: "text-gd", bg: "bg-gp" },
  { v: "v0.27.0", t: "ZenFit Rebranding & Tutorial Interativo", d: "Redesign completo da página 'Sobre' para um tutorial interativo passo a passo. Implementação de redirecionamento automático pós-cadastro para o tutorial e padronização da nomenclatura: 'Mente' e 'Saúde'. (Sobre.tsx, App.tsx, Sidebar.tsx)", type: "feat", icon: Rocket, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.27.0", t: "Premium Blue Migration (#3A86FF)", d: "Migração total da paleta de cores dos módulos Mental e Sono para o azul premium #3A86FF, eliminando tons residuais de índigo e violeta para uma experiência visual unificada. (MentalPage.tsx, SleepTracker.tsx, index.css)", type: "ui", icon: Sparkles, color: "text-[#3A86FF]", bg: "bg-[#3A86FF]/10" },
  { v: "v0.26.0", t: "Redesign Premium Glass & Identidade Visual", d: "Interface convertida para o padrão dark premium (vidro fosco estendido), adoção unificada da paleta gradiente #2EC4B6 a #3A86FF na Dashboard e Páginas Mentais, e renomeação definitiva e orgânica do módulo 'Checklist Diário' para 'Rotina' em toda a aplicação. (Dashboard.tsx, MentalPage.tsx, Sidebar.tsx)", type: "ui", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.26.0", t: "Topbar Dinâmica & Responsividade", d: "Barra superior reestruturada: Campo de busca expansivo ancorado no centro para Desktop, e botão condensado milimetricamente ao avatar no Mobile (<400px). Ocultação inteligente de miniatura de perfil em tablets/PCs para focar a visão na Sidebar sem duplicidade de informações. (Topbar.tsx, SearchBar.tsx)", type: "ui", icon: Smartphone, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.25.0", t: "Jejum Intermitente - Fasting Tracker", d: "Nova secao premium de Jejum Intermitente em Refeicoes com tracker circular SVG animado em tempo real, 3 protocolos (16:8, 18:6, Oscilante), contador hh:mm ao vivo e indicadores de janela alimentar. (Refeicoes.tsx)", type: "feat", icon: Zap, color: "text-gd", bg: "bg-gp" },
  { v: "v0.25.0", t: "Modal Level-Up com Confetes", d: "Componente global LevelUpModal que detecta automaticamente quando o XP cruza um threshold de nível e dispara 3 bursts de confetes coloridos via canvas-confetti, exibindo a nova patente com animação spring. (App.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.25.0", t: "Gráficos de Histórico Semanal", d: "Dois AreaCharts interativos (recharts) na página de Progresso mostrando Humor e Sono dos últimos 7 dias com gradientes temáticos, tooltips customizados e fallback informativo quando não há dados. (XPPage.tsx)", type: "feat", icon: Activity, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.25.0", t: "Fix: Timer Delta Time - Precisao em Aba Inativa", d: "O setInterval nativo era throttlado pelo browser em abas inativas (1 tick/min). Refatorado para usar Date.now() como referencia de tempo real via lastTickRef. O timer agora mantem precisao mesmo com tela bloqueada ou app em segundo plano. (TimerContext.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.25.0", t: "Fix: Zombie Audio - Cleanup no Desmonte", d: "Sons de natureza (Howler.js) continuavam tocando indefinidamente ao navegar para outras abas. Adicionado useEffect de cleanup que chama soundInstance.stop() ao desmontar MentalPage. (MentalPage.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.25.0", t: "Hook useMediaQuery + Sidebar Sticky Fix", d: "Substituído window.innerWidth estático pelo hook reativo useMediaQuery(window.matchMedia), garantindo re-render automático ao girar tablet ou redimensionar browser. Sidebar direita do Dashboard corrigida com max-h + overflow-y-auto para notebooks 13/'14'. (Dashboard.tsx, hooks/useMediaQuery.ts)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.24.0", t: "Ajuste de Fluxo no Onboarding Mobile", d: "Reposicionamento estratégico do conteúdo de boas-vindas (títulos, descrições e botões) para a parte inferior da tela em dispositivos móveis, melhorando a ergonomia e o foco visual. (Onboarding.tsx)", type: "ui", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
  { v: "v0.23.0", t: "Arquitetura de Audio e Refino de UX", d: "Novo sistema de gerenciamento de audio com interrupcao de sobreposicao (anti-ghosting), modo silencioso ativado por padrao e novos seletores de SFX nas configuracoes. Ajuste de espacamento horizontal na Topbar mobile para melhor respiro visual. (useSound.ts, Config.tsx, AppContext.tsx, Topbar.tsx)", type: "perf", icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  { v: "v0.22.0", t: "Expansão de Temas Premium e Novos Badges", d: "Implementação de 7 novos temas imersivos (Dreamcore, Gótico, Cartoon, Retro, Cyber-Samurai, Solarpunk, Deep-Sea) com engine visual customizada em propriedades nativas CSS. Inclusão de 5 novos badges vetoriais (SVG) e correção definitiva da leitura de opacidade em HEX no Tailwind para garantir a visibilidade dos ícones da aba Badges. (constants.tsx, ThemeController.tsx, Customizacao.tsx, index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.21.0", t: "Sincronização de Layout e Gerenciamento de Temas", d: "Inclusão do tema Padrão como primeira escolha na customização, ajuste de padding responsivo (p-6/sm:p-8) e padronização de largura total em todas as interfaces. Implementação de agrupamento por data no histórico de atualizações para melhor navegação. (Customizacao.tsx, Changelog.tsx, constants.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.20.0", t: "Otimização Responsiva Universal", d: "Refinamento completo da interface: espaçamento quase nulo no mobile com Topbar compacta, grid 3+2 simétrico para tablets e layout vertical empilhado para iPad Pro para evitar cortes em botões. Layout desktop de duas colunas agora ativado apenas em 1280px+ (XL). (Dashboard.tsx, App.tsx, Topbar.tsx, HomeCarousel.tsx)", type: "ui", icon: Zap, color: "text-gd", bg: "bg-gp" },
  { v: "v0.19.0", t: "Navegação Inteligente e Refinamento de Acessibilidade", d: "Implementação de botão de voltar context-aware, expansão da Sidebar desktop com Ferramentas e proteção da Barra de Pesquisa contra distorções de temas. Refinamento visual dos backgrounds constantes em cards de customização e correção de contraste no carrossel. (App.tsx, Topbar.tsx, Sidebar.tsx, Customizacao.tsx, SearchBar.tsx, index.css)", type: "feat", icon: Zap, color: "text-gd", bg: "bg-gp" },
  { v: "v0.18.0", t: "Motor de Temas Imersivo e Sincronização Estética", d: "Introdução de temas exclusivos (Zen, Aero, Y2K, Minimalista, Floresta) com backgrounds dinâmicos, overlays de transição personalizados e botões que se adaptam à alma de cada tema. A funcionalidade de temas pode apresentar instabilidade, pois ainda não foi concluída. (App.tsx, ThemeController.tsx, index.css, constants.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.17.5", t: "Refinamento de Perfil e Sistema de Badges", d: "Integração de badges fitness/mentais na Topbar e menu de perfil. Centralização do nome de usuário na barra superior para desktop e remoção do widget duplicado na Sidebar. (Topbar.tsx, Sidebar.tsx, Customizacao.tsx, constants.tsx)", type: "ui", icon: Award, color: "text-gd", bg: "bg-gp" },
  { v: "v0.17.0", t: "Redesign do Onboarding e Otimizacao UX", d: "Novo layout responsivo para Onboarding com split-screen no desktop, formularios centralizados em todas as resolucoes e branding (Icone + BETA) realinhado. Unificacao do termo 'XP de Paz' e melhorias na navegacao de metricas da Dashboard. (Onboarding.tsx, Dashboard.tsx, Saude.tsx, XPPage.tsx, Sobre.tsx, NotificacoesAjuda.tsx)", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.16.0", t: "Redesign Completo da Interface Desktop", d: "Sidebar expandido para 260px com widget de perfil, layout da Dashboard dividido em dois painéis (conteúdo + widgets sticky), e grids desktop otimizados em todas as páginas da aplicação. Mobile e tablet sem alterações. (Sidebar.tsx, Topbar.tsx, App.tsx, Dashboard.tsx, Checklist.tsx, XPPage.tsx, Perfil.tsx, Config.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.15.0", t: "Identidade Visual Mobile e Sincronização Total", d: "Novo ícone Android/iOS em gradiente azul-laranja e remoção total do termo 'Deck de Sabedoria'.", type: "ui", icon: Layout, color: "text-gd", bg: "bg-gp" },
  { v: "v0.14.0", t: "Revolução dos Pensamentos Positivos", d: "Substituição do Deck de Sabedoria por uma biblioteca de 200+ pensamentos positivos e dicas de bem-estar. (MentalPage.tsx, positiveThoughts.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.13.5", t: "Notas de Atualização na Dashboard", d: "Inclusão do card de histórico de mudanças diretamente na tela inicial para melhor acompanhamento das evoluções. (Dashboard.tsx)", type: "ui", icon: RefreshCw, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.13.0", t: "Padronização de Documentação", d: "Refatoração completa do README.md para um formato profissional, detalhando stack, funcionalidades e fluxo de execução. (README.md)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.12.0", t: "Otimização do Modo Mental e Contrastes", d: "Ajuste de padding p-5/sm:p-6 em todos os cards, melhoria de contraste em inputs e botões no modo escuro, e seletor de humor responsivo. (MentalPage.tsx)", type: "ui", icon: Brain, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.11.5", t: "Navbar Mobile: Visibilidade e Glassmorphism", d: "Refatoração da barra de navegação inferior com ícones maiores, labels fixos e efeito de vidro aprimorado. (Sidebar.tsx)", type: "ui", icon: Layout, color: "text-pink-500", bg: "bg-pink-50" },
  { v: "v0.11.0", t: "Ecossistema Mobile e Gamificação ZenFit", d: "Implementação de lógica de instalação no mobile, recompensa de 100 XP por instalação e prioridade de cards no carrossel. (Checklist.tsx, HomeCarousel.tsx)", type: "feat", icon: Smartphone, color: "text-gd", bg: "bg-gp" },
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
  { v: "v0.8.2", t: "Icone Melhorado e Favicon Modernizado", d: "Adicao de logomarca gradiente em abas do navegador melhorando percepcao visual da marca. (favicon.svg)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.1", t: "Tradução Automática Integrada", d: "Criação de mapa relacionando definições do banco inglês à palavra correta na interface local. (constants.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.8.0", t: "Evolução do Design System Integrado", d: "Nova paleta importada e descarte total de frameworks não nativos para aplicativos pesados. (index.css, Treinos.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.7.9", t: "Introducao dos Icones Padrao Lucide", d: "O sistema agora unifica a experiencia web baseando todos os pequenos simbolos pela nova biblioteca React. (Treinos.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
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
  { v: "v0.5.2", t: "Aplicação Adaptada Progressivamente", d: "Reflete no app os primeiros ajustes de experiência para navegação em aparelhos móveis. (package.json)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.1", t: "Passômetros Conectados Externos", d: "Traz suporte nativo Capacitor para capturar métricas de movimento baseadas no celular do usuário. (StepCounter.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.5.0", t: "Ajuste na Tonalidade Padrão", d: "Remoção de temas redundantes de forma transparente definindo cores finais robustas. (index.css)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.4.9", t: "Módulo Unificado Flutuante de Busca", d: "Buscas e Filtros remodelados onde navegação desliza e centraliza as escolhas organicamente. (SearchBar.tsx, Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.8", t: "Intervenção Localizada do Firebase", d: "Prevenindo bugs persistentes revertendo a indexação local do Banco de Dados caso estivesse fora da internet de início. (firebase.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.7", t: "Responsividade Fixada para Barra Superior", d: "Melhora o layout da camada interativa ajustando as distancias nas telas maiores. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.6", t: "Estética Vidro Para Configurações Ativas", d: "Tratamento estelar escurecendo e borrando telas de navegação quando um menu de busca sobrepõe. (Topbar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.5", t: "Modificação Estrutural Das Interfaces", d: "Filtros e suportes incluídos nas sessões garantindo pesquisa facilitada na experiência geral de ajustes. (App.tsx, Perfil.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.4.4", t: "Tratativa Dinamica contra Bloqueios", d: "Componentes focados exibem log de alertas para problemas no Firebase Auth preservando o fluxo sem travar visualmente. (firebase.ts, AppContext.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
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
  { v: "v0.2.7", t: "Remoção de Convidado Fictício", d: "Desativação e remoção da lógica restrita de convidado fictício fictício, bloqueando passagens anônimas em benefício de testes precisos em nuvem baseados em logins reais. (firebase.ts)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.2.6", t: "Sub Divisões Simplificadas no Diário", d: "Inclusão ágil no menu secundário permitindo pulo veloz até dicas de ebook e checklist diretamente no jornal pessoal diário. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.5", t: "Remoção de Caminhos Descontinuados", d: "Exclusão de roteamento e remoção de código retrô indicativo aos sistemas antigos no painel de navegação de saúde e atividades. (Treinos.tsx, Saude.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.4", t: "Navegação Modular com Dicas Ativas", d: "Navegação modular inserida garantindo redefinição em menus modais. Dicas ativas no lugar de abas brutas, oferecendo fluidez e facilidade visuais diretas. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.3", t: "Modal de Compartilhamento e Exclusão Segura", d: "Criação do novo modal de compartilhamento base fotográfico (canvas). Expansões estéticas nativamente suportadas, e desativação total via interface integrada no perfil e banco Firebase local. (ShareModal.tsx, Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.2", t: "Carregamento Otimizado com Redirecionamento", d: "Mecanismo autônomo e de carregamento leve no Onboarding. Entrada responsiva, redirecionada automaticamente por lógica exclusiva à tela home sem atrasos artificiais. (App.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.2.1", t: "Correção Crítica no Firebase", d: "Proteção contra bug invisível limpando undefines nocivos em Nuvem oficial, prevendo conflito e destruição de campos durante salvamento real no Firestore. (AppContext.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.2.0", t: "Lógica Temporária Guest", d: "Liberação do fluxo de onboarding para Visitantes/Guests (Componente Adotado). Salva internamente apenas o básico da lógica de nuvem sem cruzar acessos validados Auth oficial. (Onboarding.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.9", t: "Padrão Oficial de Segurança Auth Cloud", d: "Implementação da camada real, oficial de integração de segurança máxima no Google Cloud Auth, enraizada na arquitetura de Perfil interligada a Nuvem nativa do Firestore. (Perfil.tsx, Onboarding.tsx, firebase.ts)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.8", t: "Ajuste Síncrono no Ebook PDF", d: "Sincronização ajustada para a versão original referenciando o estático central do arquivo em formato do livro Ebook na raiz do projeto livre. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.7", t: "Refatoração e Modernização Tipográfica", d: "Refatoração global apagando fontes tradicionais, aplicando tipos naturais modernos puros (Inter Oficial do Projeto). Todas as atualizações foram guiadas sobre as lógicas globais em CSS, promovendo renomeações otimizadas para todas as classes da interface. (index.css)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.6", t: "Sincronização Direta da Base Adicional PDF", d: "Extração síncrona formal interligando base do documento adicional Ebook em arquivo final estático, melhorando referências orgânicas e baseada no local integrado ao visualizador nativo. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.5", t: "Introdução Visual do Item Guia Promocional", d: "Visualização específica gerada nativamente servindo de introdução visual e promoção via Ebook na estrutura. Inserção final da tela principal nos Menus do painel. (Dashboard.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.4", t: "Limpeza de Base Documental Ebook", d: "Documentos atualizados num layout livre de lixos. Redirecionamentos restritivos alocados para o módulo de carregamento isolados para refletir a nova base de documentos sem rastros residuais soltos. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.3", t: "Ajuste e Adaptação do Ebook Viewer Móvel", d: "Ajuste da visualização adicionando funções de promoção visual modernizada em Menus. Tela responsiva ajustável nas leituras mobiles limpas interligadas aos suaves componentes de estética pura original. (PdfReader.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.2", t: "Componente React Visualização Leitor PDF Nativizado", d: "Adaptações progressivas ricas para o Componente de Leitura React Pura (React-PDF) com rotina de scroll dinâmica, menus progressivos dinâmicos flexíveis e salvamentos modulares de progresso no histórico orgânico. (PdfReader.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.1.1", t: "Volume Inserido Módulo Ebook Nativo Anexo", d: "Fechamento estático adicionando em arquitetura total volumes finais inseridos no leitor da estrutura nativa como referencial completo originário do conteúdo estático do diretório oficial do Guia de Nutrição. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.1.0", t: "Integração Organizada do Diretório do Guia Nativo Próprio", d: "Motor de Leitor visual interno para os livros base focado em adaptações de origem nas simplificações exclusivas de redirecionamentos. Refatoramento de roteamentos substitutivos unindo livros da origem a rotas adaptadas do menu livre nativo em aplicativo local interno nativo real original orgânica rotas completas modificações totais adaptáveis modernização funcional modular redirecionamentos dinâmico responsividade adaptável adaptada melhorados completas internas completas otimizadas exclusivas adaptadas. (ProjetoVidaSaudavel.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.9", t: "Ajuste na Origem e Estudos de Servidor das Bases Documentais Finais", d: "Finalização das integrações referenciadas como guias atualizadas nos servidores locais e diretórios locais finais da árvore com ajustes precisos focando num remanejo oficial para garantir que nuvem referencie extensões completas dos estudos base sem intercorrências em local de extensão e adicionais de estudo base das vias de pesquisa final em arquivos nativos completas bases estátic as final documentais oficial base estátic originais diretório das extensões originada remotos oficial remotos completam inserções extensões atualizações oficiais originais. (ebook.pdf)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.0.8", t: "Lógicas Dinâmicas de Loading e Boas-Vindas Modulares Completas", d: "Telas de loading extremamente modernizadas por fluxos naturais nas dinâmicas que filtram condições simplificadas fluídas com entradas orgânicas do app. Interação em contextos suaves e animações lógicas, garantindo roteamento da estética inicial puramente nativa desprovida de piscares visuais não refinados sem atrasos artificiais em conexões estéticas ou roteadores lógicas modulares completas interativas otimizado limpo simplificações modificação. (Onboarding.tsx, App.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.7", t: "Nova Arquitetura Adicionando Reflexos do Organismo em Telas Guia de Rotinas", d: "As abas expandem interligando lógicas completas num formato fluído integrador das guias na aba saúde visando otimização flexível. Fluxos nativos adicionados refletindo a alteração física direta com resumo estendido sobre progresso corporal nativo otimizadas das bases acompanhadas num resumo reflexo físico progressivos funcionais dos adicionais interativos e do progresso limpo funcional estendido modulares dinâmica progressões acompanhamentos funcionada progressão completa nativa alterações melhoria integradas simplificada otimizado otimizações reflexa. (Saude.tsx, Rotinas.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.6", t: "Rebranding Geral Oficial Titulação e Adaptação Visual Otimizada Original Estilo", d: "Modificações globais e totais modernizando todas as rotas e estéticas nativas com a reformulação em layout para a configuração interna de Rebranding e refatoramento flexível completo da base, alteração focada numa experiência refinada visual na identidade limpa simplificadas direta em alterações e nomes limpo adaptação direta dinâmica natural alterações adaptável limpo modernizações refinados oficial otimizadas simplificações limpo de visual completa em menu estéticas modificadas total natural nome base menu original dinamicamente simplificada. (index.html, Sidebar.tsx)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.5", t: "Consertos de Viewports em Telas Dispositivos Overflow Margins Globais", d: "Responsividade refatorada eliminando overflows ou falhas nas modificações orgânicas nas resoluções completas flexíveis consertando margens fluidas ou quebramentos visuais das telas e melhorando limpo visual em adaptabilidade e alinhando painéis centrais flexíveis modificadas nativas simplificada em visualizações gerais de menus reflexos de rolagem limpa e adaptada limpo em fluxo responsividade com ajustes limpos fluxos visões dispositivos resoluções completas limpas otimizações simplificadas internas dinamicamente fluidas modulares modificações estéticas modulares completam modulares fluidas adaptável atualizados nativos otimizado em configurações internas globais flexíveis completos e fluidas diretas contínuo de telas adaptada fluidez dinâmica atualizado flexíveis natural fluido globais estéticas. (Dashboard.tsx)", type: "fix", icon: Bug, color: "text-red-500", bg: "bg-red-50" },
  { v: "v0.0.4", t: "Simplificação Natural Estrutura Sombreamentos Estética Internacional", d: "Otimização extensa refatorando temas lógicos flexíveis garantindo renovação internacionalizações nativas fluidas diretórios renomeações limpas baseadas rotas atualizações globais configurações diretas flexíveis estética simplificadas internas natural sombreamento bases divisões em modulares natural interfaces expansões limpo completa em modulares diretórios fluidas abas simplificações alterações limpo modernizações interfaces natural otimização em atualizadas limpezas internas de diretórios completas otimizadas adaptadas. (index.css)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.3", t: "Alteracao Interna HTML Indice Raiz", d: "Correcao tecnica na documentacao global HTML do sistema do vite apontando a tag de idioma com ajustes dinamicos adequados. (index.html)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
  { v: "v0.0.2", t: "Projeto Construção Inicializado Em Vite + React + TS", d: "Criação de inicializador com arquitetamento esqueleto geral pacotes JSON estéticos instaladores oficiais definidos nativa raiz da árvore. Funcionalidades do app foram integradas do vazio com o motor framework react base estritas TS estruturadas. (App.tsx, package.json)", type: "feat", icon: Sparkles, color: "text-gd", bg: "bg-gp" },
  { v: "v0.0.1", t: "Registro Repositório Nativo Base", d: "Sincronização raiz principal contendo leitura descritiva inicial Readme original. (README.md)", type: "ref", icon: Code, color: "text-gray-500", bg: "bg-gray-50" },
];

type CommitEntry = (typeof ALL_COMMITS)[number];
type GroupedCommitEntry = CommitEntry & { originalIdx: number };

const GROUPED_COMMITS = Object.entries(
  ALL_COMMITS.reduce((acc, curr, idx) => {
    let date = '23 de Marco de 2026';
    if (idx <= 10) date = '07 de Abril de 2026';
    else if (idx <= 13) date = '03 de Abril de 2026';
    else if (idx <= 23) date = '02 de Abril de 2026';
    else if (idx <= 29) date = '01 de Abril de 2026';
    else if (idx <= 31) date = '30 de Marco de 2026';
    else if (idx <= 34) date = '29 de Marco de 2026';
    else if (idx <= 37) date = '28 de Marco de 2026';
    else if (idx <= 39) date = '25 de Marco de 2026';
    else if (idx === 40) date = '24 de Marco de 2026';

    if (!acc[date]) acc[date] = [];
    acc[date].push({ ...curr, originalIdx: idx });
    return acc;
  }, {} as Record<string, GroupedCommitEntry[]>),
);

const CHANGELOG_METRICS = {
  totalCommits: ALL_COMMITS.length,
  totalVersions: new Set(ALL_COMMITS.map((item) => item.v)).size,
  totalDays: GROUPED_COMMITS.length,
  latestVersion: ALL_COMMITS[0]?.v || 'v0.0.0',
};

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
      className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 pb-20 px-4 lg:px-4 space-y-6"
    >
      <PageHero
        eyebrow="Historico do produto"
        icon={RefreshCw}
        title="Notas de Atualizacao"
        description="O changelog passou para a mesma hierarquia visual das telas novas, com leitura mais limpa e agrupamento leve por data."
        actions={(
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-[20px] border border-black/8 bg-white/70 px-4 py-3 text-sm font-black text-dk transition hover:border-gd/18 hover:text-gd dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
          >
            <ArrowLeft size={15} />
            Voltar
          </button>
        )}
        meta={(
          <>
            <PageMetaPill tone="accent">{CHANGELOG_METRICS.latestVersion}</PageMetaPill>
            <PageMetaPill>{CHANGELOG_METRICS.totalCommits} registros</PageMetaPill>
            <PageMetaPill>{CHANGELOG_METRICS.totalVersions} versoes</PageMetaPill>
            <PageMetaPill>{CHANGELOG_METRICS.totalDays} datas agrupadas</PageMetaPill>
            <PageMetaPill tone="success">
              <RefreshCw size={11} />
              Atualizado em 07 abr 2026
            </PageMetaPill>
          </>
        )}
      />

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
        <div className="space-y-12 pb-10">
          {GROUPED_COMMITS.map(([date, items]) => (
            <div key={date} className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-px flex-grow bg-gl/10" />
                <div className="flex items-center gap-2 rounded-full border border-black/8 bg-white/70 px-5 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-dk dark:border-white/10 dark:bg-white/[0.05] dark:text-white/80">
                  <Calendar size={14} className="text-gd" />
                  <span>{date}</span>
                </div>
                <div className="h-px flex-grow bg-gl/10" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => (
                  <motion.div 
                    key={`${item.v}-${item.originalIdx}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: "-20px" }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    <PagePanel className="group relative h-full p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gd/20 hover:shadow-[0_20px_42px_rgba(37,99,235,0.08)]">
                      <div className={cn('absolute -right-4 -top-4 flex h-16 w-16 items-center justify-center rounded-full opacity-[0.04] transition-transform group-hover:scale-125 group-hover:rotate-6', item.bg)}>
                        <item.icon size={40} />
                      </div>

                      <div className="relative z-10 flex h-full flex-col">
                        <div className="mb-4 flex items-start justify-between gap-4">
                          <div className="flex flex-col">
                            <span className={cn(
                              'mb-2 w-fit rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em]',
                              item.v.includes('BETA')
                                ? 'bg-gp text-gd'
                                : 'bg-black/[0.04] text-gr dark:bg-white/[0.04] dark:text-white/45',
                            )}>
                              {item.v}
                            </span>
                            <h3 className="text-[15px] font-bold leading-tight text-dk transition-colors group-hover:text-gd dark:text-white">
                              {fixMojibake(item.t)}
                            </h3>
                          </div>
                          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-[18px] shadow-inner', item.bg, item.color)}>
                            <item.icon size={20} />
                          </div>
                        </div>

                        <p className="mb-4 flex-grow text-[12px] font-medium italic leading-relaxed text-gr/85 dark:text-white/58">
                          "{fixMojibake(item.d)}"
                        </p>

                        <div className="mt-auto flex items-center justify-between border-t border-black/5 pt-4 dark:border-white/8">
                          <div className="flex gap-2">
                            {getTypeBadge(item.type)}
                          </div>
                          <span className="text-[9px] font-bold uppercase text-gr/30 dark:text-white/20">ID #{ALL_COMMITS.length - item.originalIdx}</span>
                        </div>
                      </div>
                    </PagePanel>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

