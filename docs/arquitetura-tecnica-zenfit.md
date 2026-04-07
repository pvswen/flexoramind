# ZenFit — Documento Técnico da Aplicação

## 1) Visão geral

O ZenFit é uma aplicação **frontend-first** construída em **React + TypeScript**, empacotada para mobile com **Capacitor** (Android já configurado no repositório) e com backend em modelo **BaaS** usando **Firebase Authentication + Cloud Firestore**.

Atualmente, o app opera em dois contextos:
- Web (Vite)
- Mobile nativo via WebView (Capacitor), com integrações de sensores e mapa

## 2) Linguagens e formatos usados

- **TypeScript/TSX**: lógica principal do app (`src/`)
- **CSS + Tailwind CSS**: estilos e tema (`src/index.css`)
- **HTML**: entrada do app (`index.html`)
- **Gradle (Groovy)**: build Android (`android/app/build.gradle`)
- **XML**: manifesto/permissões Android (`android/app/src/main/AndroidManifest.xml`)
- **JSON**: configuração Firebase (`firebase-applet-config.json`)

## 3) Frameworks e bibliotecas principais

### Frontend
- **React 19**
- **Vite 6**
- **Tailwind CSS 4**
- **Motion (`motion/react`)** para animações e transições
- **Recharts** para gráficos
- **Lucide React** para ícones

### Mobile / runtime nativo
- **Capacitor 8** (`@capacitor/core`, `@capacitor/android`)
- Plugins em uso:
  - `@capacitor/geolocation`
  - `@capacitor/google-maps`
  - `@capacitor-firebase/authentication`

## 4) Backend e dados

## 4.1 Modelo de backend

A aplicação **não usa API REST própria** no backend dentro deste repositório.  
O backend operacional é fornecido por serviços gerenciados do Firebase:

- **Firebase Authentication**: login por e-mail/senha e Google
- **Cloud Firestore**: persistência de dados do usuário, check-ins, treinos, configurações etc.

## 4.2 Persistência e sincronização

- Firestore inicializado com cache local persistente:
  - `persistentLocalCache`
  - `persistentMultipleTabManager`
- Estratégia adicional de bootstrap local em `localStorage` para acelerar carregamento inicial.

## 4.3 Estrutura de dados (alto nível)

Coleções/subcoleções observadas:
- `users/{userId}`: dados públicos e operacionais do perfil
- `users/{userId}/private/data`: dados sensíveis (ex.: saúde/peso/hidratação)
- `workout_plans`: planos criados via `adminService`

## 4.4 Segurança

Controle de acesso por **Firestore Rules**:
- leitura/escrita vinculadas ao dono (`request.auth.uid == userId`)
- validações de forma e tipo para payload público/privado
- exigência de verificação de e-mail (com exceções previstas para fluxo de criação e login Google)

Arquivo de regras: `firestore.rules`.

## 5) APIs e SDKs utilizados

## 5.1 Autenticação

- **Firebase Auth Web SDK** (popup/redirect)
- **Capacitor Firebase Authentication** (fluxo nativo Google em Android/iOS)

## 5.2 Geolocalização e mapa

- **Capacitor Geolocation** (`watchPosition`, permissões, precisão)
- **Capacitor Google Maps** (mapa nativo no app)
- **Fallback automático** para **Google Maps JavaScript API** quando o mapa nativo degrada/falha
- Chaves utilizadas:
  - `GOOGLE_MAPS_API_KEY` no Android (manifest placeholder)
  - `VITE_GOOGLE_MAPS_API_KEY` para fallback web/iOS

## 5.3 Sensores e recursos do dispositivo

- **DeviceMotionEvent** para rastreador de passos (mobile)
- **Notification API** para lembretes locais no contexto web
- Controle de permissões de localização:
  - foreground e tentativa de background no Android (quando modo “continue” está ativo)

## 6) Configuração mobile (Android)

- **App ID / pacote**: `com.zenfit.life`
- Permissões declaradas:
  - `INTERNET`
  - `ACCESS_COARSE_LOCATION`
  - `ACCESS_FINE_LOCATION`
  - `ACCESS_BACKGROUND_LOCATION`
- Chave do Maps injetada no `AndroidManifest` via `manifestPlaceholders` no Gradle.

## 7) Build e execução

Scripts principais (`package.json`):
- `npm run dev` (web local)
- `npm run build` (build produção web)
- `npm run android:sync`
- `npm run android:run`
- `npm run android:apk:debug`
- `npm run android:apk:release`

## 8) Observações técnicas atuais

- O projeto está orientado a **mobile nativo via Capacitor** (PWA removido do fluxo principal).
- Há dependências instaladas que **não aparecem em uso ativo no código fonte atual** (ex.: `express`, `howler`, `html-to-image`, `react-easy-crop`), podendo ser candidatas a limpeza futura após validação funcional.

