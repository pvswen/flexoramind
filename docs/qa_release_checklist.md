# FlexoraMind - Checklist de Release

## Severidade

- P0: login, billing, perda de dados, exclusão de conta, Modo Crise inacessível.
- P1: crash em tela principal, sincronização Firestore, checkout/portal indisponível.
- P2: layout quebrado, acessibilidade, texto PT-BR, bloqueio Premium incorreto.
- P3: polimento visual, microcopy, animações e melhorias menores.

## Smoke tests obrigatórios

- Criar conta por e-mail e por Google.
- Concluir onboarding e voltar ao app sem perder estado.
- Salvar perfil com nome, data, medidas, foto e meta.
- Criar tema personalizado no Free até o limite e validar upsell.
- Criar treino personalizado no Free até o limite e validar upsell.
- Criar refeição personalizada no Free até o limite e validar upsell.
- Registrar check-in, sono, diário, hidratação e treino finalizado.
- Abrir Modo Crise sem assinatura e com rede offline.
- Abrir checkout sandbox e cancelar sem ativar Pro.
- Concluir checkout sandbox e validar ativação apenas via webhook/backend.
- Reenviar o mesmo webhook e confirmar idempotência em `billingEvents`.
- Cancelar assinatura e validar acesso Pro até `currentPeriodEnd`.
- Exportar relatório CSV/JSON como Pro e validar bloqueio contextual no Free.

## Segurança e dados

- Cliente não escreve em `users/{uid}/billing/current`, `users/{uid}/admin/*` nem `billingEvents/*`.
- Cliente não consegue definir `isPro`, `plan`, `subscription`, `customerId` ou `subscriptionId` no documento principal.
- Campos volumosos permanecem dentro dos limites definidos nas regras até a migração para subcoleções paginadas.
- Exclusão de conta remove o documento principal sem tentar escrever em caminhos privados bloqueados.
- Política de privacidade informa retenção, exportação, exclusão, notificações, localização e aviso de não substituição médica.
