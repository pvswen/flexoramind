# FlexoraMind - App Mobile

Site publicado: [flexoramind.vercel.app](https://flexoramind.vercel.app) · versão `0.55.1` · build `60`.

> Aplicativo completo de saúde física e mental — React + Vite + Capacitor.

[![Versão](https://img.shields.io/badge/version-0.55.1-blue)](https://github.com/pvswen/flexoramind/releases)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vitejs.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

---

## Sobre

Esta branch contém o código fonte completo do FlexoraMind, um aplicativo de saúde integrada com:

- **Treinos**: Planejamento e acompanhamento de exercícios
- **Nutrição**: Registro de refeições e controle calórico
- **Hidratação**: Tracking de consumo de água
- **Sono**: Monitoramento de horas e qualidade do sono
- **Meditação**: Exercícios de respiração guiada
- **Diário**: Registro de humor e reflexões
- **Metas**: Sistema de objetivos mensuráveis
- **Evolução**: Histórico e relatórios de corpo e mente, sem XP, níveis ou desafios ativos

### Reformulação — Partes 1, 2 e 3 (alterações locais, ainda não publicadas)

A navegação passa a ter quatro áreas: **Hoje**, **Minha rotina**, **Biblioteca** e **Evolução**. Minha rotina reúne Hoje/Semana/Calendário/Metas; Biblioteca organiza os recursos existentes e recolhe ferramentas avançadas. Perfil, Configurações, Aparência e Ajuda ficam no menu da conta. Emergência continua acessível sem login.

Os históricos e campos de recompensas antigos são preservados, mas não recebem novos pontos. Preços e limites Free/PRO não foram alterados. Jornadas integradas, ocorrências da rotina, aparência simplificada, salvamento por ID e sincronização estão documentados na [memória das Partes 2 e 3](REFORMULACAO_PARTES_2_3.md). Consulte também [o registro histórico da Parte 1](REFORMULACAO_PARTE_1.md). Aceite de conta, visual e plataformas nativas permanece manual; nenhuma migração de produção foi executada.

---

## Stack Tecnológica

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 19 + TypeScript 5.8 |
| Build | Vite 6 |
| Estilos | Tailwind CSS 4 |
| Animações | Motion |
| Backend | Firebase (Auth + Firestore + Storage + Functions) e Stripe |
| Mobile | Capacitor 8 (Android e projeto iOS) |
| Ícones | Lucide React |
| Gráficos | Recharts |

---

## Instalação

```bash
# Clone o repositório
git clone https://github.com/pvswen/flexoramind.git
cd flexoramind

# Certifique-se de estar na branch correta
git checkout main

# Instale as dependências
npm ci
npm ci --prefix functions
```

---

## Desenvolvimento

Requisitos: Node.js 22, Java 21 para os emuladores Firebase/Android e Android SDK 36 para compilar Android. iOS exige macOS/Xcode. A versão e o número de build têm origem em `package.json` (0.55.1 / 60); execute `npm run version:sync` depois de alterá-los.

Veja [MEMORIA_IA.md](MEMORIA_IA.md) para decisões técnicas, evidências de validação, implantação e pendências. Build aprovado não equivale a release homologado.

```bash
# Servidor de desenvolvimento
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview
```

---

## Android (Capacitor)

```bash
# Sincronizar e rodar no Android
npm run android:run

# Abrir no Android Studio
npm run android:open

# Sincronizar apenas
npm run android:sync

# Gerar APK debug
npm run android:apk:debug

# Gerar APK release
npm run android:apk:release

# Limpar build Android
npm run clean:android
```

---

## Qualidade de Código

```bash
# Type checking estrito (lint é um alias de tsc, não ESLint)
npm run typecheck
npm run lint

# Testes
npm run test
npm run test:watch

# Regras e lifecycle em projeto demo, sem usar produção (Java 21)
npm run test:firebase

# Navegador: instale o Chromium antes da primeira execução
npx playwright install chromium
npm run test:e2e

# Gate completo de frontend e auditorias
npm run check

# Auditoria de exercícios
npm run audit:exercises
npm run audit:exercise-catalog

# Corrigir encoding
npm run fix:mojibake
npm run check:mojibake

# Build de exercícios
npm run build:exercises
```

---

## Estrutura do Projeto

```
src/
├── pages/              # Telas principais do app
│   ├── Dashboard.tsx
│   ├── Treinos/
│   ├── Saude/
│   │   ├── index.tsx
│   │   ├── SaudeCheckin.tsx
│   │   ├── SaudeMetricas.tsx
│   │   └── SaudeSuplementos.tsx
│   ├── Perfil.tsx
│   ├── Config.tsx
│   ├── Metas.tsx
│   ├── Onboarding.tsx
│   └── ...
├── components/         # Componentes reutilizáveis
│   ├── SearchBar.tsx
│   ├── Toast.tsx
│   ├── DatePicker.tsx
│   └── ...
├── context/            # Contextos React
│   ├── AppContext.tsx
│   ├── SoundContext.tsx
│   └── TimerContext.tsx
├── hooks/              # Custom hooks
│   ├── useSound.ts
│   ├── useMediaQuery.ts
│   └── ...
├── services/           # Serviços e APIs
│   ├── notificationService.ts
│   ├── exerciseCatalog.ts
│   └── ...
├── data/               # Dados estáticos
│   ├── exercises.ts
│   ├── themes.ts
│   └── core/
├── billing/            # Sistema de assinatura
│   ├── BillingContext.tsx
│   ├── UpgradeModal.tsx
│   └── entitlements.ts
├── utils/              # Utilitários
│   ├── haptic.ts
│   └── ...
└── lib/                # Bibliotecas internas
    └── utils.ts

android/                # Projeto Android (Capacitor)
ios/                    # Projeto iOS + Swift Package Manager (Capacitor)
public/                 # Assets estáticos
├── themes/             # Backgrounds de temas
├── data/               # JSONs de exercícios
└── manifest.webmanifest

scripts/                # Scripts de build/auditoria
functions/              # Firebase Functions
```

---

## Funcionalidades (v0.55.1)

### Sistema de Metas
- Templates: perda de peso, ganho muscular, sono, meditação
- Progresso visual com barras
- Limite: 3 metas (FREE) / Ilimitado (PRO)

### Notificações Inteligentes
- Interface única de permissão, início, restauração e teste
- Web Notifications/Service Worker e notificações locais nativas
- Agenda nativa de até 7 dias / 60 ocorrências, renovada ao abrir o app
- Web/PWA não promete lembretes com o aplicativo fechado: não há push de servidor

### Sistema de Temas
- 15+ temas visuais (light/dark)
- Criador de temas personalizados (PRO)
- Cores adaptáveis ao tema

### Gamificação
- Sistema de níveis e XP
- 50+ medalhas por conquistas
- Streaks diários com cálculo inteligente

### Checklist Diário
- Tarefas personalizadas
- XP por conclusão
- Sequência de dias

### Sistema de Assinatura
- Plano FREE vs PRO
- Gates de funcionalidades premium
- Upgrade modal integrado

---

## Configuração

### Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

### Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com)
2. Ative Authentication (Email/Password, Google)
3. Ative Firestore Database
4. Configure Storage, Functions e as regras de ambos os serviços (`firestore.rules`, `storage.rules`). O backend e as regras Storage utilizam o banco `(default)`.
5. O SDK Firebase Web continua responsável pelos dados e pela sessão. Configure Firebase nativo apenas para os plugins utilizados; autenticação Google nativa exige o registro da plataforma e suas credenciais.
6. Configure os parâmetros/segredos Stripe nas Functions e use a mesma origem pública em `APP_BASE_URL` e `VITE_APP_BASE_URL`. Nunca exponha segredos em variáveis `VITE_*`.

### iOS

O diretório `ios/` está gerado, mas a homologação em simulador/dispositivo continua pendente. Em macOS:

```bash
npm run ios:sync
npm run ios:configure
npm run ios:open
```

Para Google nativo, registre `com.flexoramind.life` no Firebase e forneça `ios/App/App/GoogleService-Info.plist` (ignorado pelo Git). `node scripts/configureIos.mjs --require-firebase` valida bundle e esquema de retorno. O build Release exige esse arquivo; Debug sem ele serve apenas à verificação de compilação. Configure a equipe/assinatura no Xcode. Permissões declaradas: localização durante o uso e movimento; a permissão de notificações é solicitada pelo plugin.

---

## Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `dev` | Servidor de desenvolvimento (porta 3000) |
| `build` | Build de produção |
| `preview` | Preview do build |
| `lint` | Type checking com TypeScript |
| `test` | Executa testes com Vitest |
| `test:watch` | Testes em modo watch |
| `android:run` | Build + sync + instala APK debug |
| `android:open` | Abre Android Studio |
| `android:sync` | Sincroniza Capacitor com Android |
| `android:apk:debug` | Gera APK debug |
| `android:apk:release` | Gera APK release |
| `clean` | Remove pasta dist |
| `clean:android` | Remove dist e android/app/build |
| `audit:exercises` | Audita conteúdo de exercícios |
| `audit:exercise-catalog` | Audita catálogo de exercícios |
| `build:exercises` | Build dos dados de exercícios |
| `fix:mojibake` | Corrige caracteres quebrados |
| `check:mojibake` | Verifica caracteres quebrados |

---

## Branches do Repositório

| Branch | Descrição |
|--------|-----------|
| `app-mobile` | Código fonte e base de desenvolvimento |
| `main` | Código integrado para publicação |

---

## Notas de Desenvolvimento

### Última Manutenção Técnica (2026-09-05)

Memória e evidências: [MEMORIA_IA.md](MEMORIA_IA.md). Credenciais, assinatura, publicação e homologação pelo mantenedor: [PENDENCIAS_MANUAIS.md](PENDENCIAS_MANUAIS.md).

- Privilégios somente por identidade confiável do servidor, sem exceção por nome
- Exclusão e desativação com autenticação recente, job durável e limpeza backend
- Fotos em Storage; datas locais; sincronização parcial com fila persistente e migração v2 opt-in
- Billing com lease, retry e política única de acesso; fundos de temas com regras PRO
- Android corrigido, projeto iOS criado e CI para web/Firebase/mobile
- Contexto dividido em módulos, TypeScript estrito, testes e diagnóstico sem conteúdo pessoal

### Padrões de Código

- Componentes funcionais com hooks
- Tailwind para estilos (evitar CSS modules)
- Motion para animações (configurações padronizadas)
- Context API para estado global
- Firebase para dados e auth
- TypeScript strict mode

---

## Licença

Proprietário — Desenvolvido por Pedro Vinicius

---

**Versão**: v0.55.1 | **Build**: 60 | **Última atualização**: Setembro 2026 | **Homologação iOS/Stripe real**: pendente
