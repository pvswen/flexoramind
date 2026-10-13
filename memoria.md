# FlexoraMind — Memória Técnica e Arquitetural Completa

> **Data:** 13 de Outubro de 2026  
> **Versão do Sistema:** `0.57.0` (Build 62, redesign "Duas metades" + plano de correções)  
> **Ambiente:** Node 22 / React 19 / TypeScript 5.8 / Vite 6.4 / Tailwind CSS v4 / Capacitor 8 / Firebase 12  
> **Status de Integridade:** Auditado, 103 testes aprovados, build web e nativo em conformidade.

---

## 1. Visão Geral do Produto

O **FlexoraMind** é uma plataforma holística de bem-estar, saúde física e saúde mental, projetada como uma aplicação PWA moderna empacotada nativamente para Android e iOS via Capacitor.

### Proposta de Valor Integrada
Diferente de aplicativos isolados (que focam apenas em musculação ou apenas em meditação), o FlexoraMind unifica em um único ecossistema:
1. **Corpo & Movimento:** Treinos guiados (Casa e Academia), séries personalizadas, catálogo com 800+ exercícios traduzidos em PT-BR, registro de cargas (RPE), temporizadores de descanso e acompanhamento de passos.
2. **Nutrição & Hábitos:** Planejamento de refeições diárias, receitas, cálculo de macros, controle de jejum intermitente com timer e lista de compras inteligente.
3. **Mente & Equilíbrio:** Diário de humor com análise de energia e gratidão, meditações guiadas com sons da natureza, exercícios de respiração consciente (técnicas 4-6, 5-5) e um **Modo Crise / Emergência** acessível offline sem login.
4. **Saúde & Fisiologia:** Registro de métricas corporais (peso, altura, IMC, gordura corporal, TMB, TDEE), rastreador de sono com cálculo de score, acompanhamento de suplementos diários e meta dinâmica de hidratação.
5. **Gamificação Holística:** XP duplo (Físico e Mental), 10 níveis progressivos, 20+ badges de conquista, missões diárias, desafios temáticos, streaks e escudos de sequência (*streak shields*).
6. **Customização & Expressão:** 27 temas visuais, modo claro/escuro/sistema, criador de temas customizados com suporte a upload de imagem de fundo no Firebase Storage.
7. **Monetização Sustentável:** Modelo Freemium com Stripe (Pro mensal/anual), controlando limites de séries, temas, refeições e relatórios sem travar recursos vitais.

---

## 2. Topologia Técnica e Stack de Tecnologias

### 2.1 Stack Frontend
- **Framework:** React 19 (`react`, `react-dom`) com TypeScript 5.8 em modo `strict: true`.
- **Bundler & Tooling:** Vite 6.4 com `@vitejs/plugin-react` e `@tailwindcss/vite`.
- **Estilização:** Tailwind CSS v4 utilizando `@theme` com CSS Variables adaptativas (`--theme-gd`, `--theme-gm`, `--color-phys`, etc.) e design system "Duas metades": Mente em índigo `#4C4BD0`, Corpo em âmbar `#E0821C`, fundo `#F1F3F2`/`#0F1420`; fontes locais Bricolage Grotesque e Atkinson Hyperlegible Next (@fontsource).
- **Animações & Gestos:** Motion (`motion/react` v12) com perfis adaptativos (`full`, `lite`, `off`) detectando economia de dados, CPU/GPU fraca ou preferência do sistema por redução de movimento.
- **Ícones & UI:** `lucide-react`, `canvas-confetti` (lazy-loaded), `recharts` (para gráficos de peso e sono), `date-fns`.
- **Áudio:** `howler` para feedback sonoro com SoundContext (sons de interface, sucesso, timer e sons de temas).
- **Exportação Visual:** `html-to-image` para geração de cards de progresso compartilháveis no Canvas/Instagram Stories.
- **Virtualização:** `@tanstack/react-virtual` para alta performance no catálogo de exercícios.

### 2.2 Stack Mobile & Nativa
- **Plataforma Nativa:** Capacitor v8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`).
- **Plugins:**
  - `@capacitor/app` (ciclo de vida e botão Voltar no Android).
  - `@capacitor/haptics` (feedback tátil granular).
  - `@capacitor/local-notifications` (agendamento local de até 60 notificações sem necessidade de servidor push).
  - `@capacitor/browser` (abertura segura de Stripe Checkout / Portal de Assinatura).
  - `@capacitor/geolocation` (suporte ao rastreador de passos).
  - `@capacitor-firebase/authentication` (autenticação nativa com Google no iOS/Android).

### 2.3 Stack Backend & Nuvem
- **Autenticação:** Firebase Authentication (Email/Senha e Google OAuth com fluxo nativo e web separados).
- **Banco de Dados:** Cloud Firestore com modelo híbrido:
  - **v1:** Documento único `users/{uid}` para leitura ultrarrápida no bootstrap.
  - **v2:** Subcoleções granulares `users/{uid}/records/{kind}~{key}` para histórico infinito sem estourar o teto de 1 MB do documento principal.
- **Armazenamento:** Firebase Storage (`profile-photos/{uid}.jpg` e `theme-backgrounds/{uid}/`).
- **Cloud Functions:** Node.js 22 (TypeScript), processando:
  - Webhooks de cobrança do Stripe com proteção contra concorrência via lease e fencing tokens.
  - Jobs de ciclo de vida: exclusão segura de contas (`accountDeletionJobs`) com autenticação recente exigida (≤ 5 min), cancelamento de Stripe, exclusão de arquivos no Storage e desativação programada (30 dias).

---

## 3. Mapa de Telas, Navegação e Arquitetura de Informação

### 3.1 Mecânica de Navegação
- **Desktop (≥ 1180px):** Barra lateral (`Sidebar.tsx`) fixa com largura de 210px a 260px, agrupando os módulos em 5 blocos:
  1. *Visão Geral:* Início (`dashboard`), Agenda (`calendario`).
  2. *Físico:* Treinos (`treinos`), Refeições (`refeicoes`), Rotina (`checklist`), Saúde (`saude`), Passos (`passos`).
  3. *Mental:* Mente (`mental`), Diário (`diario`), Meditação (`meditacao`), Sono (`sono`), Emergência (`crise`).
  4. *Desempenho Geral:* Metas (`metas`), Progresso (`xp`).
  5. *Ferramentas Gerais:* Perfil (`perfil`), Config (`config`), Temas (`customizacao`), Compartilhar (`compartilhar`), Ajuda (`ajuda`).
- **Mobile (< 1180px):**
  - **Dock Flutuante Inferior:** 5 botões de acesso rápido com safe-area:
    1. Início (`dashboard`)
    2. Rotina (`checklist`)
    3. Treinos (`treinos`)
    4. Mente (`mental`)
    5. Mais (`menu` → abre o drawer inferior com animação fluida de mola).
  - **Drawer 'Mais':** Modal estilo bottom sheet que dá acesso a Refeições, Saúde, Passos, Diário, Meditação, Sono, Emergência, Agenda, Metas, XP, Compartilhar, Perfil, Config, Temas e Ajuda.
- **Tratamento de Histórico e Botão Voltar:**
  - `tabHistoryRef` mantém histórico em pilha (até 40 posições).
  - Interceptação de `popstate` e evento nativo `backButton` do Android via `@capacitor/app`, evitando sair acidentalmente do aplicativo e fechando gavetas/modais primeiro.

### 3.2 Detalhamento das Telas

| Tela / Rota | Arquivo Fonte | Responsabilidade e Funcionalidades Principais |
| :--- | :--- | :--- |
| **Início (Dashboard)** | `src/pages/Dashboard.tsx` | Visão diária: saudação dinâmica, progresso do dia, streak atual, nível de XP, registro rápido de peso e humor, cards de atalho e missões. |
| **Rotina (Checklist)** | `src/pages/Checklist.tsx` | 24 tarefas diárias divididas em módulos com Pomodoro Timer integrado (25min foco, 5min pausa). |
| **Treinos** | `src/pages/Treinos/index.tsx` | Hub de treinos: Treino em Casa, Academia, Séries personalizadas, Catálogo com 800+ exercícios em PT-BR, histórico de RPE e timer de descanso. |
| **Refeições** | `src/pages/Refeicoes.tsx` | Planejamento nutricional por refeição (café, almoço, lanches, jantar), macros, temporizador de Jejum Intermitente (16:8, 18:6) e lista de compras. |
| **Saúde** | `src/pages/Saude/index.tsx` | 4 abas: Visão Geral (Check-in rápido), Métricas Corporais (IMC, TMB, TDEE), Protocolo de Suplementos e Dicas de Saúde. |
| **Passos** | `src/pages/Passos.tsx` | Monitoramento de passos diários, histórico semanal, meta de caminhada e cálculo de calorias/distância estimada. |
| **Mente** | `src/pages/MentalPage/index.tsx` | Hub de saúde mental: registro de estado emocional, nível de energia, exercícios de aterramento (grounding 5-4-3-2-1). |
| **Diário** | `src/pages/DiarioPage/index.tsx` | Diário de reflexão diária: escrita livre, prompts reflexivos rotativos, registro de gratidão e contagem de palavras. |
| **Meditação** | `src/pages/MeditacaoPage/index.tsx` | Sessões de foco e relaxamento (1min, 3min, 5min), guias de respiração consciente (Calma 4-6, Equilibrada 5-5) e concessão de XP Mental. |
| **Emergência / Crise** | `src/pages/CrisisModePage/index.tsx` | Suporte imediato: botões diretos de discagem (192, 188 CVV, 190), checklist de segurança, aterramento sensorial e respiração de emergência. Acessível via `#/emergencia` sem login e offline. |
| **Sono** | `src/components/SleepTracker.tsx` | Rastreamento de horas de sono, avaliação de qualidade (1 a 5), notas de descanso, cálculo de Sleep Score inteligente e tendências de 7 dias. |
| **Agenda Geral** | `src/pages/Calendario/index.tsx` | Calendário mensal integrado: consolidação de diários, treinos realizados, suplementos tomados, check-ins e lembretes por data. |
| **Metas** | `src/pages/Metas.tsx` | Gestão de metas (físicas, mentais, nutricionais, sono): acompanhamento percentual, valores alvo e templates rápidos pré-configurados. |
| **Progresso (XP)** | `src/pages/XPPage.tsx` | Gamificação completa: barra de progresso do nível atual, separação de XP Físico vs Mental, histórico de ganho e gestão de Escudos de Sequência. |
| **Desafios** | `src/pages/Desafios.tsx` | Desafios de hábitos (ex: 7 dias sem açúcar, 14 dias de meditação, 21 dias de treino) com recompensa em XP e badges. |
| **Perfil** | `src/pages/Perfil.tsx` | Foto de perfil com ferramenta de recorte (`ImageCropper`), dados antropométricos, nível de experiência (iniciante/intermediário/avançado) e vitrine de badges. |
| **Configurações** | `src/pages/Config.tsx` | Preferências de tema, notificações, sons, vibração haptic, gestão de senha, backup, exclusão e desativação de conta com segurança bancária. |
| **Temas & Estilo** | `src/pages/Customizacao.tsx` | Seletor de 27 temas nativos e Criador de Temas Customizados (cores primárias/secundárias/acento, modo escuro e upload de background). |
| **Compartilhar** | `src/pages/Compartilhar.tsx` | Gerador de cards visuais para redes sociais (Instagram Stories 9:16 e Feed 1:1), renderizado nativamente em HTML Canvas com confetti. |
| **Sobre** | `src/pages/Sobre.tsx` | Apresentação da filosofia FlexoraMind, metodologia dos 4 pilares e créditos do sistema. |
| **Ajuda** | `src/pages/Ajuda.tsx` | Central de ajuda, FAQ com busca, formulário de abertura de tickets de suporte e atalho para o changelog. |
| **Changelog** | `src/pages/Changelog.tsx` | Histórico completo de versões, builds e notas de atualização do sistema. |
| **Onboarding** | `src/pages/Onboarding.tsx` | Carrossel de introdução emocional aos pilares, telas de Login, Cadastro com validação de senha forte e Recuperação de Senha. |

---

## 4. Arquitetura de Dados, Sincronização e Offline-First

### 4.1 Ciclo de Estado e `CloudStateQueue`
A aplicação é construída para resiliência offline absoluta:
1. **Estado em Memória:** `AppContext.tsx` gerencia o objeto `AppState`.
2. **Commit Local Instantâneo:** Toda ação atualiza o estado React de forma síncrona e dispara a persistência imediata no `localStorage` sob a chave `flexoramind:sync:{uid}`. O usuário nunca espera a rede para ver sua ação refletida.
3. **Fila FIFO de Sincronização:** `CloudStateQueue` (`src/services/cloudState.ts`) consome as alterações enfileiradas e despacha lotes parciais (`statePatch.ts`) para o Firestore.
4. **Resolução de Conflitos:**
   - Campos diferentes são mesclados automaticamente (*smart field-level merge*).
   - Conflitos no mesmo campo seguem a ordem de chegada no servidor (*last-write-wins*).
   - Coleções e arrays possuem operadores atômicos para evitar perda de itens em conexões instáveis.
5. **Esquema v1 vs v2:**
   - **v1:** Perfil e registros do mês atual residem em `users/{uid}`.
   - **v2:** Migração transparente por UID que armazena históricos pesados na subcoleção `users/{uid}/records/{kind}~{key}` (com suporte a dry-run, backup em `.runtime/` e rollback atômico).

### 4.2 Segurança e Regras Firestore (`firestore.rules`)
- Nenhum usuário pode editar campos de billing (`billing`, `stripeCustomerId`, `subscriptionStatus`).
- Nenhum usuário pode se auto-promover a `developer` ou `admin`.
- Operações de exclusão de conta são estritamente vetadas no cliente direto; exigem passagem pela Cloud Function com validação de `auth_time <= 300s`.
- Tombstones impedem gravação em contas durante ou após exclusão.

---

## 5. Gamificação e Mecânicas de Engajamento

1. **Níveis (1 a 10):**
   - Nível 1: *Iniciante* (0 XP)
   - Nível 2: *Bronze* (500 XP)
   - Nível 3: *Prata* (1.200 XP)
   - Nível 4: *Ouro* (2.500 XP)
   - Nível 5: *Platina* (4.500 XP)
   - Nível 6: *Diamante* (7.500 XP)
   - Nível 7: *Mestre* (12.000 XP)
   - Nível 8: *Grão-Mestre* (18.000 XP)
   - Nível 9: *Lenda* (26.000 XP)
   - Nível 10: *Transcendente* (36.000 XP)
2. **Feedback Celebratório:**
   - Ao ultrapassar a fronteira de XP de um nível, o modal `LevelUpModal` dispara confetes via `canvas-confetti`, som de conquista e haptic feedback.
3. **Badges de Conquista:**
   - 20+ conquistas com ícones SVG exclusivos, critérios automáticos de verificação (dias consecutivos, total de treinos, meditações, hidratação) e exibição do badge ativo no avatar do perfil.
4. **Streak Shields:**
   - Proteção que impede a perda da sequência de dias caso o usuário perca um dia de registro, adquirível por marcos de constância.

---

## 6. Sistema de Temas e Design Tokens

### 6.1 Catálogo de Temas Nativos
O app possui 27 temas nativos (lista completa em `src/data/themes.ts`); o padrão segue a paleta Corpo/Mente. Exemplos:
- **Essenciais:** `default` (Índigo/Âmbar), `zen` (Verde suave), `vidro` (Aéreo/Translúcido), `moderno` (Editorial), `forest` (Orgânico), `solarpunk` (Solar/Âmbar).
- **Assinatura:** `frutiger-aero` (Glossy anos 2000), `y2k` (Orbital), `minimalist` (Monocromático), `dreamcore` (Neblina lilás), `gotico` (Dark Noir), `cartoon` (Pop vívido), `retro` (Cassete/Vapor), `cyber-samurai` (Katana tech), `deep-sea` (Oceânico profundo).

### 6.2 Criador de Temas Customizados
- Permite selecionar independentemente paletas para modo claro e modo escuro (primária, secundária, acento, fundo, card e texto).
- Suporte a upload de imagem de fundo personalizada (com compressão cliente até 1 MiB e envio para o Storage).

---

## 7. Monetização e Limites do Plano (Free vs Pro)

O sistema de monetização é centralizado em `src/billing/entitlements.ts` e registrado em `src/features/registry.ts`:

| Recurso / Entitlement | Plano Gratuito (Free) | Plano Pro |
| :--- | :--- | :--- |
| **Séries personalizadas de treino** | Até 2 séries | Ilimitadas |
| **Refeições personalizadas por dia** | Até 2 refeições | Ilimitadas |
| **Temas personalizados criados** | 1 tema próprio | Ilimitados |
| **Lembretes avançados na agenda** | Até 2 lembretes | Ilimitados |
| **Protocolos de suplementos** | 1 suplemento | Ilimitados |
| **Metas ativas simultâneas** | Até 3 metas | Ilimitadas |
| **Temas visuais signature** | Temas essenciais | Todos os 15+ temas |
| **Marca d'água no compartilhar** | Presente | Removível |
| **Relatórios avançados de saúde** | Básico | PDF & Análise Completa |

---

## 8. Lições Aprendidas da Reversão Histórica (Rollback 2026-09-12)

### 8.1 O Que Falhou na Tentativa Anterior
No commit `b41a5fc1`, foi tentada uma "reformulação integrada" que:
1. **Destruiu a Identidade do Produto:** Removeu completamente o sistema de Badges, XP, Níveis, Missões diárias, Desafios e Temas criativos, substituindo por uma arquitetura genérica de "3 partes" (`ProductAreas`).
2. **Quebrou Contratos de Dados:** Alterou campos de preferências e rotinas no banco de dados sem retrocompatibilidade, arriscando perda de dados dos usuários existentes.
3. **Causou Fragmentação de Código:** Deletou páginas inteiras e criou componentes desconectados (`AreaNavigation`, `RoutinePlanner`, `EvolutionOverview`, `MealJournal`), deixando o app em estado disfuncional e inconsistente com o design system do FlexoraMind.
4. **Gerou Rejeição Imediata:** A experiência ficou sem alma, fria e quebrou fluxos essenciais de treino e hidratação.

### 8.2 Diretrizes Inegociáveis para Qualquer Reformulação
- **Princípio 1: Zero Destruição de Funcionalidades:** Toda reformulação deve ser **aditiva e evolutiva**, nunca subtrativa. Badges, XP, Níveis, Temas, Históricos e Rotinas existentes devem continuar funcionando perfeitamente.
- **Princípio 2: Estabilidade de Contratos de Dados:** Nenhuma alteração pode mudar os nomes de chaves no Firestore ou na fila offline sem compatibilidade total com o modelo v1/v2 existente.
- **Princípio 3: Sem Regressão em Testes e Builds:** Toda e qualquer alteração deve passar pelo crivo estrito do comando `npm.cmd run check` (typecheck TypeScript sem erros, 103 testes Vitest passando, auditorias de catálogo de exercícios sem falhas e build Vite 100% limpo).
- **Princípio 4: Excelência Visual em Harmonia com o Design System:** O refinamento visual deve elevar o contraste, a legibilidade, o acabamento tipográfico e o espaçamento respeitando a paleta e os temas existentes, sem quebrar o suporte a modo escuro ou acessibilidade.
