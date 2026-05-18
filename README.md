# FlexoraMind - App Mobile

> Aplicativo completo de saúde física e mental — React + Vite + Capacitor.

[![Versão](https://img.shields.io/badge/version-0.55.0-blue)](https://github.com/pvswen/flexoramind/releases)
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
- **Gamificação**: XP, medalhas e streaks

---

## Stack Tecnológica

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 19 + TypeScript 5.8 |
| Build | Vite 6 |
| Estilos | Tailwind CSS 4 |
| Animações | Motion |
| Backend | Firebase (Auth + Firestore) |
| Mobile | Capacitor 8 (Android) |
| Ícones | Lucide React |
| Gráficos | Recharts |

---

## Instalação

```bash
# Clone o repositório
git clone https://github.com/pvswen/flexoramind.git
cd flexoramind

# Certifique-se de estar na branch correta
git checkout app-mobile

# Instale as dependências
npm install
```

---

## Desenvolvimento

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
# Type checking
npm run lint

# Testes
npm run test
npm run test:watch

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
public/                 # Assets estáticos
├── themes/             # Backgrounds de temas
├── data/               # JSONs de exercícios
└── manifest.webmanifest

scripts/                # Scripts de build/auditoria
functions/              # Firebase Functions
```

---

## Funcionalidades (v0.55.0)

### Sistema de Metas
- Templates: perda de peso, ganho muscular, sono, meditação
- Progresso visual com barras
- Limite: 3 metas (FREE) / Ilimitado (PRO)

### Notificações Inteligentes
- 100% web, sem APIs pagas
- Web Notifications API
- Lembretes de metas (80%), alertas de streak, dicas de saúde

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
4. Configure as regras de segurança (ver `firestore.rules`)
5. Baixe o `google-services.json` para `android/app/`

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
| `app-mobile` | Código fonte do aplicativo (ativa) |
| `main` | Documentação e referência |

---

## Notas de Desenvolvimento

### Última Manutenção Técnica (2026-05-18)

- Onboarding remodelado com copywriting persuasivo
- Mensagens de erro amigáveis e conversacionais
- Animações otimizadas (padronizadas, sem spring)
- Layout de Configurações em 2 colunas no desktop
- Notificações unificadas em lista única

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

**Versão atual**: v0.55.0 | **Última atualização**: Maio 2026
