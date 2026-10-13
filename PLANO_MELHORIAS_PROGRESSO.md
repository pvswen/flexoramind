# Plano de melhorias e correção de bugs — memória de progresso

Plano: https://claude.ai/code/artifact/2d8acf1e-8883-4e0b-ad4c-f76750eb5fec (Claude Docs).
Pedido (09/10/2026): "faça tudo, exceto os testes". Testes E2E, aparelhos e novas suítes ficam com o usuário.
Validação na nuvem a cada etapa: `npx tsc --noEmit`, `npx vitest run`.

Decisões assumidas (recomendadas no plano; usuário não marcou):
1. B1: uma chave por dia real. Implementado como dia da jornada SEM teto (32, 33…), igual ao que a Agenda já calculava;
   evita migrar chaves (dias 1–31 continuam iguais). Dados já sobrescritos antes da correção não são recuperáveis.
2. B2: enviar email de verificação no cadastro + tela/aviso de confirmação com reenvio.
3. B3: acesso total vira `VITE_TEMPORARY_FULL_ACCESS` (desligado por padrão); itens acima do limite grátis continuam visíveis.
4. Compra escondida nos apps nativos (venda só pela web).
5. Repositório completo lido de E:\ (regras, functions, android, ios).

Como retomar: ler este arquivo, continuar do primeiro "[ ]". Trabalho em /home/claude/fm (git), entregue em E:\flexoramind sem commit.

## Checklist
### Etapa 1 — dados
- [x] B1 dia da jornada sem teto (journey.ts, Sobre, Compartilhar, Agenda semanal)
- [x] B13 dia recalculado à meia-noite (hook useJourneyDay)
- [x] B2 verificação de email
- [x] B4 não semear estado padrão a partir do cache
- [x] B5 erros permanentes não travam a fila
- [x] B6 ações antes do primeiro snapshot preservadas
- [x] B7 histórico de treinos completo
- [x] B14 treino noturno no dia local
- [x] B15 datas locais (Metas, Dashboard, idade)
- [x] B16 editar medição antiga não troca peso atual
- [x] B18 fila entre abas
- [x] B19 listas v1 (arrayUnion/merge)
### Etapa 2 — timers e XP
- [x] B8 timers por horário de término + aviso
- [x] B9 jejum persistente
- [x] B10 meditação parada não conta
- [x] B11 XP de passos uma vez por dia
- [x] B17 validação numérica
- [x] B20 catálogo carregando para sempre
- [x] B21 timer global na Biblioteca
- [x] B22 passos salvos ao sair
- [x] B23 sessão de meditação mantida
- [x] B26 última performance
- [x] B27 relatório Pro do diário
- [x] B28 rascunho corrompido
- [x] M1 M5 M6 M7
### Etapa 3 — conta e assinatura
- [x] B3 B24 B25 B31 M11 M12; App Check; isDeveloper/role nas regras; Apple; compra escondida no nativo
### Etapa 4 — telas
- [x] B12 B29 B30 M2 M3 M4 M8 M9 M10
### Etapa 5 — técnica e entrega
- [x] TimerContext, Treinos, dependências, versão, docs, entrega

## Registro
- 09/10 Etapa 1 concluída e entregue (não commitada). Arquivos novos: `hooks/useJourneyDay.ts`, `services/historyLimits.ts`,
  `components/EmailVerificationBanner.tsx`. B4: perfil só é criado com resposta do servidor. B5: erros permanentes vão para
  `flexoramind:sync-failed:<uid>` e avisam. B18: fila mescla abas + `sync-done`; Firestore com cache multiaba no navegador.
  B19: listas v1 mescladas com a do servidor (`mergeHistoryList`). B7: limites 200/370/370 (regras v1). B25 (logout limpo) adiantado.
  typecheck e 103 testes ok.
- 09/10 Etapa 2 concluída e entregue. TimerContext reescrito (âncora de relógio, salvo em `flexoramind:timers`, aviso no fim,
  um contexto por timer: `usePomodoro`, `useSelfCareTimer`, `useWorkoutTimer`). Descanso do treino pelo relógio + aviso.
  Novos: `context/StepsContext.tsx` (passos no nível do app), `components/ActiveTimersBar.tsx` (M7), `hooks/useFocusMode.ts`
  (M1/M6: some a barra do celular e mantém a tela acesa), `utils/validation.ts` (B17). Jejum em localStorage.
  typecheck e 103 testes ok; prévia de Passos no celular conferida.
- 09/10 Etapa 3 concluída e entregue. B3: `VITE_TEMPORARY_FULL_ACCESS` (padrão desligado; preflight recusa em produção);
  "Gerenciar assinatura" sempre que houver cliente Stripe; compra oculta no app nativo (`IN_APP_PURCHASE_AVAILABLE`);
  token forçado ao ler claims; refresh nativo só para quem tem cliente Stripe. B24: senha atual + mesma regra do cadastro;
  some para conta Google. B31: JPEG no Safari (storage.rules aceita JPEG). App Check opt-in (web: `VITE_APP_CHECK_SITE_KEY`;
  funções: `ENFORCE_APP_CHECK`, `functions/src/appCheck.ts`). Apple no iOS (Onboarding + capacitor.config.ts).
  Regras: `isDeveloper` e planos já são campos do servidor e `role` precisa ser 'student' — nada a mudar.
  Passos manuais em PENDENCIAS_MANUAIS.md §7. typecheck (app e functions) e 103 testes ok.
- 13/10 Etapa 4 concluída e entregue. B12: `hooks/useModalDismiss.ts` (pilha de modais: voltar/Esc fecham o de cima,
  foco preso, role=dialog) ligado em Treinos, Refeições, Saúde, Metas, Config, Agenda, Início, Rotina, Perfil, Compartilhar,
  Upgrade e subida de nível. M9: `components/AppDialog.tsx` substitui confirm/prompt (Metas, Refeições) e confirma "Limpar tudo".
  B29: acentos (Mente, Sono, Passos, Treinos, Emergência, nível) e console.log removido. B30: rótulos e aria-live nos avisos.
  M2: aba Refeições no painel do dia da Agenda. M3: refeições em ordem do dia, total sem sugestões escondidas, contador de compras
  igual à lista, só a seta gira, chaves estáveis. M4: abas de Saúde fixas (contêineres com overflow-x: clip quando suportado).
  M8: celebração de nível fecha sozinha em 4 s e anima a saída. M10: diário da Agenda em páginas de 20 e busca adiada.
  typecheck e 103 testes ok; prévias sem erro de execução.
- 13/10 Etapa 5 concluída: TimerContext dividido (etapa 2), `Treinos/parts.tsx`, pacotes sem uso removidos, versão 0.57.0/build 62
  sincronizada, CHANGELOG, Novidades, MEMORIA_IA §21, README e memoria.md. `npm run check` completo ok.
  COM O USUÁRIO: `npm install` (pacotes removidos), `npm run check`, `npm run test:e2e`, aparelhos, passos de PENDENCIAS §7,
  deploy de regras do Storage e das funções, commit e publicação.
