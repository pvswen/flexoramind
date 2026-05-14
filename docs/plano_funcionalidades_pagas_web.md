# FlexoraMind: Plano de Implementacao das Funcionalidades Pagas para Web

Data: 14/05/2026

## 1. Objetivo

Estruturar a camada paga do FlexoraMind sem remover funcionalidades existentes, sem bloquear areas sensiveis e mantendo o app seguro para um modelo web-first.

O plano considera a arquitetura atual do projeto:

- Frontend em React + Vite.
- Firebase Auth, Firestore e Storage.
- Estado principal consolidado em `users/{uid}` via `AppContext`.
- Navegacao controlada por `activeTab` em `App.tsx`, sem React Router.
- Sem integracao atual de pagamentos, assinatura, checkout ou webhook.

## 2. Diagnostico da Aplicacao Atual

### 2.1 Pontos fortes

- O app ja entrega valor recorrente em treino, saude, refeicoes, diario, sono, checklist, XP, calendario, personalizacao e compartilhamento.
- O modelo de uso favorece retencao diaria: check-ins, historico, progresso, missoes e lembretes.
- Existe uma base clara para diferenciar Free e Pro sem precisar refazer o produto.
- A tela de customizacao ja sinaliza um caminho premium com temas "Premium" e "Funcao Paga em Breve".

### 2.2 Pontos de atencao

- O app salva quase todo o estado do usuario em um unico documento `users/{uid}`.
- As regras atuais permitem que o dono do documento atualize muitos campos do proprio estado.
- O campo `isDeveloper` existe no estado do usuario e nao deve ser usado como permissao confiavel para recursos pagos.
- Nao existe backend de billing.
- Nao existe `BillingContext`, `PremiumGate`, `UpgradeModal` ou modelo de entitlement.
- O item `desafios` aparece em `nav-items.ts`, mas nao esta renderizado no switch principal de `App.tsx`, o que indica risco de divergencia entre navegacao, busca e rotas.

## 3. Principios de Produto

1. Modo Crise nunca deve ser pago.
2. Recursos basicos de saude mental, respiracao, aterramento e apoio imediato devem permanecer gratuitos.
3. Usuarios que ja criaram dados acima de um limite gratuito nao devem perder acesso ou ter dados apagados.
4. O plano pago deve vender profundidade, personalizacao, conveniencia e relatorios, nao seguranca basica.
5. O paywall deve bloquear a criacao ou uso avancado, nao esconder todo o modulo.
6. O frontend pode melhorar UX, mas a permissao real precisa vir do backend.
7. Assinatura deve ficar separada do `AppState` principal para evitar sobrescrita por debounce.

## 4. Modelo Recomendado

### 4.1 Plano Free

Manter forte o suficiente para aquisicao, confianca e uso diario:

- Dashboard.
- Checklist e rotina basica.
- Treinos base.
- Refeicoes base.
- Check-ins de saude.
- Diario e humor.
- Meditacao basica.
- Modo Crise completo.
- Sono basico.
- XP, badges e missoes basicas.
- Temas essenciais.
- Compartilhamento basico.

### 4.2 Plano Pro

Recursos pagos de maior valor percebido:

- Temas premium.
- Temas personalizados ilimitados.
- Treinos personalizados ilimitados.
- Refeicoes personalizadas ilimitadas.
- Templates premium de compartilhamento.
- Remocao de marca d'agua nos cards.
- Relatorios avancados de treino, saude, sono, humor e consistencia.
- Historico expandido.
- Exportacao PDF/CSV.
- Lembretes avancados.
- Protocolos avancados de suplementos e rotina.
- Filtros e insights avancados na biblioteca de exercicios.

### 4.3 Recursos que nao devem ser monetizados diretamente

- Modo Crise.
- Ligacoes/contatos de emergencia.
- Tecnicas basicas de respiracao e aterramento.
- Excluir conta e apagar dados.
- Privacidade, ajuda e configuracoes essenciais.
- Autenticacao e acesso basico ao proprio historico.

## 5. Arquitetura de Billing

### 5.1 Provedor recomendado

Como o app sera focado na web, a recomendacao e usar Stripe Billing:

- Checkout Sessions para iniciar assinatura.
- Customer Portal para gerenciamento de assinatura.
- Webhooks para refletir eventos assincronos.
- Cloud Functions for Firebase como backend.
- Firestore como fonte lida pelo frontend para estado de assinatura.

### 5.2 Estrutura de dados sugerida

Nao adicionar `isPro`, `plan` ou `subscription` diretamente ao `AppState`.

Criar um documento server-owned:

```text
users/{uid}/billing/current
```

Campos sugeridos:

```ts
type BillingStatus =
  | 'none'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete';

type BillingPlan = 'free' | 'pro';

interface BillingSnapshot {
  plan: BillingPlan;
  status: BillingStatus;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  updatedAt: string;
}
```

O frontend pode ler esse documento, mas nao pode escrever nele.

### 5.3 Entitlements

Criar `src/billing/entitlements.ts`:

```ts
type Entitlements = {
  plan: 'free' | 'pro';
  maxCustomThemes: number;
  maxCustomWorkouts: number;
  maxCustomMealsPerDay: number;
  maxAdvancedReminders: number;
  maxSupplementProtocols: number;
  historyDays: number;
  premiumThemes: boolean;
  premiumShareTemplates: boolean;
  removeShareWatermark: boolean;
  advancedAnalytics: boolean;
  exportReports: boolean;
};
```

Exemplo inicial:

```ts
const FREE_ENTITLEMENTS = {
  plan: 'free',
  maxCustomThemes: 1,
  maxCustomWorkouts: 2,
  maxCustomMealsPerDay: 2,
  maxAdvancedReminders: 2,
  maxSupplementProtocols: 1,
  historyDays: 30,
  premiumThemes: false,
  premiumShareTemplates: false,
  removeShareWatermark: false,
  advancedAnalytics: false,
  exportReports: false,
};

const PRO_ENTITLEMENTS = {
  plan: 'pro',
  maxCustomThemes: Infinity,
  maxCustomWorkouts: Infinity,
  maxCustomMealsPerDay: Infinity,
  maxAdvancedReminders: Infinity,
  maxSupplementProtocols: Infinity,
  historyDays: Infinity,
  premiumThemes: true,
  premiumShareTemplates: true,
  removeShareWatermark: true,
  advancedAnalytics: true,
  exportReports: true,
};
```

## 6. Componentes Frontend Novos

### 6.1 BillingContext

Responsavel por:

- Ouvir `users/{uid}/billing/current`.
- Calcular entitlements.
- Expor `isPro`, `billingStatus`, `entitlements`, `openCheckout`, `openBillingPortal`.
- Lidar com loading e erros de billing sem travar o app.

### 6.2 PremiumGate

Responsavel por encapsular UI paga.

Modos:

- `soft`: mostra upsell, mas permite ver o conteudo.
- `block`: bloqueia acao ou painel.
- `limit`: bloqueia quando o usuario atinge limite gratuito.

Exemplo de uso:

```tsx
<PremiumGate feature="custom_themes" mode="limit" current={customThemes.length}>
  <button onClick={openCriador}>Criar tema</button>
</PremiumGate>
```

### 6.3 UpgradeModal

Modal unico para upsell:

- Beneficio especifico da acao.
- CTA para assinar.
- Link para comparar planos.
- Opcao de fechar sem perder contexto.

### 6.4 PlanPage ou secao em Config

Adicionar em Configuracoes:

- Plano atual.
- Status.
- Data de renovacao ou fim do periodo.
- Botao "Assinar Pro".
- Botao "Gerenciar assinatura".
- Lista curta de beneficios.

## 7. Backend Necessario

Criar pasta `functions/` e configurar Cloud Functions.

### 7.1 Funcoes

#### `createCheckoutSession`

Entrada:

- `priceId`.
- `successUrl`.
- `cancelUrl`.

Comportamento:

- Exige usuario autenticado.
- Cria ou reutiliza `stripeCustomerId`.
- Cria Stripe Checkout Session em modo `subscription`.
- Retorna URL do checkout.

#### `createBillingPortalSession`

Entrada:

- `returnUrl`.

Comportamento:

- Exige usuario autenticado.
- Busca `stripeCustomerId`.
- Cria sessao do Customer Portal.
- Retorna URL.

#### `stripeWebhook`

Eventos principais:

- `checkout.session.completed`.
- `customer.subscription.created`.
- `customer.subscription.updated`.
- `customer.subscription.deleted`.
- `invoice.paid`.
- `invoice.payment_failed`.

Comportamento:

- Verifica assinatura do webhook.
- Atualiza `users/{uid}/billing/current` com Admin SDK.
- Nunca depende do frontend para ativar Pro.

## 8. Regras de Seguranca

### 8.1 Firestore

Adicionar regra para billing:

```text
match /users/{userId}/billing/{docId} {
  allow read: if isOwner(userId);
  allow write: if false;
}
```

O Admin SDK das Cloud Functions ignora regras do Firestore, entao o backend consegue escrever.

### 8.2 Ajuste de permissoes sensiveis

Remover `isDeveloper` como campo client-writable ou migrar para:

- Firebase custom claims, ou
- documento server-owned, por exemplo `users/{uid}/admin/current`.

### 8.3 Evitar campos pagos no documento principal

Nao colocar estes campos em `users/{uid}`:

- `isPro`
- `plan`
- `subscription`
- `stripeCustomerId`
- `stripeSubscriptionId`
- `entitlements`

Motivo: o `AppContext` faz merges e escritas recorrentes do estado principal.

## 9. Gating por Area da Aplicacao

### 9.1 Customizacao

Arquivos principais:

- `src/pages/Customizacao.tsx`
- `src/components/CriadorTemas.tsx`

Free:

- Temas essenciais.
- 1 tema personalizado.

Pro:

- Temas premium.
- Temas personalizados ilimitados.
- Backgrounds e presets avancados.

Gate:

- Bloquear criacao de novo tema ao atingir limite.
- Permitir manter e usar temas ja existentes.

### 9.2 Treinos

Arquivo principal:

- `src/pages/Treinos/index.tsx`

Free:

- Treinos base.
- Ate 2 treinos personalizados.
- Historico recente.

Pro:

- Treinos personalizados ilimitados.
- Historico expandido.
- Analise de volume, frequencia, grupos musculares e evolucao.
- Exportacao de relatorio.

Gate:

- Bloquear nova criacao acima do limite.
- Manter treinos existentes visiveis.

### 9.3 Refeicoes

Arquivo principal:

- `src/pages/Refeicoes.tsx`

Free:

- Plano alimentar base.
- Ate 2 refeicoes personalizadas por dia.
- Lista de compras basica.

Pro:

- Refeicoes personalizadas ilimitadas.
- Macros avancados.
- Protocolos e templates adicionais.
- Exportacao de lista e plano.

Gate:

- Bloquear adicionar refeicao acima do limite gratuito.

### 9.4 Compartilhar

Arquivo principal:

- `src/pages/Compartilhar.tsx`

Free:

- Card basico.
- Formatos essenciais.
- Marca do app.

Pro:

- Templates premium.
- Sem marca d'agua.
- Mais formatos.
- Temas visuais especiais.

Gate:

- Deixar o canvas basico gratuito.
- Bloquear templates e export premium.

### 9.5 Saude, Sono e Mental

Arquivos principais:

- `src/pages/Saude/*`
- `src/components/SleepTracker.tsx`
- `src/pages/MentalPage`
- `src/pages/DiarioPage`
- `src/pages/MeditacaoPage`
- `src/pages/CrisisModePage`

Free:

- Check-ins basicos.
- Registro de sono.
- Diario.
- Meditacao basica.
- Modo Crise completo.

Pro:

- Tendencias de longo prazo.
- Correlacoes entre sono, humor, passos e treino.
- Relatorios.
- Tags avancadas no diario.
- Meditacoes premium, sem bloquear as basicas.

Gate:

- Bloquear paineis avancados, nao bloquear registro diario.
- Nao bloquear Modo Crise.

### 9.6 Configuracoes

Arquivo principal:

- `src/pages/Config.tsx`

Adicionar:

- Secao "Plano e assinatura".
- Acesso ao checkout.
- Acesso ao portal de cobranca.
- Estado de renovacao/cancelamento.

## 10. Registro Central de Features

Criar `src/features/registry.ts` para reduzir divergencias entre:

- `App.tsx`
- `Sidebar.tsx`
- `nav-items.ts`
- busca
- paywall
- badges/locks

Exemplo:

```ts
type FeatureDefinition = {
  id: string;
  label: string;
  tab?: string;
  minimumPlan: 'free' | 'pro';
  entitlement?: keyof Entitlements;
  freeLimit?: number;
  upsellTitle: string;
};
```

Isso tambem ajuda a corrigir a divergencia atual do item `desafios`.

## 11. Plano por Fases

### Fase 0 - Preparacao tecnica

Duracao estimada: 1 sprint.

Entregas:

- Criar `src/billing/entitlements.ts`.
- Criar tipos de billing.
- Criar feature registry.
- Mapear limites gratuitos definitivos.
- Adicionar testes unitarios dos entitlements.
- Revisar `isDeveloper`.

Criterio de aceite:

- O app calcula Free e Pro localmente com dados mockados.
- Nenhuma funcionalidade existente muda de comportamento.

### Fase 1 - Backend de assinatura

Duracao estimada: 1 a 2 sprints.

Entregas:

- Criar `functions/`.
- Instalar e configurar Stripe no backend.
- Criar `createCheckoutSession`.
- Criar `createBillingPortalSession`.
- Criar `stripeWebhook`.
- Criar regras Firestore de billing read-only.
- Configurar variaveis de ambiente.

Criterio de aceite:

- Assinatura teste no Stripe ativa o documento `users/{uid}/billing/current`.
- Cancelamento ou falha de pagamento atualiza status corretamente.
- Cliente nao consegue escrever no documento de billing.

### Fase 2 - UI de planos e paywall

Duracao estimada: 1 sprint.

Entregas:

- Criar `BillingContext`.
- Criar `PremiumGate`.
- Criar `UpgradeModal`.
- Adicionar secao "Plano e assinatura" em Config.
- Adicionar badges visuais de Pro em pontos premium.

Criterio de aceite:

- Usuario Free ve upsell contextual.
- Usuario Pro nao ve bloqueios indevidos.
- Loading de billing nao quebra o app.

### Fase 3 - MVP de recursos pagos

Duracao estimada: 2 sprints.

Entregas:

- Gate de temas personalizados.
- Gate de temas premium.
- Gate de treinos personalizados.
- Gate de refeicoes personalizadas.
- Gate de templates premium de compartilhamento.
- Watermark no compartilhamento Free.

Criterio de aceite:

- Free consegue usar o app normalmente dentro dos limites.
- Pro usa sem limites.
- Conteudo legado permanece acessivel.

### Fase 4 - Relatorios e exports

Duracao estimada: 2 a 3 sprints.

Entregas:

- Relatorio semanal de treino.
- Relatorio de saude/sono/humor.
- Exportacao PDF/CSV.
- Historico expandido para Pro.

Criterio de aceite:

- Relatorios aparecem apenas para Pro.
- Free recebe preview/teaser sem perder registros.

### Fase 5 - Hardening e lancamento

Duracao estimada: 1 sprint.

Entregas:

- Testes manuais de fluxo Stripe.
- Testes com webhook repetido.
- Testes de plano cancelado.
- Testes de pagamento falho.
- Testes de usuario legado.
- Copy final do paywall.
- Checklist de privacidade.

Criterio de aceite:

- Fluxo completo funciona em sandbox.
- Nenhum usuario perde dados.
- Modo Crise continua acessivel sem assinatura.

## 12. Variaveis de Ambiente

Frontend:

```text
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_STRIPE_PRICE_PRO_MONTHLY=
VITE_STRIPE_PRICE_PRO_YEARLY=
```

Backend:

```text
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_PRO_YEARLY=
APP_BASE_URL=
```

## 13. Checklist de QA

### Assinatura

- Usuario Free ve plano gratuito.
- Usuario inicia checkout.
- Checkout cancelado nao ativa Pro.
- Checkout concluido ativa Pro via webhook.
- Customer Portal abre para usuario Pro.
- Cancelamento no portal atualiza status.
- Pagamento falho muda status para `past_due`.
- Usuario `past_due` recebe grace period ou bloqueio conforme regra definida.

### Paywall

- Free atinge limite de temas e recebe upsell.
- Free atinge limite de treinos e recebe upsell.
- Free atinge limite de refeicoes e recebe upsell.
- Pro nao recebe bloqueio.
- Dados antigos acima do limite continuam visiveis.

### Seguranca

- Cliente nao escreve em `users/{uid}/billing/current`.
- Cliente nao consegue se tornar Pro alterando `users/{uid}`.
- `isDeveloper` nao controla assinatura.
- Webhook valida assinatura Stripe.

### Areas sensiveis

- Modo Crise abre sem assinatura.
- Respiracao e aterramento basicos abrem sem assinatura.
- Excluir conta funciona sem assinatura.
- Privacidade e ajuda continuam livres.

## 14. Riscos e Mitigacoes

### Risco: paywall agressivo reduzir confianca

Mitigacao:

- Manter core gratuito forte.
- Usar limites em acoes avancadas.
- Nao bloquear historico ja criado.

### Risco: permissao paga adulteravel pelo cliente

Mitigacao:

- Billing em documento separado read-only.
- Escrita via Cloud Functions/Admin SDK.
- Nao colocar assinatura no `AppState`.

### Risco: complexidade de migracao

Mitigacao:

- Primeiro MVP com gates client-side baseados em entitlements server-owned.
- Depois mover dados premium para subcolecoes se precisar de enforcement mais forte.

### Risco: divergencia de navegacao

Mitigacao:

- Criar feature registry central.
- Revisar `desafios` antes de adicionar locks/badges em navegacao.

## 15. Ordem Recomendada de Execucao

1. Definir limites Free/Pro finais.
2. Criar entitlements e registry.
3. Criar backend Stripe/Firebase.
4. Criar BillingContext.
5. Criar tela de plano em Config.
6. Criar PremiumGate e UpgradeModal.
7. Aplicar gates em Customizacao.
8. Aplicar gates em Treinos.
9. Aplicar gates em Refeicoes.
10. Aplicar gates em Compartilhar.
11. Criar relatorios Pro.
12. Rodar QA completo.
13. Publicar com Stripe em producao.

## 16. Criterios de Sucesso

- Conversao Free -> Pro mensuravel.
- Nenhuma regressao nas funcionalidades existentes.
- Modo Crise 100% acessivel.
- Billing nao pode ser alterado pelo cliente.
- Usuarios legados preservam dados.
- Paywall aparece no contexto certo.
- O app continua usavel e valioso no plano Free.

## 17. Referencias Oficiais

- Stripe Checkout Sessions: https://docs.stripe.com/payments/checkout-sessions
- Stripe Customer Portal: https://docs.stripe.com/billing/subscriptions/customer-portal
- Stripe webhooks para assinaturas: https://docs.stripe.com/billing/subscriptions/webhooks
- Firebase Callable Functions: https://firebase.google.com/docs/functions/callable
- Firestore Security Rules: https://firebase.google.com/docs/firestore/security/rules-conditions
