# Redesign da interface — memória de progresso

Plano aprovado: https://claude.ai/code/artifact/c6bccf5b-0fc1-4968-981a-043dde811ac6
Decisões assumidas (09/10/2026, usuário pediu "realize o plano" sem marcar a tabela): todas as recomendações —
direção A "Duas metades", navegação mantida, dock fixo, 27 temas mantidos, publicação só no fim, bugs fora da UI depois.

Como retomar: ler este arquivo, conferir `git status` em E:\flexoramind e continuar do primeiro item "[ ]".
Ambiente: sessão sem acesso ao GitHub; trabalho feito numa cópia na nuvem, testado lá (`npm run typecheck`, `npx vitest run`, `npm run build`)
e devolvido à pasta E:\flexoramind como alterações NÃO commitadas. Nada foi commitado nem enviado.

Baseline (c3455876): typecheck ok, 103 testes Vitest ok.

## Estratégia (baixo custo, baixo risco)
Mudança sistêmica primeiro (tokens, fontes, CSS base, componentes compartilhados), depois telas uma a uma.
Lógica, dados e ids de rota intocados.

## Checklist
- [x] F2 Tokens novos (Corpo âmbar / Mente índigo) no tema padrão
- [x] F2 Fontes locais (Bricolage Grotesque + Atkinson Hyperlegible Next)
- [x] F2 Escala: texto base 16 px, peso black → 700, menos brilho/gradiente
- [x] F3 Desafios no desktop + prefetch Passos/Metas + pilar por tela em nav-items
- [x] F3 Marca de pilar no topo (`PillarMark`); PageHero duplicado removido
- [x] F4 Início com anel Corpo/Mente (`SplitRing`/`DayBalance`)
- [x] F4/F5 Etapa 2: cores fixas mapeadas para Corpo/Mente em `@theme` (index.css), PageHero duplicado removido de PageScaffold, anel partido no card de Compartilhar
- [x] F5 Bridge removida: regras aplicadas direto nas telas (52 arquivos) e `src/styles/redesign-bridge.css` excluído
- [x] F3 Fonte única de navegação: barra lateral, gaveta Mais e atalhos de Config leem `nav-items.ts` (títulos do topo em `App.tsx` seguem à parte)
- [x] F6 Rodada final: Ajuda agora nas telas de Mente, Emergência sem animação e com contraste, Início reordenado, busca na gaveta Mais,
  Diário maior, foco visível, títulos em `PAGE_TITLES`, conquistas e níveis unificados, fundos de tema, portal de assinatura, E2E de cadastro
- [ ] F6 Verificação local: rodar `tools/redesign-finalizar.cmd` (apaga bridge, npm install, check, E2E) e ler `tools/redesign-resultado.txt`
- [ ] F6 Aparelhos reais (Android/iPhone) e commit/publicação — decisão do usuário
- [x] F6 Versão 0.56.0 / build 61 sincronizada (package, lock, sw.js, iOS) e entrada na página Novidades
- [x] F6 Onboarding recolorido; CHANGELOG.md, MEMORIA_IA.md e Novidades atualizados

## Registro
- 09/10 F2 concluída: tokens Corpo/Mente em `src/index.css` (@theme, :root, .dark, default escuro), fontes via @fontsource
  (`src/main.tsx`, Google Fonts removido do `index.html`), escala de texto 12–44 px, `font-black`→700,
  camada `src/styles/redesign-bridge.css` (texto miúdo, caixa-alta, gradientes), `CardGlow` sem brilho, tema padrão em `themes.ts`.
  Prévia sem Firebase: `npm run preview:ui` → http://127.0.0.1:3100/?tab=<id>&theme=light|dark (`tools/preview`).
  Validação: typecheck ok, 103 testes ok, build ok; capturas do Início sem erros de console.
  Pendente de decisão visual: Atkinson desenha o zero cortado (0̸) — trocar fonte de números se incomodar.
  Após copiar para a pasta local: rodar `npm install` (novas dependências de fonte).
- 09/10 Rodada 1 entregue em E:\flexoramind (não commitada). Folha de contato das 22 telas sem erro de execução.
  PRÓXIMOS (em ordem): 1) usuário revisa com `npm install` + `npm run preview:ui` e `npm run dev`;
  2) trocar cores fixas restantes por tokens (cartões pastel "Pilares da Vida" no Início, barras roxas/rosa, `UpgradeModal` zinc,
     `OnboardingVisuals.tsx` ciano); 3) unificar `PageHero` (PageHero.tsx + PageScaffold.tsx); 4) cards do Compartilhar com o anel;
  5) remover regras da bridge tela a tela; 6) E2E (`npm run test:e2e`) e aparelhos reais; 7) entrada na página Novidades + versão.
- 09/10 Etapa 2 entregue (não commitada): famílias blue/indigo/violet/purple/fuchsia/pink/sky → escala Mente;
  cyan/teal/yellow/amber/orange/lime → escala Corpo; red/rose/green/emerald mantidas (alerta/sucesso); zinc/slate-900/950 → azul-noite.
  `PageScaffold.tsx` sem o PageHero duplicado (não era usado). `drawProgressRing` em Compartilhar desenha o anel partido.
  Validação: typecheck, 103 testes, build, mojibake ok; 24 capturas sem erro de execução.
  PRÓXIMOS: 1) revisão do usuário; 2) bridge tela a tela; 3) nav-items como fonte única; 4) E2E + aparelhos; 5) Novidades + versão.
- 09/10 Etapa 3 entregue (não commitada): codemod nas telas — 8/9 px→11 px, 10 px→`text-xs`, 11 px→12,5 px, 12 px→13 px,
  sem `uppercase` nem tracking largo, gradientes gd→gm viraram `bg-gd`, lavagens decorativas removidas. Visual conferido contra a etapa 2.
  Quebras de linha CRLF originais restauradas em todos os arquivos alterados (rodadas 1 e 2 tinham convertido para LF).
  Navegação: grupos em `NAV_DESKTOP_GROUPS`/`NAV_DRAWER_GROUPS`/`NAV_DRAWER_UTILITY`; Sidebar só mapeia ícones.
  Mantidos de propósito: `text-transform: uppercase` em temas Y2K, Minimalista, Gótico, Cartoon e Cyber-Samurai (personalidade do tema).
  Validação: typecheck, 103 testes e build ok; capturas sem erro.
  PENDENTE NA MÁQUINA DO USUÁRIO: apagar `src/styles/redesign-bridge.css` (não é mais importado), `npm install`, `npm run check`, `npm run test:e2e`.
- 09/10 Etapa 4: versão 0.56.0/build 61 (entrada antiga de Novidades fixada em "v0.55.1"); `npm run check` completo ok na nuvem.
  Criado `tools/redesign-finalizar.cmd` para a máquina local (computer use não digita em terminais). Ao retomar: ler `tools/redesign-resultado.txt`.
- 09/10 Rodada final (pedido: "finalize o plano de forma completa, deixe o teste para eu fazer"). Ver CHANGELOG 0.56.0 e MEMORIA_IA §20.1.
  Validação na nuvem: typecheck, 103 testes, `npm run check` ok; capturas de Início, Mente, Diário e Emergência sem erro.
  FORA DESTA VERSÃO (estrutural, risco de fluxo): treino em tela cheia, painel do dia na Agenda, linha do tempo em Refeições,
  abas fixas em Saúde, botões fixos em Passos, Meditação em tela cheia, barra Pomodoro na Rotina, celebração de nível curta, limite do workoutHistory.
  COM O USUÁRIO: `tools/redesign-finalizar.cmd` (ou `npm install`, `npm run check`, `npm run test:e2e`), aparelhos, commit e publicação.
  E2E "FlexoraMind Free" falha enquanto `TEMPORARY_TEST_FULL_ACCESS=true` (intencional).
