# FlexoraMind — memória técnica da implementação

## Estado vigente — reversão em 2026-09-12

- Pedido: retornar à aplicação anterior à reformulação. Base restaurada: `dfd6d27c`, imediatamente anterior à primeira reformulação UI/UX (`d6d06a54`). Também foram desfeitos o vidro líquido (`6c8d3cbc`) e a reformulação integrada (`b41a5fc1`). As seções históricas abaixo não descrevem mais a interface vigente.
- Código, regras e testes retornaram à base auditada `0.55.1`/build 60. A única diferença em código frente à base é a nota de reversão em `src/pages/Changelog.tsx`. Badges, XP, missões, desafios e temas anteriores retornaram.
- Havia uma tentativa interrompida de reverter apenas o commit de documentação `dfd6d27c`, com conflito neste arquivo. A operação foi encerrada sem criar commit; a memória de HEAD foi preservada e o conflito removido. A alteração previamente preparada em `PENDENCIAS_MANUAIS.md` foi mantida.
- Recuperação: branch local `codex/backup-before-rollback-20260912` aponta para `b41a5fc1`. Cópias da memória conflitada, pendências, índice Git e metadados da reversão estão em `.runtime/rollback-20260912/` (ignorado pelo Git). Os arquivos exclusivos das reformulações foram retirados do checkout, mas continuam recuperáveis nesse commit, inclusive seus planos e testes.
- Nenhum commit, push, deploy, acesso a contas ou migração de produção executado nesta reversão. Alterações preparadas para revisão e commit pelo mantenedor.
- Atenção: dados e rascunhos criados com os novos contratos não foram convertidos de volta. O código antigo não interpreta necessariamente preferências, ocorrências ou hidratação em ml introduzidas na reformulação; validar com conta de teste antes de publicar, sem limpar dados reais.
- Validação desta reversão: `npm run check` passou (typecheck, 85 testes em 7 arquivos, auditorias de exercícios/catálogo, mojibake, versão e build web). Não executados E2E/Emulator, testes de conta ou builds nativos. `git diff --check` do rollback completo aponta espaços em branco já presentes na base restaurada; não foram alterados para manter o código idêntico à base. Não há arquivos em conflito. Frente a `dfd6d27c`, apenas changelogs, esta memória e a alteração local preservada em `PENDENCIAS_MANUAIS.md` diferem.

Atualização: 2026-09-05. Workspace: `E:\flexoramind`. Branch atual: `codex/finalize-audit`; base: `app-mobile`. As seções 16 em diante atualizam o estado da entrega inicial.

## 1. Pedido, escopo e estado da entrega

O usuário aprovou a implementação de um plano de auditoria/correções em sete fases: baseline/CI; segurança e exclusão de conta; dados/datas/fotos/sincronização; notificações; Android/iOS; billing/premium/Storage; tipagem e organização. Depois pediu para retomar e salvar a memória em Markdown para outra IA.

A implementação foi feita no workspace e posteriormente integrada na branch `main`. A versão de fechamento é **0.55.1**, com **buildNumber 60**. O site Vercel foi publicado automaticamente a partir da `main`; isso não equivale à homologação de pagamentos/dispositivos reais nem a um deploy do Firebase Hosting.

Há código e testes implementados para os principais riscos. A conclusão integral dos critérios originais ainda depende de macOS/Xcode, configuração Firebase nativa, Stripe de teste e testes em dispositivos. A decomposição das maiores telas e a eliminação de todos os `any` são graduais, não concluídas integralmente.

## 2. Evidências e limites da validação

| Gate | Resultado registrado |
| --- | --- |
| Instalação por lockfile | `npm ci` repetido com sucesso após os patches: 1.109 pacotes no frontend e 255 em Functions |
| TypeScript frontend | `strict: true`; typecheck geral e escopo adicional com `noUncheckedIndexedAccess` passaram |
| Lint | O repositório usa `tsc --noEmit` como lint, não ESLint; frontend/Functions passaram |
| Vitest frontend | 84 testes passaram, em 6 arquivos |
| Functions | Compilação e 5 testes unitários passaram |
| Firebase Emulator | 13 testes passaram, incluindo concorrência, lease expirado e fencing token de billing |
| Navegador | 12 testes passaram com Edge/Chromium headless em desktop e Pixel 7 |
| Web | Build Vite 6.4.3 aprovado; inclui precache de módulos e CSS |
| Android | `assembleDebug assembleRelease` repetido com sucesso com Java 21/SDK 36 (1 min 57 s, 626 tasks) |
| iOS | Projeto gerado/sincronizado e CI configurado; não compilado nem executado localmente em Windows |
| Conteúdo | 40 exercícios cobertos; catálogo: 873 entradas, 858 válidas para UI, 15 incompletas ignoradas |
| Encoding | Auditoria de mojibake passou |
| CI remota | Workflow criado, mas não enviado/executado no GitHub nesta sessão |

Os testes Firebase usam somente `demo-flexoramind`. Logs `PERMISSION_DENIED` são esperados nos casos de negação das regras. O build de QA usa `VITE_USE_FIREBASE_EMULATORS=true`; não distribuir esses binários como aplicativos conectados à produção.

## 3. Arquitetura e arquivos de referência

- `src/context/AppContext.tsx`: coordenação de perfil, Firestore, fila local e API pública existente. Foi reduzido a aproximadamente 700 linhas, ante cerca de 1.790.
- `src/context/appState.ts`: tipos e estado inicial; reexportados pelo contexto para preservar importações existentes.
- `src/context/useAuthIdentity.ts`: identidade Firebase e restauração da sessão.
- `src/context/profileCache.ts`: bootstrap local e hidratação dos dados.
- `src/context/reminders.ts`: normalização e ordenação dos lembretes.
- `src/context/healthActions.ts`, `checkinActions.ts`, `activityActions.ts`, `gamificationActions.ts`: ações por domínio.
- `src/services/cloudState.ts`, `statePatch.ts`, `userRecords.ts`: sincronização parcial, fila persistente e esquema v2.
- `src/utils/dateKey.ts`, `src/hooks/useLocalDateKey.ts`: contrato de dias locais e virada de dia.
- `src/services/accountLifecycle.ts`: cliente das operações destrutivas.
- `functions/src/accountLifecycle.ts`, `accountDeletionCore.ts`: jobs de exclusão/desativação, autenticação recente e limpeza.
- `functions/src/billingEvents.ts`, `billingPolicy.ts`, `index.ts`: leases, política de acesso, Stripe e callables.
- `src/services/profilePhoto.ts`, `src/hooks/useLegacyPhotoMigration.ts`: fotos novas e migração de Base64.
- `src/services/notificationService.ts`: interface única de notificações; `notifications/dailyReminderEngine.ts` mantém a lógica pura de planejamento.
- `src/services/diagnostics.ts`, `functions/src/diagnostics.ts`: diagnóstico agregado sem conteúdo pessoal.
- `.github/workflows/quality.yml`: gates de frontend, Functions, regras, E2E e plataformas.

Não voltar a centralizar regras de domínio no contexto nem a salvar o estado completo em cada alteração.

## 4. Segurança e privilégios

O fallback por nome “Pedro Vinicius” foi removido. O nome aparece legitimamente em testes de regressão e créditos, mas não concede acesso.

O contexto só reconhece `isDeveloper === true` de snapshot confirmado pelo servidor, sem cache e sem gravações locais pendentes. Não deriva privilégios de `state`, nome, bootstrap ou perfil editável. Billing também reconhece claims emitidas pelo servidor. O campo `role` do perfil deve permanecer `student`.

`writableUserDocument` remove campos server-owned, valores inválidos, funções/ícones React e URLs Base64. As regras impedem alterações de billing, admin, developer, desativação, exclusão e versão/bloqueio de migração. Exclusão direta de `users/{uid}` pelo cliente é proibida. Tombstones em `accountDeletionJobs/{uid}` impedem recriação/gravação durante e depois da exclusão.

Para conceder acesso de desenvolvedor/manual, usar exclusivamente Admin SDK/claims por um operador autorizado. Não adicionar exceções por nome, e-mail ou edição local do documento.

## 5. Exclusão e desativação de conta

Contrato:

1. Cliente exige sessão autenticada há no máximo cinco minutos; caso contrário orienta sair e entrar novamente. Atualizar o token não renova `auth_time`.
2. Backend valida novamente `auth_time` antes de criar o job ou alterar dados.
3. Job privado por UID registra status, tentativas, lease de dez minutos e timestamps.
4. Cancela assinaturas Stripe e remove o customer antes de apagar o vínculo de cobrança.
5. Remove arquivos de `users/{uid}/` e `profile-photos/{uid}.ext`, sem atingir UIDs vizinhos.
6. Remove subcoleções recursivamente, perfil, tickets de suporte e registro individual de rate limit.
7. Remove Auth por último; `auth/user-not-found` é sucesso idempotente.
8. Falhas deixam o job pendente para retry; a callable pode responder `pending` e o cliente encerra a sessão. O scheduler retoma jobs abandonados.

Falha de autenticação recente não inicia exclusão nem remove perfil/arquivos. Limpeza parcial pode ocorrer somente após a autorização da exclusão; retry é o mecanismo de conclusão, não rollback dos dados já apagados.

`deactivateAccount` aceita exatamente 30 dias. `scheduledDeletionDate` é processado de hora em hora. Um login posterior à desativação reativa antes do prazo; a mesma sessão não desfaz automaticamente a própria desativação. Migração bloqueada e exclusão não são executadas simultaneamente.

Os jobs/tombstones administrativos não são removidos ao concluir: são necessários à idempotência. Retenção e auditoria operacional desses metadados devem ser definidas antes da operação em escala.

## 6. Datas, fotos e migração

### Datas

`YYYY-MM-DD` representa o dia no fuso local do dispositivo do usuário. Instantes continuam em ISO/UTC. Usar `localDateKey`, `parseDateKey`, `addCalendarDays`, `calendarDayDifference` e `dateKeyFromTimestamp`.

O parser usa meio-dia local para evitar meias-noites inexistentes em transições de horário de verão. Diferença entre dias usa ordinais de calendário, não divisão do tempo decorrido por 24 horas. Calendário, saúde, passos, treinos, diário, metas e lembretes tiveram os pontos UTC identificados migrados. Testes incluem São Paulo, Nova York, Honolulu, UTC e transições históricas de DST.

O rollover de passos salva o dia anterior, restaura o novo dia e reinicia os sinais de detecção. O sensor atual é baseado no dispositivo/WebView; contagem com processo encerrado e movimento no iOS precisam de homologação real. Não foi criado um serviço nativo de pedômetro em background.

Não deslocar automaticamente registros históricos que possam ter sido salvos no dia UTC errado: não há informação suficiente para inferir o dia pretendido com segurança.

### Fotos

Fotos novas são validadas (JPEG/PNG/WebP), comprimidas até 512 px e até 1 MiB, enviadas para `profile-photos/{uid}.jpg`. O Firestore guarda a URL, não o Base64. Entrada limitada a 5 MiB. Onboarding não informa conclusão antes de persistir o perfil.

Fotos legadas em Base64 são migradas oportunisticamente quando o perfil é carregado. Falhas são informadas para o usuário selecionar outra foto. Não foi executada migração em lote de usuários reais. URLs de produção exigem HTTPS; o download HTTP do Storage Emulator não é uma justificativa para relaxar essa regra em produção.

### Esquemas de dados

- v1: documento atual, retrocompatível.
- v2: perfil/configurações no documento principal; mapas e históricos crescentes em `users/{uid}/records/{kind}~{key}` (codificação definida em `userRecords.ts`).
- Domínios: `days`, `diary`, `workouts`, `dailyCheckins`, `customMeals`, `hiddenSuggestions`, `supplementLogs`, `weightHistory`, `healthHistory`, `workoutHistory`.
- Histórico preserva ordenação e entradas com datas repetidas.
- Campos migrados ficam vazios no documento principal v2. Regras impedem clientes de voltar a preenchê-los.

Migração é **opt-in por UID**, nunca automática ao iniciar o app:

```bash
npm run migrate:user -- --project PROJECT_ID --uid USER_UID
npm run migrate:user -- --project PROJECT_ID --uid USER_UID --apply
npm run migrate:user -- --project PROJECT_ID --uid USER_UID --rollback
npm run migrate:user -- --project PROJECT_ID --uid USER_UID --rollback --apply
```

Primeiro comando é dry-run. `--apply` verifica concorrência, bloqueia gravações, relê os dados e grava backup exclusivo em `.runtime/migration-backups/` antes da conversão. Usa lotes de até 400. Rollback reconstrói o perfil a partir dos registros atuais, preservando dados novos, e mantém as cópias em subcoleções. Resultado maior que 900 kB é recusado para deixar margem ao limite do Firestore.

Se o processo morrer mantendo o bloqueio, investigar o backup/status antes de usar `--unlock --apply`. Não executar dois migradores para o mesmo UID. Não usar credenciais de produção por conveniência em testes. Um backup local não substitui o backup operacional do projeto.

## 7. Sincronização e conflitos

`CloudStateQueue` usa `localStorage` por UID (`flexoramind:sync:{uid}`), FIFO e retry de rede. Alterações são persistidas localmente após o commit React; gravações no Firestore usam patches/FieldPath. No replay, a fila consulta a versão atual no servidor, inclusive quando houve migração durante o período offline. O cache IndexedDB do Firebase continua ativo.

Snapshots remotos são combinados com patches locais pendentes, preservando campos não alterados pelo usuário. O status global diferencia salvamento, offline e erro; falha de quota local não é anunciada como salvamento durável.

Política atual: campos diferentes são mesclados; conflito no mesmo campo é last-write-wins pela ordem de aceitação no servidor. Arrays são atômicos e exclusões são explícitas. Dois incrementos concorrentes no mesmo contador não são somados como CRDT. `persistPublicState` confirma enfileiramento local, não confirmação definitiva da nuvem. Não mostrar esse retorno como garantia de upload concluído.

Limites remanescentes: o listener v2 ainda carrega todos os registros; paginação/janelas de histórico são a próxima etapa de performance. Conflitos extremos de exclusão/edição simultânea de um mesmo registro, limite da fila local e falhas prolongadas de permissão merecem mais testes e uma UI de resolução explícita.

## 8. Notificações, PWA e offline

Interface: `requestPermission`, `refreshPermission`, `start`, `stop`, `send`, `sendTest`. Restaura em reload, foco, mudança de visibilidade e concessão de permissão. Deduplicação por UID/chave é persistida somente após entrega bem-sucedida. Ícones válidos ficam centralizados.

Nativo: Local Notifications agenda os próximos sete dias, limitado às próximas 60 ocorrências para respeitar o teto do iOS. Só remove notificações pertencentes ao aplicativo. Reabrir o app renova a janela. Preferências de som/vibração e entrega em background precisam ser verificadas em hardware; não há servidor push.

Web/PWA: enquanto aberto, verifica lembretes periodicamente e usa Service Worker quando disponível. Não promete execução JavaScript em background com navegador fechado. Safari/PWA instalado no iOS continua pendente de validação.

`#/emergencia` abre apoio de emergência sem exigir login. O Vite gera `precache-manifest.json` com os assets do build e o Service Worker faz precache. Testes revelaram que `Vary: Origin` separava as requisições de precache das requisições de módulos/CSS; busca dos assets próprios usa `ignoreVary` para permitir reabertura offline. Cache é versionado por versão e build, e só remove caches com prefixo FlexoraMind.

Recursos externos (áudio, imagens de exercícios e fontes não incluídos no bundle) não têm garantia de cache offline. Nenhum conteúdo médico novo foi criado nesta manutenção.

## 9. Billing, temas e diagnóstico

- Stripe: `active`/`trialing` dão PRO. `past_due`, `incomplete`, `incomplete_expired`, `unpaid`, `paused` e `canceled` não dão PRO. Não há carência implícita.
- Cancelamento ao fim do período preserva acesso enquanto a assinatura permanece `active` no provedor.
- Webhook: `processing` tem lease de três minutos, tentativas e fencing token; execução HTTP limitada a dois minutos. Duplicata concluída recebe sucesso; evento em processamento recebe erro temporário para retry; lease expirado pode ser retomado.
- Gravação de billing verifica tombstone/perfil em transação para não recriar dados após exclusão.
- Customer Stripe usa chave de idempotência por UID. Dados de versões distintas do SDK para período e vínculo de invoice foram normalizados.
- URLs de checkout/portal só retornam à origem configurada em `APP_BASE_URL`. No nativo, `VITE_APP_BASE_URL` deve ser a URL pública HTTPS; o navegador nativo é aberto e o status é atualizado ao retornar.
- Fundos personalizados: escolha, compressão, upload, remoção e persistência conectados à UI. Storage exige PRO server-owned para gravar, mas permite remover o próprio fundo após cancelamento.

Monitoramento: `VITE_ERROR_REPORTING=true` é opt-in. Apenas categoria, fingerprint, versão, plataforma e instante são enviados. Não envia mensagens, stacks, URLs, conteúdo de saúde ou identificadores de perfil no payload. Backend autentica, limita frequência e agrega. O antigo log Firestore com e-mail/provider/dados de identidade foi removido. Os fluxos de suporte enviados voluntariamente pelo usuário são distintos dessa telemetria.

Não houve checkout real, cobrança, cancelamento de assinatura real ou teste com segredos Stripe nesta sessão. Testes de lease/política não substituem o teste ponta a ponta com Stripe Sandbox e assinatura verificada do webhook.

## 10. Android, iOS e versão

Android: removidas referências inexistentes de Google Maps e `GeneratedPluginRegistrant.java` do Flutter. Os plugins Capacitor foram sincronizados. GPS não é recurso obrigatório para instalação. Versão e build vêm de `package.json`. Release sem keystore gera compilação não assinada, não um artefato publicável.

iOS: `@capacitor/ios` e projeto SPM criados. `scripts/syncVersion.mjs` também normaliza barras dos caminhos SPM gerados no Windows. `scripts/configureIos.mjs` valida `GoogleService-Info.plist`, bundle `com.flexoramind.life` e esquema de retorno Google. Build phase copia a configuração; Release exige o arquivo, Debug sem ele só verifica compilação. Arquivo de configuração e assinatura não estão presentes.

```bash
npm run version:sync
npm run version:check
npm run android:sync
npm run ios:sync
node scripts/configureIos.mjs --require-firebase
```

Para iOS real: usar macOS/Xcode, registrar a plataforma no Firebase, fornecer o plist, configurar equipe/assinatura, compilar e executar em simulador/dispositivo. Verificar Google login, permissão/retorno de notificações, localização, movimento, teclado, safe areas e PWA Safari instalado.

## 11. Ambiente e comandos de reprodução

Recomendado: Node 22 (mesma major das Functions/CI), Java 21. Nesta máquina há Node 24.19.0 no runtime do Codex, npm 10.9.3 via cache do pnpm, Java 21 e SDK Android 36 instalados em `.runtime/` e ignorados. Nenhuma instalação de sistema foi substituída.

```bash
npm ci
npm ci --prefix functions
npm run typecheck
npm run lint
npm test
npm run check
npm --prefix functions run lint
npm --prefix functions test
npm run test:firebase
npx playwright install chromium
npm run test:e2e
```

Windows desta sessão (PowerShell):

```powershell
$env:PATH = 'C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin;' + $env:PATH
$env:JAVA_HOME = 'E:/flexoramind/.runtime/java/jdk-21.0.12.1+1'
$env:ANDROID_HOME = 'E:/flexoramind/.runtime/android-sdk'
$env:PATH = "$env:JAVA_HOME/bin;" + $env:PATH
$env:PLAYWRIGHT_CHANNEL = 'msedge'
node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --only auth,firestore,storage --project demo-flexoramind 'node --test --test-concurrency=1 tests/*.test.mjs'
```

O download do Chromium do Playwright falhou por timeouts nesta máquina; foi usado Edge instalado, via `PLAYWRIGHT_CHANNEL=msedge`. CI instala Chromium. Não executar duas instâncias de emuladores simultaneamente (8080/9099/9199). Testes E2E compilam e iniciam preview na porta 3000; não recompilar `dist` durante a execução deles.

Git local, quando fora do PATH: `C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/git/cmd/git.exe`, com `-c safe.directory=E:/flexoramind`. Não usar reset destrutivo para limpar este trabalho.

## 12. Testes existentes e adicionados

- Originais: `exerciseCatalog.test.ts`, `customWorkoutBuilder.test.tsx` (60 testes).
- `securityAndDates.test.ts`: isolamento de privilégios, saneamento, estados pagos/não pagos e fusos/DST.
- `notifications.test.ts`: permissão, reload/deduplicação, falha/retry, notificação de teste e limite da agenda.
- `dayRollover.test.tsx`: persistência do dia anterior e restauração do novo dia.
- `stateSync.test.ts`: merge, exclusões, paths inseguros e round-trip v1/v2.
- `functions/test/lifecycle.test.mjs`: autenticação recente, ordem/falha/retry, política/lease e origem do retorno.
- `tests/accountLifecycle.test.mjs`: Auth/Firestore/Storage reais em emulador, reautenticação expirada, exclusão idempotente, arquivos vizinhos, reativação e scheduler.
- `tests/firebase.rules.test.mjs`: autorização/negação, PRO, Base64, tamanho de arquivo, migração e bloqueio.
- `tests/migration.test.mjs`: dry-run, backup, aplicação e rollback preservando alterações posteriores.
- `tests/billingEvents.test.mjs`: concorrência de webhooks, lease abandonado, retry e token obsoleto.
- `e2e/app.spec.ts`: login correto/incorreto, cadastro sem foto, perfil sem concessão por nome, navegação, check-ins offline v1/v2, merge entre dispositivos, emergência offline em desktop/mobile.

Uma incompatibilidade encontrada no Auth Emulator rejeitava `photoURL: null` ao salvar perfil/cadastro sem foto. Esses fluxos agora omitem a propriedade quando não há foto para atualizar. O teste real do formulário de perfil passou após a correção.

## 13. Implantação e pendências — não pular

Ordem sugerida, mediante autorização específica do operador:

1. Revisar diff, lockfiles e executar CI em branch/PR; proteger release com gates obrigatórios no GitHub.
2. Configurar um ambiente de staging, secrets/params Functions, Storage e Firebase nativo. Backend/Storage usam banco `(default)`.
3. Validar backup/rollback e compatibilidade dos clientes. As regras novas bloqueiam exclusão direta e campos lifecycle antes escritos pelo cliente; coordenar atualização de clientes antigos.
4. Implantar Functions e regras compatíveis antes de disponibilizar o novo frontend/nativo. Validar permissões de integração Storage→Firestore e scheduler.
5. Executar Stripe Sandbox: checkout, portal, cancelamento, falha, assinatura do webhook, duplicata e reprocessamento; verificar também exclusão de conta com assinatura.
6. Homologar Android assinado, iOS compilado/executado e PWA Safari. Não publicar builds que apontam para emuladores.
7. Só então migrar um UID piloto com dry-run/backup e testar vários dispositivos; ampliar gradualmente.

Pendências que impedem declarar todos os critérios originais concluídos:

- Build/execução iOS e testes em dispositivo/Safari instalado.
- Credenciais/configuração reais de Firebase/Stripe, assinatura de release e homologação de pagamento.
- Smoke completo de cancelamento/conta na UI e integrações de Google login/foto, além dos testes de backend existentes.
- Testes de entrega nativa após processo encerrado, retorno das configurações e passos em background.
- Paginação/limites de histórico v2, conflitos extremos e testes prolongados da fila offline.
- Extração adicional das telas grandes (`Treinos`, `Calendario`, `Onboarding`, `Perfil`), redução dos `as any` remanescentes e expansão gradual de `noUncheckedIndexedAccess`.
- Conectar os alertas contextuais de metas/streak/dicas aos dados: os três controles legados de Config já existiam sem integração de dados. A interface unificada cobre os lembretes configurados, hidratação, suplementos, retorno e teste, não torna esses controles contextuais automaticamente funcionais.
- Revisão completa de acessibilidade/performance em dispositivos, não apenas os smoke tests existentes.
- Execução remota da CI e configuração de branch protection/release obrigatória pelo mantenedor.

## 14. Estado do repositório e preservação

O workspace estava limpo no início. As alterações desta manutenção permanecem para revisão, sem commit. Cerca de 280 entradas geradas de `.dart_tool`, `.firebase`, `.idea` e `android/.idea` foram retiradas do índice com `git rm --cached`; cópias locais foram preservadas. O Java registrant Flutter incompatível foi removido e é recuperável pelo histórico Git.

`.runtime/`, builds, relatórios, caches, emuladores, backups e configuração/segredos locais são ignorados. O `firebase-applet-config.json` legado também foi retirado do índice, mantendo a cópia local; o app lê a configuração Web das variáveis de ambiente. Dependências de plataforma/teste foram adicionadas com lockfiles; não executar `npm audit fix --force` ou atualizar a stack em lote para tentar limpar avisos.

### Auditoria de dependências

A checagem final encontrou vulnerabilidades transitivas adicionais. Foram atualizados somente pacotes identificados, dentro das faixas compatíveis existentes: Vite 6.4.3, websocket-driver 0.7.5, protobufjs 7.6.6, PostCSS 8.5.28, nanoid 3.3.18, browserslist 4.28.9, gRPC e dependências de ferramentas/rede. Firebase e Stripe não tiveram mudança de major. A vulnerabilidade crítica de websocket-driver e o bypass de caminhos Windows no servidor Vite têm correções publicadas pelos mantenedores: [WebSocket](https://github.com/faye/websocket-driver-node/security/advisories/GHSA-xv26-6w52-cph6), [Vite](https://github.com/vitejs/vite/security/advisories/GHSA-fx2h-pf6j-xcff).

Depois da resolução dos lockfiles, a árvore de produção do frontend ficou sem alertas altos/críticos (um baixo de esbuild). Functions ficou sem altos/críticos, mas conserva 11 alertas moderados na cadeia legada de dependências. A árvore completa do frontend, incluindo desenvolvimento, conserva 17 alertas (2 baixos, 14 moderados e 1 alto em sharp/libvips). A atualização de sharp 0.34 para 0.35 e a avaliação da cadeia firebase-admin/uuid foram deixadas como migrações explícitas, não forçadas. Não interpretar os gates como um audit totalmente limpo. O CI bloqueia altos/críticos de produção usando `npm audit --omit=dev --audit-level=high` nos dois projetos.

O servidor de desenvolvimento passou a escutar somente `127.0.0.1` por padrão. Para QA em rede local, expor a interface explicitamente e somente em uma rede confiável.

O npm 10 teve um erro interno `edgesOut` durante atualização seletiva do lockfile raiz; a operação foi concluída com npm 11. O lockfile continua no formato 3 e a instalação final é validada com `npm ci` do npm 10. Não apagar o lockfile para contornar esse problema.

Ao retomar: ler este documento, verificar `git status`, conferir as evidências da rodada final abaixo e atacar as pendências por risco. Não confundir código implementado com validação de produção concluída. Atualizar esta memória após mudanças relevantes.

## 15. Fechamento da rodada final

- **114 testes aprovados:** 84 frontend, 5 unitários de Functions, 13 Firebase Emulator e 12 cenários de navegador.
- Instalação final `npm ci` passou nos dois projetos após os patches de segurança. Build/lint de Functions passaram.
- Typecheck estrito e escopo `noUncheckedIndexedAccess`, auditorias de conteúdo/encoding e verificação de versão passaram.
- YAML da CI, XML do Info.plist e sintaxe do Service Worker verificados localmente. Isso não substitui execução remota da CI ou compilação Xcode.
- Web e Android debug/release aprovados; iOS sincronizado, mas compilação/execução pendentes pelas limitações descritas acima.
- O teste de cadastro mobile respeita a proteção de preenchimento mínimo de 2,5 segundos; ela não foi desativada para fazer o teste passar.
- A verificação de versão do lockfile foi ajustada para validar os valores sem rejeitar CRLF versus LF no Windows.
- Avisos Android remanescentes: `flatDir`, compatibilidade de XML das ferramentas SDK e APIs de Gradle depreciadas. Não impediram os builds; manter Gradle 8.14.3 até migração planejada.
- `git diff --check` passou. 281 arquivos foram retirados apenas do índice (280 artefatos gerados e o JSON Firebase legado); uma fonte Java Flutter incompatível foi removida. Recuperação por cópias locais/histórico Git, conforme a seção 14.
- README, changelog Markdown, notas exibidas no aplicativo e esta memória foram atualizados. O site Vercel foi publicado e verificado em HTTP 200 com o bundle `0.55.1`/build 60. Nenhuma conta real ou dado de produção foi apagado/migrado.

## 16. Continuação autorizada — fechamento das pendências externas

Em 2026-09-05 o usuário pediu concluir as pendências externas e deixar somente ações que exigem intervenção manual. Isso autoriza preparar commits/branch de revisão e executar a CI remota. As seções anteriores descrevem a primeira entrega; o estado desta continuação prevalece quando houver diferença.

Acesso ao GitHub confirmado por credencial já instalada: repositório privado `pvswen/flexoramind`, permissão de escrita/admin. Actions habilitado. Não há secrets no repositório nem nos ambientes Preview/Production. Firebase CLI tem zero contas autenticadas; não há credencial ADC local, `.env`, configuração iOS real ou keystore de release.

A API de proteção da branch main respondeu HTTP 403: o plano atual exige GitHub Pro para proteger esse repositório privado. Não tornar o repositório público como contorno. A escolha/contratação do plano cabe ao mantenedor.

CI ampliada para branches `codex/**`, timeout/cancelamento de execução substituída, artefatos Android de QA e builds iOS Debug/Release para simulador com teste de inicialização. A configuração Firebase iOS fictícia fica em `tests/fixtures/demo-GoogleService-Info.plist`; só pode ser instalada com `VITE_USE_FIREBASE_EMULATORS=true`, recusa sobrescrever configuração existente e não habilita Google login real.

Branch criada e enviada: `codex/finalize-audit`, partindo de `app-mobile` (`96358b15`). Commits de fechamento `1687c542`, `c381e9e6`, `5be1f273`, `60bc9252` e merge final `8e7d61ed`. A primeira CI remota [33982817442](https://github.com/pvswen/flexoramind/actions/runs/33982817442) passou em web/Firebase/E2E, Android Debug/Release e iOS Debug/Release (Xcode 26.6, simulador iPhone 17 Pro).

A inspeção visual do artefato iOS, porém, mostrou o app ainda em "Carregando". O teste inicial comprovava apenas processo vivo. O SDK Firebase Web inicializava proativamente um iframe de OAuth no iOS, atrasando a restauração mesmo sem usuário. O resolver de popup/redirect agora é exclusivo do navegador; o fluxo nativo continua usando credenciais do plugin Capacitor. `Onboarding` também não consulta redirect web no nativo. Há teste de regressão com o SDK real para sessão nativa deslogada. O smoke iOS foi reforçado com OCR via Vision para exigir a tela de entrada, recusando a tela de carregamento.

Preparação operacional: `PENDENCIAS_MANUAIS.md`, `functions/.env.example`, `scripts/releasePreflight.mjs` (configuração local e isolamento de segredos/projeto/preços; teste de sete cenários) e `scripts/verifyStripeSandbox.mjs` (consulta somente leitura de preços, portal e eventos do webhook; recusa chave live). A consulta Stripe real não foi executada sem a chave. Os scripts não substituem autenticação, backup, assinatura, homologação de pagamento e aceite de dispositivos.

O código foi integrado diretamente na `main` no commit `8e7d61ed`, preservando a aplicação completa e os arquivos nativos necessários. O PR de preparação foi encerrado após a integração.

Rodada após a correção: [CI 33983556236](https://github.com/pvswen/flexoramind/actions/runs/33983556236). Web/Firebase passou e Android passou; a etapa visual iOS falhou por timeout do compilador Swift OCR no runner, depois de os builds Debug/Release concluírem. O app foi integrado na `main` conforme solicitado para que a depuração continue pelo mantenedor. O commit final de documentação/publicação é `4f036b2a`. Na CI desse commit, [web/Firebase](https://github.com/pvswen/flexoramind/actions/runs/33984864821) e Android passaram; o iOS compilou Debug/Release, mas o smoke de abertura do simulador ficou preso e a execução foi cancelada para deixar a depuração ao mantenedor. O Vercel publicou `https://flexoramind.vercel.app`; o bundle de changelog servido contém `v0.55.1` e a nova descrição operacional. Firebase Hosting continua sem publicação por falta de configuração Web/CLI. A autorização não remove a exigência de backup/dry-run para dados reais nem substitui credenciais, assinatura e validação humana de pagamentos/dispositivos.

## 17. Reformulação UI/UX — rodada local de 2026-09-06

O usuário solicitou a execução do plano de reformulação. Esta rodada implementou a base visual e os fluxos de badges/temas no working tree, sem commit, push ou deploy. O plano completo permanece em `PLANO_REFORMULACAO_UI_UX.md`.

### Entregue

- Badges de conquista foram removidos da interface e da concessão: `BadgeToast`, catálogos de badge, títulos equipáveis, coleção de Perfil/Sobre/Desafios, ícones de badge na navegação e desbloqueios chamados por Treinos/Desafios.
- `activeBadge` e `unlockedBadges` continuam opcionais no estado e são preservados quando já existem. A UI nova não os grava nem os remove; isso evita que `diffState` produza `deleteField()` acidental.
- Feedback de evolução de nível tornou-se um aviso pequeno e não bloqueante. XP, níveis, missões, desafios e histórico foram mantidos.
- Navegação foi centralizada em `src/data/core/nav-items.ts`; Sidebar, dock mobile, Topbar e busca usam a mesma fonte. A página de emergência mantém um atalho independente.
- `src/components/ui`, `src/styles/interface.css` e `src/theme/appearance.ts` introduzem botões, superfícies, campos, diálogo, alertas, cabeçalho, tokens e resolução segura de aparência.
- `ThemeController` aplica modo, cores, contraste, fallback, safe URL e fundos sem herdar uma imagem privada para uma tela pública. A tela `Customizacao` virou Aparência com prévia isolada, aplicar/cancelar, seis temas essenciais e seção PRO.
- Editor de temas valida os dois modos, faz upload somente ao salvar, usa um identificador de objeto separado e agenda limpeza de fundo apenas depois da confirmação do servidor (`themeBackgroundCleanup.ts`).
- Diário ganhou `useLocalDraft`, isolado por UID e dia, com indicação de rascunho/sincronização e proteção contra sobrescrita durante alterações remotas.
- O compartilhamento não exibe mais o selo de dia; onboarding, carrossel e metas não prometem medalhas.

### Evidências desta rodada

- `npm run check`: passou com 152 testes Vitest, auditorias de exercícios/catálogo/mojibake, version check e build web.
- `npm run typecheck`: passou.
- `npm run test:e2e`: passou com 16 cenários em desktop e mobile via Firebase Emulator, incluindo aparência, cancelamento, aplicação, reload, legado de badges, navegação completa, offline e emergência.
- `git diff --check`: passou. O build gerou `dist`, que continua artefato local ignorado.

### Pendências antes de release

- O working tree ainda não foi commitado nem publicado. O package continua `0.55.1`/build 60; criar a próxima versão somente junto de revisão, commit e autorização de release.
- Ainda é necessária inspeção manual em Safari/PWA, VoiceOver/TalkBack, Android/iOS reais ou simuladores e revisão visual de participantes. E2E Chromium não substitui esses gates.
- Testar em projeto Firebase/Storage real, com conta FREE/PRO real e backup/dry-run antes de executar qualquer limpeza ou alteração de dados de produção.
- Revisar o diff inteiro, especialmente páginas grandes, antes de remover adaptadores ou aceitar a reformulação como release.

## 18. Refinamento de vidro líquido e temas — 2026-09-06

Contexto: a reformulação da seção 17 foi posteriormente commitada como `d6d06a54` e enviada para `main`; o Vercel publicou o site. Nesta nova rodada, o usuário solicitou animações, vidro líquido no padrão e correções de UX/UI, deixando a verificação funcional e visual para ele.

Implementação desta rodada:

- Superfícies compartilhadas e navegação usam `materialStyles` e o estilo global `interface.css`: reflexos estáticos, desfoque limitado, sombras suaves e fallback sólido sem suporte ou com transparência reduzida. `glassBlur` passa a controlar Sólido/Vidro suave/Vidro líquido de verdade.
- Transições curtas em botões, navegação, páginas e diálogos. `prefers-reduced-motion` e o perfil de animações continuam respeitados. O toggle atualiza `allAnimations` e `animationProfile`; a página não remonta ao alternar animações.
- `ThemeController` foi movido para o nível comum de App para atualizar também a aparência após logout. O fundo separa opacidade da imagem e iluminação ambiente.
- Corrigidos padding de cabeçalho/safe area, acesso às ações no dock, overflow que impedia sticky, indicador do menu Mais e posição do aviso de sincronização.
- A busca em diálogo usa resultados no fluxo do documento, mostra áreas antes de digitar e ignora acentos.
- `ThemePreview` é compartilhado por Aparência e editor; mostra os mesmos tokens, acabamento e opacidade do fundo. Imagens locais são object URLs revogadas ao trocar/desmontar.
- Aparência tem miniaturas, estado em uso versus prévia, painel lateral, barra de aplicar/cancelar e atalho de prévia mobile.
- Criador de temas tem seletores de cor e entrada textual, paletas iniciais, claro/escuro, prévia, formulário bloqueado durante envio, confirmação de descarte, mensagens de erro legíveis e verificação de conflito com tema atualizado externamente.
- A primeira paleta personalizada pode ser aplicada gratuitamente, alinhando o comportamento com `FREE_ENTITLEMENTS.maxCustomThemes = 1` e a comparação de planos existente. Temas PRO adicionais e upload/aplicação de fundos personalizados continuam premium. Dados antigos não foram migrados.
- Uploads concluídos mas abandonados em falha/cancelamento entram na fila de limpeza exata já existente, com conferência de referências no servidor.
- Changelog Markdown e página de novidades foram atualizados. Versão permanece `0.55.1`/build 60.

Validação: `npm run typecheck` e `npm run build` passaram nesta rodada, conforme combinado. Não atribuir os 152 testes unitários, 16 E2E e 13 testes Firebase da rodada anterior a estas alterações. Revisão visual, funcional e em dispositivos fica com o mantenedor. Nenhuma migração de dados foi executada.

Entrega solicitada em seguida pelo mantenedor: atualizar os changelogs e enviar todas estas alterações para `main`, sem acompanhar o Vercel. O commit de entrega usa a mensagem `feat: add liquid glass UI and improve theme editing`; inclui código, changelog Markdown, página de novidades e esta memória. Não implica publicação de Functions/regras Firebase nem criação de uma nova versão nativa.

## 19. Reformulação do produto — somente Parte 1 — 2026-09-07

Instrução vigente: implementar **apenas a primeira parte** e aguardar comando para a segunda e terceira. Não confundir esta entrega com a reformulação visual anterior ou com autorização para deploy. O checkout está em `main`, sem commit/push nesta tarefa, mantendo `0.55.1`/build 60.

Registro detalhado e limites: `REFORMULACAO_PARTE_1.md`.

Implementado:

- Quatro destinos compartilhados por sidebar e dock: Hoje (`dashboard`), Minha rotina (`checklist`), Biblioteca (`biblioteca`) e Evolução (`evolucao`). Rotina tem Hoje/Semana/Calendário/Metas; conta agrupa Perfil/Configurações/Aparência/Ajuda. Ajuda inclui Sobre/Novidades.
- `ProductAreas.tsx` cria Biblioteca, Evolução e visão semanal somente de leitura. Reutiliza páginas e relatórios existentes, não cria modelo novo de check-in/planejamento.
- Dashboard e Checklist simplificados. Recursos de treino, refeições, diário, check-in, pausas, sono, passos, água e ferramentas avançadas permanecem acessíveis.
- Aliases `xp` e `desafios` abrem Evolução. Hashes de rota são reconhecidos sem tratar a âncora de acessibilidade `#main-content` como uma rota.
- Removidas concessões de XP, ações de desafios/missões/escudos, aviso de nível, alerta de sequência e Pomodoro. Temporizadores de treino e autocuidado mantidos. `useGamificationActions` conserva o nome legado, mas só contém ações de metas/tutorial/revisão, sem recompensas.
- Removidos componentes não consumidos: XPPage, Desafios, DailyMissions, XpStreakSwitcher, HomeCarousel, ShareModal e ShareProgressCard. Recuperáveis no Git; não são dados de usuários.
- Relatórios e compartilhamento usam contagens de registros em vez de XP/níveis/streak. Saíram sugestão automática de doses e classificação geral de risco por IMC; registros manuais continuam.
- Removido editor antigo de atalhos que não tem efeito na navegação fixa; `settings.quickAccess` continua preservado. Ferramentas avançadas agora validam a subaba recebida para não abrir vazias após visitar históricos de outras áreas.
- README, CHANGELOG.md e a página Novidades documentam esta entrega como ainda não publicada.

Preservação: `xp`, `xpPhysical`, `xpMental`, `challenges`, `dailyMissions`, `streakShields`, `activeBadge` e `unlockedBadges` permanecem no estado/hidratação/sincronização. Não excluir esses campos nem executar migração como continuação implícita. Preços, limites e autorização Free/PRO não foram alterados. Não houve escrita em produção, alteração de regras, Functions, Stripe ou projetos nativos.

Validação nesta rodada: typecheck e 175 testes Vitest passaram; auditorias de exercícios/catálogo, mojibake, versão e build web passaram. A suíte E2E foi atualizada para usar as quatro áreas, menu da conta e busca, esperar o conteúdo lazy e conferir preservação de XP antigo/aliases. Resultado E2E final será registrado no fechamento abaixo.

Observações dos testes: o cadastro publicava nome antes do perfil completo; o teste agora aguarda altura/peso e demais campos em vez de ler imediatamente após o nome. O fluxo de autenticação não foi alterado. A espera de navegação usa um heading de conteúdo (Configurações utiliza h2), não apenas o contêiner da rota ou a suposição de h1 em todas as telas.

**Atualização em 11/09/2026:** as Partes 2 e 3 foram autorizadas e implementadas localmente após este registro histórico. Consulte `REFORMULACAO_PARTES_2_3.md` antes de continuar. Foram acrescentados check-in compartilhado, rotina por ocorrência e vínculo de atividade, jornadas simples, revisão de treino, gravação por ID sem corte em 50, novas datas/unidades explícitas e merge por entidade. Dados legados não foram migrados em produção; limites do esquema 1 e unidades antigas ainda exigem tratamento controlado. Conta, visual e plataformas nativas permanecem sob aceite do mantenedor. Nenhum commit/push/deploy nesta rodada. `npm run check` final passou: tipagem, 186 testes (12 arquivos), auditorias, mojibake, versão e build web. E2E/Emulator/nativos não executados nesta rodada.

## 20. Redesign "Duas metades" — rodada 1 (2026-10-09)

Plano aprovado em Claude Docs; progresso e próximos passos em `REDESIGN_PROGRESSO.md` (fonte de verdade para retomar).
Esta memória não descrevia os 4 commits de 12/09 (`2d24c1bd`, `d7dc799f`, `e7b7db90`, `c3455876`); a base do redesign é `c3455876`.
Entregue como alterações não commitadas: tokens, fontes locais, camada `src/styles/redesign-bridge.css`, anel no Início, marca de pilar,
Desafios no desktop, onboarding recolorido e prévia `tools/preview`. Typecheck, 103 testes e build passaram; E2E/Emulator não executados.

### 20.1 Rodada final (2026-10-09)

Telas: botão "Ajuda agora" no `Topbar` quando `getNavPillar(tab)==='mente'`; Emergência (`CrisisModePage`) sem `motion` na raiz e com `red-700`;
Início reordenado (anel e pilares primeiro); busca no topo da gaveta Mais; Diário com textarea maior; `:focus-visible` global em `index.css`.
Dados de UI: `PAGE_TITLES` em `nav-items.ts`; `LEGACY_BADGES`/`ALL_BADGES` em `data/core/badges.tsx` (ids antigos preservados);
`constants.tsx` reexporta `BADGES` (=ALL_BADGES) e `LEVELS`; `Sobre`/`Perfil` usam os `BADGES` de missão (precisam de `missionId`/`unlockAt`).
`themes.ts`: `bgImageLight`/`bgImageDark` por luminância; fundo continua opcional (`showThemeBackground`).
Correções: `BillingContext` → `createBillingPortalSession`; E2E de cadastro com os rótulos atuais.
Não feito (mudança estrutural com risco de fluxo, ficou para outra versão): treino em tela cheia, painel do dia na Agenda, linha do tempo em Refeições,
abas fixas em Saúde, botões fixos em Passos, Meditação em tela cheia, barra Pomodoro na Rotina, celebração de nível mais curta, limite de 50 no `workoutHistory`.
`TEMPORARY_TEST_FULL_ACCESS=true` mantido por decisão do usuário (12/09); o E2E "FlexoraMind Free" falha até ser desligado.
Validação na nuvem: typecheck, 103 testes, `npm run check` ok; E2E e aparelhos ficam com o usuário.

## 21. Plano de melhorias e correção de bugs — v0.57.0 / build 62 (2026-10-13)

Plano em Claude Docs: https://claude.ai/code/artifact/2d8acf1e-8883-4e0b-ad4c-f76750eb5fec. Progresso item a item em
`PLANO_MELHORIAS_PROGRESSO.md`; passos de console/conta em `PENDENCIAS_MANUAIS.md` §7. Entregue sem commit.

- **Dias:** `getJourneyDay` sem teto (dia 32, 33…); `journeyDayForDate`; `hooks/useJourneyDay` recalcula à meia-noite.
  Chaves 1–31 iguais às antigas, sem migração; dados já sobrescritos antes da correção não voltam.
- **Sync (`services/cloudState.ts`):** erros permanentes vão para `flexoramind:sync-failed:<uid>`; `sync-done` evita reenvio entre abas;
  `mergeHistoryList` mescla listas v1 com o servidor; Firestore com cache multiaba no navegador.
  AppContext não cria perfil a partir do cache (`fromCache`) e reaplica ações feitas antes do primeiro snapshot (`preloadBaselineRef`).
- **Email:** `sendEmailVerification` no cadastro + `components/EmailVerificationBanner` (`refreshEmailVerification` força token novo).
- **Limites:** `services/historyLimits.ts` (treinos 200, peso/medições 370 = regras v1). Logout limpa cache do Firestore e chaves locais.
- **Timers:** `TimerContext` por âncora de relógio, salvo em `flexoramind:timers`, um contexto por timer
  (`usePomodoro`, `useSelfCareTimer`, `useWorkoutTimer`; `useTimerContext` segue compatível). Avisos via `scheduleTimerAlert`.
  `context/StepsContext` (passos no app todo), `components/ActiveTimersBar`, `hooks/useFocusMode` (some a barra, tela acesa).
- **Conta:** `VITE_TEMPORARY_FULL_ACCESS` (padrão desligado), `IN_APP_PURCHASE_AVAILABLE` (sem compra no nativo),
  `canManageSubscription`, senha com reautenticação, Apple no iOS, App Check opcional (`functions/src/appCheck.ts`).
- **Telas:** `hooks/useModalDismiss` (pilha; voltar/Esc fecham o modal de cima), `components/AppDialog`, abas de Saúde sticky
  (contêineres com `overflow-x: clip` quando suportado), aba Refeições no painel do dia, diário paginado, nível fecha em 4 s.
- **Técnica:** `Treinos/parts.tsx` (tipos, constantes e componentes pequenos); removidos recharts, html-to-image,
  react-easy-crop, howler e express; `dotenv` só em devDependencies.
- **Não feito:** compra dentro do app (StoreKit/Play Billing), migração automática para o esquema v2, novas suítes de teste
  (o usuário pediu para não mexer em testes; só o mock de `useWorkoutTimer` foi acrescentado ao teste existente).
- Validação na nuvem: `npm run check` completo ok (typecheck, 103 testes, auditorias, mojibake, versão, build) e functions com tsc.
