# Notas de Atualização

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/spec/v2.0.0.html).

## [0.57.0] - 2026-10-13 - correções e melhorias, build 62 (não publicado)

### Dados
- Cada dia real tem a própria chave: o dia da jornada não para mais no tamanho do mês e deixa de sobrescrever o dia anterior depois de 30 dias.
- O dia muda à meia-noite com o app aberto; treinos noturnos, prazos de metas e idade usam a data local.
- Cadastro por email envia o link de confirmação; o aviso "Confirme seu email" reenvia e confere.
- Abrir offline num aparelho novo não zera mais XP e histórico; ações feitas antes do primeiro carregamento são mantidas.
- A fila de sincronização separa alterações recusadas pelo servidor em vez de travar; várias abas não apagam a fila umas das outras.
- Histórico de treinos de 50 para 200; peso e medições respeitam os limites das regras; listas são mescladas com as do servidor.
- Editar uma medição antiga não muda o peso atual. Sair da conta limpa os dados locais.

### Timers e XP
- Pomodoro, meditação e descanso contam pelo relógio, continuam após fechar o app e avisam no fim; o jejum fica salvo no aparelho.
- Barra fixa com Pomodoro, meditação e passos em andamento nas outras telas; passos continuam contando fora da tela Passos.
- Meditação interrompida não conta como concluída; XP da meta de passos uma vez por dia.
- Validação de peso, altura, gordura, cargas, repetições e metas; catálogo de exercícios não fica mais carregando para sempre.
- Treino e meditação em andamento escondem a barra do celular e mantêm a tela acesa.

### Conta e assinatura
- Acesso total de testes passa a depender de `VITE_TEMPORARY_FULL_ACCESS` (desligado por padrão; o preflight recusa em produção).
- "Gerenciar assinatura" aparece para quem tem assinatura no Stripe; nos apps nativos o botão de assinar fica oculto.
- Troca de senha pede a senha atual e segue a regra do cadastro; não aparece para contas Google.
- Entrar com a Apple no iOS. App Check opcional na web e nas funções (`VITE_APP_CHECK_SITE_KEY`, `ENFORCE_APP_CHECK`).
- Fundo de tema no Safari salvo em JPEG (regras do Storage atualizadas).

### Telas e acessibilidade
- Voltar e Esc fecham o modal aberto em vez de trocar de tela; foco preso nos modais.
- Diálogos do próprio app no lugar de `confirm`/`prompt`; "Limpar tudo" das compras pede confirmação.
- Abas de Saúde fixas ao rolar; Agenda com aba Refeições no painel do dia e diário em páginas de 20.
- Refeições em ordem do dia, total sem sugestões escondidas e contador de compras igual à lista.
- Celebração de nível mais curta. Textos com acentos corrigidos, rótulos para leitores de tela e avisos com `aria-live`.

### Técnica
- Timers com um contexto por tipo (menos redesenho por segundo); partes da tela de Treinos em `Treinos/parts.tsx`.
- Removidos pacotes sem uso: recharts, html-to-image, react-easy-crop, howler e express.

## [0.56.0] - 2026-10-09 - redesign "Duas metades", build 61 (não publicado)

- Nova base visual: Mente em índigo (`#4C4BD0`), Corpo em âmbar (`#E0821C`, texto `#A85B06`), fundo `#F1F3F2`; tema escuro padrão em `#0F1420`.
- Fontes servidas pelo app, funcionando offline: Bricolage Grotesque (títulos) e Atkinson Hyperlegible Next (texto). Google Fonts removido.
- Texto base de 10–12 px para 15–16 px; nada abaixo de 11 px; `font-black` passa a 700; rótulos sem caixa-alta; gradientes e brilhos decorativos removidos.
- Início: anel Corpo e Mente com o que foi registrado hoje (água, passos, treino; humor, sono, diário).
- Marca de pilar ao lado do título de cada tela; Desafios na barra lateral do desktop; Passos e Metas pré-carregadas.
- Onboarding no fundo escuro do app, com a cor do pilar de cada slide.
- `npm run preview:ui`: prévia das telas com dados de exemplo, sem Firebase.
- Cores fixas das telas (azuis, roxos, cianos, amarelos) passam a seguir as escalas de Mente e Corpo; vermelho e verde seguem como alerta e sucesso.
- Card de Compartilhar com o anel partido Corpo e Mente.
- Barra lateral e gaveta Mais leem os grupos de um único arquivo (`src/data/core/nav-items.ts`).
- Rodada final: botão "Ajuda agora" (vermelho) no topo das telas de Mente; Emergência sem animação de entrada e com botões `red-700` (contraste 6,5:1).
- Início reordenado: aviso, anel do dia, pilares, hoje, registro rápido, próxima ação, missões; depois números, métricas e atalhos.
- Gaveta Mais com busca no topo (`SearchBar` ganhou `autoFocus` opcional, desligado na gaveta).
- Diário: área de escrita com 260 px mínimos, 68 caracteres de largura e entrelinha 1,7.
- Foco visível (`:focus-visible`) em botões, links, abas e interruptores.
- Títulos das telas em `PAGE_TITLES` (`nav-items.ts`), usados pelo `App.tsx` e pela prévia.
- Conquistas unificadas: `LEGACY_BADGES` em `data/core/badges.tsx`, `ALL_BADGES` no topo, avisos e barra lateral; `LEVELS` só em `data/core/levels.tsx`, com acentos corrigidos.
- Fundos dos temas mapeados para claro e escuro pela luminância real das imagens.
- Correção: portal de assinatura chamava `createCustomerPortalSession` (inexistente); agora `createBillingPortalSession`.
- E2E: cadastro por email atualizado para o onboarding de 12/09. O teste "FlexoraMind Free" falha enquanto `TEMPORARY_TEST_FULL_ACCESS=true` (intencional).
- Sem mudança de dados, rotas, regras ou backend.

## [Não publicado] - 2026-09-12 - retorno à interface anterior

- Restaurada a aplicação do commit `dfd6d27c`, anterior às reformulações de UI/UX, vidro líquido e produto em três partes.
- Restaurados navegação, temas, badges, XP, missões, desafios e fluxos anteriores.
- Mantidas as correções de auditoria presentes nessa base; versão permanece `0.55.1`/build 60.
- Reversão somente de código, sem migração ou exclusão de dados de produção. Histórico posterior recuperável pelo Git.

## [0.55.1] - 2026-09-05 - fechamento da auditoria, build 60

### Correções finais

- Corrigida a inicialização nativa no iOS para não aguardar o iframe OAuth web antes de mostrar a tela de entrada.
- Adicionado smoke test iOS em simulador que exige a tela de entrada renderizada; builds Debug e Release são validados na CI.
- Adicionada validação de configuração de release para impedir projeto Firebase divergente, emuladores ativos, preços Stripe inconsistentes e segredos expostos no frontend.
- Documentadas as etapas manuais de Firebase, Stripe Sandbox, assinatura, homologação e deploy em `PENDENCIAS_MANUAIS.md`.
- Atualizada a memória técnica em `MEMORIA_IA.md` com branch, PR, commits e evidências da CI.

### Publicação

- Código integrado na branch `main` no commit `8e7d61ed`.
- Site Vercel atualizado automaticamente pela `main`; `https://flexoramind.vercel.app` respondeu 200 e entregou o bundle `0.55.1`/build 60.
- Firebase Hosting não foi publicado nesta rodada; a configuração Web/CLI desse provedor continua manual e separada do site ativo.
- Nenhum dado de produção foi migrado ou apagado durante a auditoria.

## [0.55.0] - 2026-09-05 - baseline de auditoria, build 59 (não publicado)

### Segurança e integridade

- Removido privilégio concedido por nome; campos de billing/admin/lifecycle protegidos no cliente e nas regras.
- Exclusão backend com autenticação recente, retry, cancelamento de cobrança e limpeza de Auth, Firestore e Storage. Desativação processada por scheduler.
- Fotos novas em Storage e migração gradual das fotos Base64 antigas.
- Billing com lease e fencing token; URLs de retorno restritas à origem configurada e política `active`/`trialing` consistente.
- Patches seletivos de dependências para alertas altos/críticos de produção, preservando as majors da stack. Auditoria de produção adicionada à CI; alertas remanescentes documentados na memória.

### Dados e experiência

- Utilitário de datas locais, rollover de passos e notificações unificadas para web/nativo.
- Fila persistente com gravações parciais e suporte a registros em subcoleções; migração explícita com dry-run, backup e rollback.
- Fundos personalizados com upload, remoção, persistência e autorização PRO no Storage.
- Emergência acessível sem login e reabertura offline após precache; login com mensagens amigáveis e limitação local de tentativas restaurada.
- Contexto separado por domínio, TypeScript estrito e telemetria agregada opt-in sem mensagens ou dados pessoais.

### Plataforma e validação

- Removidos resíduos Flutter/Maps do Android e artefatos gerados do versionamento.
- Versões Android/iOS derivadas de `package.json`; projeto iOS Capacitor/SPM adicionado.
- CI inclui frontend, Functions, regras Firebase, testes de navegador e builds Android/iOS.
- Consulte `MEMORIA_IA.md` para resultados exatos e limitações: compilação iOS/dispositivo e homologação Stripe real ainda necessárias.

## [0.54.5] - 2026-05-17 - desktop builder, testes e busca responsiva

### Melhorias
- Interface de criação de série personalizada reestruturada para desktop: catálogo à esquerda, detalhes + lista montada à direita em layout de duas colunas (900px, 90dvh com cantos arredondados).
- Biblioteca de exercícios passa a ser pré-carregada em segundo plano ao montar a tela Treinos, eliminando a espera na primeira abertura do modal Nova série.
- Ao digitar no campo de busca durante o carregamento, o ícone de lupa vira spinner e a lista exibe estado "busca pendente" com o termo em destaque; resultados surgem automaticamente ao concluir.

### Testes
- Criada bateria de 60 testes automatizados com Vitest + @testing-library/react.
- 40 testes de unidade cobrem `getExerciseCatalogPresentation`, `matchesExerciseCatalogSearch`, filtros de corpo/equipamento/ambiente, `localTranslatePtQueryToEn` e `getExerciseCatalogStats` para os 800 exercícios.
- 20 testes de componente cobrem ciclo de vida do modal, inputs de formulário, catálogo, seleção, validação e layout desktop.

## [0.54.4] - 2026-05-17 - QA mobile e Rotina

### Correções
- Ajustado o seletor de módulos da página Rotina no mobile para usar grade 2x2, removendo o vazamento visual lateral em telas de 390px.

### Testes
- Executada bateria de QA mobile em viewport iPhone 13 com conta de teste autenticada, cobrindo ações rápidas da Home, redirecionamento dos cards, menu Mais, abas de Saúde, formatos Story/Feed em Compartilhar e salvamento do Diário.
- Validada a navegação mobile pelas páginas Início, Saúde, Treinos, Agenda Geral, Refeições, Rotina, Passos, Mente, Diário, Meditação, Balanço de Sono, Modo Crise, Progresso (XP), Meu Perfil, Configurações, Temas, Compartilhar e Ajuda e Privacidade sem erros de console ou overflow.

## [0.54.3] - 2026-05-16 - compartilhar e QA de navegação

### Correções
- Ajustado o layout do card Story em Compartilhar, reposicionando o título e o anel de progresso e removendo o ponto solto quando o progresso está em 0%.
- Corrigidos os atalhos de Hidratação e Suplementação na tela Início para abrir as abas corretas dentro de Saúde.
- Atualizado o salvamento inicial do cadastro para gravar o perfil no documento atual de usuário, sem tentar escrever no caminho privado legado.
- Revisados textos visíveis sem acentuação em Agenda, Saúde, Passos, Mente, Diário, Meditação, Sono, Modo Crise, Treinos, XP e Notas de Atualização.

### Testes
- Criada uma conta de teste via onboarding e validada a navegação real pelos cards da tela Início, formatos Story/Feed em Compartilhar e páginas visíveis pelo menu lateral.

## [0.54.2] - 2026-05-16 - diário na agenda

### Melhorias
- Histórico de Diário na Agenda recebeu cartões com ícones, contadores, humor, energia e gratidão separada para uma leitura mais premium.

### Correções
- Corrigido o campo de Registro do dia para não carregar o bloco de gratidão/histórico dentro da área principal de escrita.
- O título do Registro do dia agora mostra a data atual em dia e mês, como "16 de maio", em vez do número relativo da jornada.

## [0.54.1] - 2026-05-16 - correção da biblioteca de exercícios

### Correções
- Corrigido o carregamento da Biblioteca de Exercícios para exibir o catálogo completo validado, com exercícios de casa e academia no mesmo seletor.
- Corrigida a busca e a filtragem da biblioteca para reconhecer termos em PT-BR, como "Supino", "Peito" e "Barra", usando a tradução local para a nomenclatura original da base.

## [0.54.0] - 2026-05-15 - premium, gateway e agenda centralizada

### Novo
- Camada Premium pronta para conectar o gateway de pagamento: checkout, portal de cobrança, webhook e documento `users/{uid}/billing/current`.
- Adicionada validacao pos-pagamento via Cloud Function `refreshBillingStatus`, sincronizando a assinatura pelo backend quando o usuario retorna do checkout.
- Acesso Premium manual movido para custom claim ou documento server-owned, sem depender de nome editável.
- Meu Perfil agora mostra beneficios Premium para usuarios Free e configuracoes de pagamento para usuarios Pro.

### Melhorias
- Bloqueios Premium aplicados em temas, treinos, refeições, lembretes, suplementos, templates de compartilhamento e remoção da marca.
- Historicos de Diario, Mente, Sono, Saude, Suplementos, Metricas, XP, Passos e Treinos foram centralizados na Agenda Geral.
- Mente, Diario, Meditacao, Balanco de Sono e Modo Crise foram refeitas com fluxos mais diretos e sem funcionalidades instaveis.
- `.env.example` agora indica as credenciais/params que faltam para ligar o gateway real.

## [0.52.0] - 2026-05-14 - páginas premium e exercícios locais

### Novo
- Refeitas do zero as páginas Ajuda e Privacidade e Notas de Atualização, com aparência mais simples, minimalista e premium.
- Criada a biblioteca inicial de 800 exercícios locais: 500 feitos na academia e 300 feitos em casa.
- Adicionados filtros por grupo muscular e equipamento no menu de nova série personalizada.

### Melhorias
- Instruções dos exercícios passam a aparecer como passo a passo numerado, em vez de descrição genérica.
- Textos, nomes, descrições e instruções de exercícios agora são criados localmente em português; o catálogo externo fica apenas como fonte de imagem por contexto.
- A criação de série personalizada usa somente os exercícios criados localmente, sem listar exercícios crus do catálogo externo.
- A página Passos no desktop remove ações de rastreio e mostra apenas a contagem e métricas de leitura.
- A troca de páginas não exibe mais loading com blur; a navegação usa animação curta e fluida, deixando blur apenas para troca de temas.
- Sombras do modo claro foram suavizadas para reduzir peso visual.
- Termos visíveis em inglês foram revisados e traduzidos para português com acentuação correta.

## [0.51.8] - 2026-05-14 - exercícios PT-BR e espaçamento global

### Novo
- Adicionada uma camada local de conteúdo em português brasileiro para os exercícios usados em Treinos, com título, descrição, instruções curtas, aliases de busca e imagem gratuita por exercício.
- Adicionada auditoria local para garantir que os exercícios dos treinos prontos não fiquem sem conteúdo PT-BR obrigatório.

### Melhorias
- O catálogo de exercícios agora prioriza conteúdo PT-BR local e mantém fallback para a base antiga quando o exercício ainda não foi curado.
- Imagens por ID continuam funcionando sem depender de tradução paga ou chamada externa em tempo real.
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
- Aplicada largura desktop própria para Sobre e Notas de Atualização, evitando cartões e linhas textuais largos demais em monitores grandes.
- A mudanca permanece restrita ao breakpoint desktop; mobile/tablet seguem sem alteracao de layout.

## [0.51.3] - 2026-05-14 - desktop density

### Aparencia
- Ajustada a escala interna das paginas principais em desktop, com largura maxima mais controlada para evitar cards e grids grandes demais em telas largas.
- Compactado o calendario da Agenda Geral no desktop: os dias deixam de esticar como quadrados gigantes e passam a ter altura controlada.
- A mudança continua restrita a telas desktop; mobile/tablet não recebem alteração de layout.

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

### ⚡ Desempenho e uso offline
- **Catálogo externo → dados locais estáticos**: Substituída dependência da busca externa paga e online por um conjunto local embutido no pacote.
  - Busca de exercícios instantânea e 100% offline.
  - Redução drástica na latência ao pesquisar e adicionar exercícios.
  - Imagens de exercícios agora usam URLs diretas do catálogo de imagens, eliminando downloads de blobs.
  - Download do dataset (~1324 exercícios) processado em tempo de build.

### 🔧 Melhorias Técnicas
- Removidas chaves antigas de busca remota do projeto.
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
  - Lista de plano de segurança
  - Múltiplas técnicas de aterramento (5-4-3-2-1, gelo, relaxamento muscular)
  - Seletor de técnicas de respiração com múltiplas opções
  - Sistema de favoritos e afirmações personalizadas
- **SleepTracker**: Seletor de hora de dormir com input manual e auto-formatação
- **Hooks**: Novo `useReducedMotion` para acessibilidade e preferências de movimento

### 🎨 Aparência
- Removido título "Modo Crise" do header para design mais limpo
- Renomeado "Balanço de Sono" para "Pontuação Atual" no SleepTracker
- Interface móvel refinada em toda a página Modo Crise
- Melhorias em touch targets para acessibilidade

### ⚡ Desempenho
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
- **Android:** chave do Google Maps configurada em `local.properties` para mapa nativo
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
