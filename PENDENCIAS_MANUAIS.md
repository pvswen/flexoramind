# FlexoraMind — intervenção do mantenedor

Atualizado em 2026-09-05. Esta lista trata das dependências externas; o backlog técnico gradual continua em `MEMORIA_IA.md`.

## 1. Autenticação e escolha do ambiente Firebase

O Firebase CLI desta máquina não tem conta autenticada. O repositório GitHub e seus ambientes também não têm secrets. Faça login com a conta que administra o projeto e escolha explicitamente o projeto de staging antes de qualquer publicação de teste:

```powershell
npx firebase login
npx firebase projects:list
```

Preencha `.env` com a configuração Web do projeto, usando `.env.example`. Preencha `functions/.env.PROJECT_ID` com os parâmetros do backend, usando `functions/.env.example`. Não enviar segredos pelo chat ou adicioná-los ao Git. O banco deve ser `(default)`.

No Firebase Console, confirme Firestore, Storage, Authentication (e-mail/senha e Google), domínios autorizados e o plano de faturamento necessário às Functions/scheduler. Habilitar faturamento e aceitar termos são decisões do titular da conta.

## 2. Stripe Sandbox

No Sandbox da sua conta, selecione/crie os preços mensal e anual, configure o portal com cancelamento e obtenha os IDs e credenciais de teste. Preencha os mesmos Price IDs no frontend e nas Functions.

Cadastre o endpoint HTTPS da função `stripeWebhook` no mesmo Sandbox, com os eventos:

- `checkout.session.completed`
- `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
- `invoice.paid`, `invoice.payment_failed`

Use a URL efetiva exibida pelo deploy das Functions. Guarde os dois segredos no Secret Manager através do prompt do CLI:

```powershell
npx firebase functions:secrets:set STRIPE_SECRET_KEY --project PROJECT_ID
npx firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --project PROJECT_ID
```

Para preparar o endpoint antes do primeiro deploy, o Firebase publica o nome de função `stripeWebhook` na região padrão `us-central1`; confirme depois a URL retornada. Se alterar o segredo após o deploy, reimplante as funções que o utilizam. Referência: [configuração e segredos do Firebase](https://firebase.google.com/docs/functions/config-env).

Depois de fornecer a chave de teste localmente e `STRIPE_WEBHOOK_URL`, a inspeção automática já está preparada:

```powershell
node scripts/verifyStripeSandbox.mjs
```

Ela consulta preços, portal e eventos do endpoint sem criar cobranças ou clientes; recusa chaves live. Isso não substitui a homologação ponta a ponta: checkout com [meios de pagamento de teste do Stripe](https://docs.stripe.com/testing), atualização PRO, portal/cancelamento, falha de pagamento, reenvio de webhook e exclusão de uma conta descartável de staging com assinatura. Confirmar também que a assinatura inválida do webhook é recusada e que o retry não recria dados excluídos. Testes de emulador já cobrem as regras/jobs/leases; não utilizar clientes reais nesses cenários.

## 3. Configuração nativa e assinatura

Para iOS, registre `com.flexoramind.life` no projeto Firebase escolhido e salve o arquivo real em `ios/App/App/GoogleService-Info.plist`. No Mac, selecione sua equipe Apple e configure a assinatura/provisionamento. Para Android, confirme `android/app/google-services.json`, configure SHA-1/SHA-256 no Firebase e forneça seu keystore em `android/keystore.properties` ou pelas quatro variáveis aceitas no Gradle. Credenciais e identidade de publicação pertencem ao titular.

```powershell
node scripts/releasePreflight.mjs --project PROJECT_ID --ios --android
npm run android:sync
npm run ios:sync
node scripts/configureIos.mjs --require-firebase
```

O preflight valida apenas a configuração local; exige também os parâmetros de Functions correspondentes e não confirma a existência de segredos remotos. Use `--ios`/`--android` somente para as plataformas que irá publicar. A configuração iOS de QA em `tests/fixtures/` é fictícia, não serve para Google login ou publicação. Os APKs da CI apontam para emuladores e não devem ser distribuídos como produção.

Em hardware real, verificar Google login, foto, notificações após fechar o processo e retornar das configurações, passos/movimento, teclado/safe areas e PWA instalado no Safari. O smoke automático de inicialização nativa não certifica esses recursos.

## 4. Implantação e dados reais

Depois de configurar o ambiente e homologar a compatibilidade dos clientes, os comandos são:

```powershell
node scripts/releasePreflight.mjs --project PROJECT_ID
npm run check
npm --prefix functions test
npm run test:firebase
npm run test:e2e
npx firebase deploy --only functions,firestore:rules,storage --project PROJECT_ID
npm run build
npx firebase deploy --only hosting --project PROJECT_ID
```

Não executar comandos de build com `VITE_USE_FIREBASE_EMULATORS=true` no ambiente de release. Após o deploy, verificar logs/saúde do scheduler e autorização das regras Storage que consultam Firestore. Esses comandos não migram usuários. Atualizar clientes antigos de forma coordenada: as regras novas proíbem operações antes executadas diretamente pelo frontend.

Para migração real, o mantenedor precisa identificar o UID piloto, validar backup operacional e definir a janela de execução. O script existente já realiza dry-run, backup local e rollback; é necessário autenticar Application Default Credentials com acesso autorizado ao projeto antes de executá-lo:

```powershell
gcloud auth application-default login
npm run migrate:user -- --project PROJECT_ID --uid PILOT_UID
npm run migrate:user -- --project PROJECT_ID --uid PILOT_UID --apply
```

Não inserir `--apply` antes de revisar o dry-run e o backup. A migração não foi executada em produção nesta manutenção.

## 5. GitHub e aceite

A proteção de branches do repositório privado foi recusada pela API com HTTP 403: exige GitHub Pro no plano atual. Somente o titular pode decidir contratar o plano. Após habilitar o recurso, exigir os checks `web-firebase`, `android` e `ios` antes de integrar a branch `app-mobile` (e `main`, caso também passe a conter releases). Não tornar o repositório público para contornar essa limitação.

O código está integrado na branch `main`, na versão `v0.55.1`/build `60`. O PR de preparação foi encerrado após a integração direta. A publicação assinada continua dependendo da homologação de credenciais, billing e dispositivos. O arquivo `MEMORIA_IA.md` registra os resultados remotos finais.

## 6. Site e Firebase Hosting

O site ativo foi atualizado automaticamente pelo Vercel após o push da `main`: [flexoramind.vercel.app](https://flexoramind.vercel.app). A resposta HTTP 200 e o bundle publicado foram conferidos; o bundle contém a versão `0.55.1`. A validação funcional com conta real, billing, permissões nativas e dados de produção continua manual.

O Firebase Hosting não foi enviado porque a configuração Web de produção não está presente neste workspace e a CLI Firebase não está autenticada. Isso não impede o site Vercel atual. Se o projeto também precisar usar Firebase Hosting, o build local com `VITE_USE_FIREBASE_EMULATORS=true` é somente QA e não deve ser publicado. Depois de preencher o `.env` real e autenticar a conta correta, rode o preflight e publique:

```powershell
npx firebase login
node scripts/releasePreflight.mjs --project flexoramind
$env:VITE_USE_FIREBASE_EMULATORS='false'
npm run build
npx firebase deploy --only hosting --project flexoramind
```

Confirme no navegador o login, o projeto `flexoramind`, a URL pública, login, onboarding, sincronização, emergência offline e a página de changelog `v0.55.1`. Não copie a configuração do Android para substituir a configuração Web; o `appId` Web é próprio do aplicativo Web.

## 7. Plano de melhorias de 09/10/2026 (versão 0.57.0)

Estes passos dependem de console, conta ou aparelho e não podem ser feitos pelo código:

1. **Acesso total de testes.** O acesso total agora só liga com `VITE_TEMPORARY_FULL_ACCESS=true` no `.env`. O padrão é desligado, e o preflight recusa a opção ligada em produção. Ligue só em builds de teste.
2. **Verificação de email.** O app envia o link no cadastro e mostra o aviso "Confirme seu email". No Firebase Console, em Authentication › Templates, revise o modelo de "Verificação de endereço de email" em português e o domínio de ação.
3. **Entrar com a Apple (iOS).** Faça as três configurações:
    - No Firebase Console, ative o provedor Apple.
    - No Xcode, vá em App › Signing & Capabilities e adicione "Sign in with Apple".
    - No Apple Developer, ative o recurso no App ID `com.flexoramind.life`.
4. **App Check.** Siga a ordem abaixo:
    - Crie uma chave do reCAPTCHA Enterprise para o domínio do site e preencha `VITE_APP_CHECK_SITE_KEY`.
    - Acompanhe as métricas no console antes de exigir o App Check no Firestore e no Storage.
    - Nas funções, a exigência liga com `ENFORCE_APP_CHECK=true` em `functions/.env.<PROJETO>`. Ligue só quando os apps nativos também enviarem o token, porque eles precisam de Play Integrity e App Attest.
5. **Regras do Storage.** Publique as regras com `npx firebase deploy --only storage`. Elas passam a aceitar JPEG no fundo de tema personalizado, que é o formato usado como alternativa no Safari.
6. **Venda nos apps.** Nos apps nativos, o botão de assinar fica oculto e a venda acontece só pela web. Para vender dentro do app, é preciso integrar StoreKit e Play Billing (por exemplo, via RevenueCat).
7. **Funções.** Publique com `npm --prefix functions run deploy`, porque elas passaram a aceitar a opção de App Check.
