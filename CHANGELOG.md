# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/spec/v2.0.0.html).

## [0.51.8] - 2026-05-14 - exercícios PT-BR e espaçamento global

### Novo
- Adicionada uma camada local de conteúdo em português brasileiro para os exercícios usados em Treinos, com título, descrição, instruções curtas, aliases de busca e imagem gratuita por exercício.
- Adicionada auditoria local para garantir que os exercícios dos treinos prontos não fiquem sem conteúdo PT-BR obrigatório.

### Melhorias
- O catálogo de exercícios agora prioriza conteúdo PT-BR local e mantém fallback para a base antiga quando o exercício ainda não foi curado.
- Imagens por ID continuam funcionando sem depender de tradução paga ou chamada de API em tempo real.
- Padronizadas margens, largura máxima, paddings e espaçamento vertical das principais telas com o mesmo padrão visual da tela de Início.

## [0.51.7] - 2026-05-14 - UI de Configurações e Perfil

### Aparência
- Refeita a abertura de Configurações com cabeçalho mais direto, indicadores de tema, animações e vibração.
- Refeita a tela Meu Perfil com avatar em destaque, leitura visual mais limpa, formulário menos pesado e badges em painel próprio.

### Manutenção
- Funcionalidades existentes de perfil, foto, métricas, notificações, navegação, senha, conta e badges foram preservadas.

## [0.51.6] - 2026-05-14 - animações mobile e modo crise

### Novo
- Refeita do zero a página Modo Crise, com ajuda imediata, plano de segurança, aterramento, respiração guiada e mensagem pronta para pedir apoio.
- Refeita a configuração de animações, com os modos Auto, Visual, Leve e Fluido.

### Melhorias
- O perfil Auto agora prioriza animações leves em dispositivos móveis e respeita preferência de movimento reduzido.
- O gesto/botão de voltar mobile agora fecha busca e menu antes de navegar para outra tela.
- O menu mobile agora tem animações de abertura e fechamento com overlay, folha inferior e alça sincronizados.
- A configuração agora se chama Vibração, com intensidades Leve, Média e Forte também em navegadores compatíveis.
- Configurações com múltiplas opções agora exibem os controles abaixo do nome e do ícone.
- Controles de Configurações foram extraídos para componentes compartilhados, removendo duplicação local.
- Permissões de notificação agora usam um fluxo centralizado em Configurações, Saúde e inicialização do app.
- Removido o arquivo legado `src/data/constants.ts`, que duplicava tarefas e cardápios sem uso na aplicação.
- Reduzidos custos de transição, blur, sombras e animações decorativas no modo leve.
- Removido o controle de execução em segundo plano das Configurações.

## [0.51.5] - 2026-05-14 - cards e navegacao mobile

### Correcoes
- Corrigida a opcao "Profundidade dos cards" em Temas, fazendo os modos Seco, Suave e Forte alterarem de fato blur, sombra e sensacao de profundidade.
- Ajustado o gesto/botao de voltar em dispositivos moveis para navegar dentro do app sem redirecionar o usuario para fora da pagina.
- Unificado o comportamento do botao Voltar do topo com o fluxo global de navegacao, preservando interceptacoes internas como sessoes de treino ativas.

## [0.51.4] - 2026-05-14 - remaining desktop pages

### Aparencia
- Incluidas as paginas restantes roteadas na moldura desktop: Sobre e Notas de Atualizacao.
- Aplicada largura desktop propria para Sobre e Changelog, evitando cards e linhas textuais largos demais em monitores grandes.
- A mudanca permanece restrita ao breakpoint desktop; mobile/tablet seguem sem alteracao de layout.

## [0.51.3] - 2026-05-14 - desktop density

### Aparencia
- Ajustada a escala interna das paginas principais em desktop, com largura maxima mais controlada para evitar cards e grids grandes demais em telas largas.
- Compactado o calendario da Agenda Geral no desktop: os dias deixam de esticar como quadrados gigantes e passam a ter altura controlada.
- A mudanca continua restrita a telas desktop; mobile/tablet nao recebem alteracao de layout.

## [0.51.2] - 2026-05-14 - desktop appearance

### Aparencia
- Refinada a aparencia desktop das paginas Inicio, Agenda Geral, Treinos, Refeicoes, Rotina, Saude, Passos, Mente, Diario, Meditacao, Balanco de Sono, Modo Crise, Progresso (XP), Meu Perfil, Configuracoes, Temas, Compartilhar e Ajuda/Privacidade.
- Adicionada uma camada visual de fundo sutil para telas grandes e um realce tematico nos cards das paginas alvo.
- A mudanca fica restrita ao breakpoint desktop; mobile/tablet permanecem sem alteracao de layout.

## [0.51.1] - 2026-05-14 - desktop layout

### Aparencia
- Adaptado o layout desktop das paginas Inicio, Agenda Geral, Treinos, Refeicoes, Rotina, Saude, Passos, Mente, Diario, Meditacao, Balanco de Sono, Modo Crise, Progresso (XP), Meu Perfil, Configuracoes, Temas, Compartilhar e Ajuda/Privacidade.
- O ajuste fica restrito ao breakpoint desktop, com gutters fluidos, largura maxima controlada e tratamento especifico para a pagina Passos.
- Interface mobile/tablet, regras de negocio e componentes internos foram preservados.

## [0.50.0] - 2026-04-15 - app-mobile

### ⚡ Performance & Offline
- **ExerciseDB → Dataset Local Stático**: Substituída dependência da API RapidAPI (paga e online) por um dataset local embutido no bundle.
  - Busca de exercícios instantânea e 100% offline.
  - Redução drástica na latência ao pesquisar e adicionar exercícios.
  - Imagens de exercícios agora usam URLs diretas do ExerciseDB, eliminando downloads de blobs.
  - Download do dataset (~1324 exercícios) processado em tempo de build.

### 🔧 Melhorias Técnicas
- Removidas chaves de API RapidAPI (ExerciseDB) do projeto.
- Novo script de build para processar `exercises.csv` em `src/data/exercises.ts`.
- Novo `exerciseCatalog.ts` substituindo o antigo `exerciseDb.ts` com scoring local.
- Otimização do hook `useExerciseImage` para evitar caches desnecessários de ObjectURL.

### 📦 Arquivos Modificados
- `scripts/buildExerciseData.js` (novo)
- `src/data/exercises.ts` (novo)
- `src/services/exerciseCatalog.ts` (novo)
- `src/services/exerciseDb.ts` (deletado)
- `src/hooks/useExerciseImage.ts`
- `src/utils/exerciseImages.ts`
- `src/pages/Treinos/index.tsx`
- `.env`
- `src/vite-env.d.ts`
- `package.json`

## [0.49.0] - 2026-04-15 - app-mobile

### ✨ Novo
- **CrisisModePage**: Títulos simplificados e novas funcionalidades
  - Botão CVV destacado na seção de emergência
  - Safety Plan checklist para plano de segurança
  - Múltiplas técnicas de aterramento (5-4-3-2-1, gelo, relaxamento muscular)
  - Seletor de técnicas de respiração com múltiplas opções
  - Sistema de favoritos e afirmações personalizadas
- **SleepTracker**: Seletor de hora de dormir com input manual e auto-formatação
- **Hooks**: Novo `useReducedMotion` para acessibilidade e preferências de movimento

### 🎨 Aparência
- Removido título "Modo Crise" do header para design mais limpo
- Renomeado "Balanço de Sono" para "Pontuação Atual" no SleepTracker
- Interface mobile-first refinada em todo o CrisisModePage
- Melhorias em touch targets para acessibilidade

### ⚡ Performance
- **Animações otimizadas em todos os componentes principais**
  - `Config.tsx`: Overlays com `will-change-transform`, removidos inline styles
  - `CrisisModePage.tsx`: `AnimatePresence` com `mode="wait"` e `initial={false}`
  - `SleepTracker.tsx`: `CircularScore` memoizado, transições reduzidas para 0.8s
  - `Customizacao.tsx`: Durações reduzidas de 0.2s para 0.12s
  - `Sidebar.tsx`: Menu mobile com transições otimizadas
- **Tema do sistema**: Detecção e aplicação imediata na inicialização (evita flash de cores)

### 🔧 Melhorias Técnicas
- Scroll do body desabilitado quando menu mobile está aberto
- Removidos inline styles de `Config.tsx` (substituídos por classes Tailwind)
- Adicionado `will-change-transform` em elementos animados para GPU acceleration
- Memoização de componentes pesados (`CircularScore`, `ThemeAppIcon`)
- Corrigido lint error de acessibilidade em botões

### 🐛 Correções
- Corrigido ReferenceError de `currentBreathingTech` no CrisisModePage
- Tema "Sistema" agora aplica modo escuro/claro corretamente na inicialização
- Menu mobile agora previne scroll da página atrás do overlay
- **Android:** Google Maps API Key configurado em `local.properties` para mapa nativo
- **Android:** Permissão de notificações solicitada automaticamente na primeira inicialização (se usuário logado)

### ♿ Acessibilidade
- Adicionado `aria-label` em botões sem texto discernível
- Implementado suporte a `prefers-reduced-motion` via hook `useReducedMotion`
- Hook `useLowPowerDevice` para detectar dispositivos de entrada
- Otimizações de performance para dispositivos mais fracos

### 📦 Arquivos Modificados
- `src/pages/CrisisModePage/index.tsx`
- `src/components/SleepTracker.tsx`
- `src/pages/Config.tsx`
- `src/pages/Customizacao.tsx`
- `src/components/Sidebar.tsx`
- `src/components/ThemeController.tsx`
- `src/hooks/useReducedMotion.ts` (novo)

---
