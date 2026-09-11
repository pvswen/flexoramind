# FlexoraMind — memória de implementação das Partes 2 e 3

Data: 2026-09-11. Versão mantida: 0.55.1 / build 60. Alterações locais, ainda não publicadas.

## Autorização e escopo

O mantenedor autorizou revisar as lacunas da Parte 2 e implementar a Parte 3. Testes manuais de conta e experiência ficam com ele. Não houve commit, push, deploy, cobrança, alteração em contas reais ou migração de produção. As alterações anteriores da Parte 1 foram preservadas.

## Parte 2: jornadas e apresentação

- Hoje reúne check-in opcional, sessão em andamento, até três atividades escolhidas, registros rápidos e resumo factual.
- Check-in compartilhado por Hoje, Mente, Sono e Diário. Campos não preenchidos não apagam valores existentes; zero de sono/passos é diferente de ausência.
- Rotina tem criação, dias da semana, horário, lembrete opcional, realização, conclusão, desfazer, pular, reagendar, pausar e retomar. Semana permite selecionar o dia; checklist antigo continua em detalhes recolhidos.
- Onboarding pergunta objetivos, interesses e disponibilidade, sem exigir nascimento, medidas ou foto. Preferências podem ser editadas nas Configurações.
- Treino oferece modo simples, detalhes avançados opcionais e revisão antes de salvar. Retomada fica pausada após reload. Sessão pendente agora é isolada por UID.
- Alimentação registra nome e porção; nutrição é opcional. Registro alimentar datado e cardápio semanal são apresentados separadamente. Registros antigos e ferramentas avançadas continuam acessíveis.
- Pausas têm duração, ritmo, instruções textuais, início, pausa, conclusão e descarte confirmado. Uma mesma sessão restaurada não deve criar outro marcador no diário.
- Diário abre na escrita e preserva rascunho, gratidão, marcadores de práticas e IDs anteriores. Perfil também protege texto não salvo contra snapshots remotos.
- Evolução começa na semana; períodos respeitam Free/PRO. Métricas não são diagnóstico nem pontuação de saúde. Relatórios não tratam campos desconhecidos como zero.
- Conta organizada em preferências, notificações, assinatura e privacidade/dados. Portal de cobrança disponível também quando há cliente com pagamento pendente; cancelamento, desativação e exclusão possuem descrições distintas.
- Conteúdo sólido, Inter, contraste por tokens, alvos de 44 px, transições curtas, vidro reservado à navegação. Três paletas iniciais; catálogo/editor/fundos continuam em personalização avançada. Emergência tem superfície própria, sem fundo personalizado.

## Parte 3: contratos e persistência

- `src/domain/product.ts`: `DailyOverview`, `DailyCheckinPatch`, `RoutineItem`, `RoutineLink`, `ActivityReference`, preferências de aparência, leitura derivada e reducers.
- `dailyCheckins[YYYY-MM-DD]` é a fonte principal de humor/energia/sono. Diário e `days` são fallback, nesta ordem. `saveDiary` não replica mais humor/energia em `days`.
- `src/lib/routineOccurrences.ts`: ocorrência identificada por ID do lembrete + data original. Reagendamento guarda `movedTo`; uma ocorrência movida e uma normal no mesmo dia não se fundem.
- `src/context/routineJourney.ts`: seleção de execução local por UID. Salvar treino, refeição, pausa, diário ou check-in vincula a ocorrência correspondente, do destino e data corretos. Desfazer remove a marcação/vínculo da ocorrência, nunca outras sessões ou conteúdo do usuário.
- Sessões de treino são atualizadas/inseridas por ID, sem corte silencioso em 50. `date` representa conclusão; `startedAt` preserva o início. Duração continua em segundos no armazenamento; exportação converte para minutos.
- Novas refeições usam chave ISO local em `customMeals`. Adaptação lê também refeições anteriormente datadas dentro dos buckets semanais. Cardápios antigos sem data não são apresentados como consumo.
- Fila durável existente continua sendo utilizada. Mapas são alterados por campo; listas com IDs únicos são conciliadas por entidade e gravadas em transações. Alterações em ocorrências diferentes se combinam; exclusão explícita de entidade conhecida não remove IDs novos de outro dispositivo. Retry reutiliza o mesmo ID.
- Política de conflito: último campo gravado vence quando dois dispositivos editam o mesmo campo. Entidades remotamente excluídas não são recriadas por edição antiga. Listas legadas sem IDs únicos continuam atômicas; isso não é colaboração em tempo real nem garantia de merge de texto de diário.
- Treinos, editor de temas e relatórios não são carregados antecipadamente ao abrir Hoje. Biblioteca/áreas continuam em rotas lazy; exportações e editor avançado são carregados ao abrir.
- Diagnósticos agregados existentes não recebem texto de diário, medidas, refeições ou dados de conta. Autorização, preços, limites comerciais e backend de billing não foram alterados.

## Compatibilidade: não confundir com migração feita

Os esquemas 1 (documento principal) e 2 (`users/{uid}/records`) continuam suportados. Nenhuma conta foi migrada automaticamente. A única mudança nas regras nesta rodada libera `wellbeingPreferences` no preenchimento do próprio perfil não verificado; privilégios continuam server-owned.

O esquema 1 ainda possui os limites de segurança do Firestore: 200 treinos, mapas limitados e documento de 1 MiB. A remoção do corte em 50 não torna esse esquema ilimitado. Perfis grandes devem usar a migração existente para esquema 2, com backup, dry-run e rollback em `scripts/migrateUserRecords.ts`. Não aumentar limites nem descartar histórico silenciosamente. Não executar em produção sem escolha explícita de projeto/UID e autorização.

Hidratação antiga misturava litros e ml sem metadata. Não foi feita conversão por heurística: `hydration` e `hydrationGoal` antigos são preservados. Novas gravações usam `hydrationMl` e `hydrationGoalMl`; a interface mostra valores antigos como unidade não identificada, fora das novas médias. Reconciliação desses valores requer revisão humana ou migração aprovada. Clientes antigos não conhecem os campos novos; não manter versões antigas gravando durante rollout prolongado.

A chave antiga `fitness_pendingWorkoutSession` não tinha UID. Não foi apagada nem importada automaticamente para outra conta. Se necessário, recuperar manualmente a sessão após identificar seu proprietário.

## Verificação e aceite

Resultado final em 11/09/2026: `npm run check` terminou com código 0. TypeScript (incluindo perfil de segurança), 186 testes Vitest em 12 arquivos, auditorias de exercícios/catálogo, verificação de mojibake, consistência de versão e build web passaram. O comando `lint` do projeto é um alias de `tsc --noEmit`, não ESLint. Não foram executados E2E, Emulator, builds nativos ou fluxos de conta nesta rodada.

Testes de regressão novos cobrem prioridade de fontes, ausência versus zero, patch parcial, datas inválidas, refeições antigas, hidratação explícita, ocorrências reagendadas, conclusão vinculada, retry, preservação de mais de 50 sessões e concorrência por IDs. A CI existente inclui `npm run check`, funções, regras Firebase, E2E e builds mobile; os novos testes entram automaticamente em `npm test`. E2E foi adaptado aos novos seletores, mas não executado nesta rodada.

Aceite ainda necessário pelo mantenedor:

1. Conta real: login/cadastro Google/email, verificação, senha, cancelamento, desativação/exclusão e permissões. Nenhuma conta real foi acessada nesta rodada.
2. Aparência e jornadas: desktop/celular, teclado/leitor de tela, claro/escuro, temas avançados, criação/upload, offline/reload, pausas, treinos, diário e emergência offline.
3. Executar CI completa em branch de revisão antes de release, incluindo Emulator/E2E e Android/iOS. Não considerar builds nativos aprovados pelo build web.
4. Planejar a migração de perfis grandes e revisão das unidades antigas, se aplicável. Publicar regras e aplicativo juntos após aceite; rollback de interface usa o artefato anterior. Não há flag que restaure integralmente as telas antigas removidas na Parte 1.

Não declarar a aplicação “sem erros” com base apenas nos checks automatizados. Não retomar pedidos antigos de deploy sem novo comando.
