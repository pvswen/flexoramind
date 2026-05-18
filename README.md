# FlexoraMind

> Aplicativo completo de saúde física e mental — treinos, nutrição, hidratação, sono, meditação, diário e metas em um só lugar.

[![Versão](https://img.shields.io/badge/version-0.55.0-blue)](https://github.com/pvswen/flexoramind/releases)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vitejs.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

---

## Sobre

O FlexoraMind é um aplicativo web/mobile de saúde integrada que combina:

- **Treinos**: Planejamento e acompanhamento de exercícios físicos
- **Nutrição**: Registro de refeições e controle calórico
- **Hidratação**: Lembretes e registro de consumo de água
- **Sono**: Tracking de horas de sono e qualidade do descanso
- **Meditação**: Exercícios de respiração guiada
- **Diário**: Registro de humor e reflexões diárias
- **Metas**: Sistema de objetivos mensuráveis com progresso visual
- **Gamificação**: Pontos XP, medalhas e streaks para motivação

---

## Branches

| Branch | Descrição | Status |
|--------|-----------|--------|
| `app-mobile` | Código fonte do aplicativo (React + Vite + Capacitor) | Ativo |
| `main` | Documentação e referência | Atualizado |

---

## Stack Tecnológica

- **Frontend**: React 19 + TypeScript 5.8
- **Build**: Vite 6
- **Estilos**: Tailwind CSS 4 + Motion
- **Backend**: Firebase (Auth + Firestore)
- **Mobile**: Capacitor 8 (Android)
- **Ícones**: Lucide React
- **Gráficos**: Recharts

---

## Desenvolvimento

O código fonte completo está na branch `app-mobile`:

```bash
# Clonar e acessar a branch de desenvolvimento
git clone https://github.com/pvswen/flexoramind.git
cd flexoramind
git checkout app-mobile

# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build de produção
npm run build
```

### Comandos Android (Capacitor)

```bash
# Rodar no Android
npm run android:run

# Gerar APK debug
npm run android:apk:debug

# Gerar APK release
npm run android:apk:release
```

---

## Estrutura do Projeto

```
src/
├── pages/           # Telas do aplicativo
│   ├── Dashboard.tsx
│   ├── Treinos/
│   ├── Saude/
│   ├── Perfil.tsx
│   └── ...
├── components/      # Componentes reutilizáveis
├── context/         # Contextos React (AppContext, etc)
├── hooks/           # Custom hooks
├── services/        # Serviços (Firebase, notificações)
├── data/            # Dados estáticos e catálogos
└── billing/         # Sistema de assinatura e gates
```

---

## Funcionalidades Principais (v0.55.0)

### Sistema de Metas
- Templates predefinidos (perda de peso, ganho muscular, sono, meditação)
- Progresso visual com barras
- 3 metas no plano FREE / ilimitado no PRO

### Notificações Inteligentes Web-only
- 100% web, sem APIs pagas
- Lembretes de metas, alertas de streak, dicas de saúde
- Web Notifications API

### Personalização
- 15+ temas visuais (light/dark)
- Criador de temas personalizados (PRO)
- Configurações de acessibilidade

### Gamificação
- Sistema de níveis e XP
- Medalhas por conquistas
- Streaks diários

---

## Scripts Úteis

```bash
# Lint e type checking
npm run lint

# Testes
npm run test

# Auditoria de exercícios
npm run audit:exercises

# Corrigir caracteres quebrados
npm run fix:mojibake
```

---

## Licença

Proprietário — Desenvolvido por Pedro Vinicius

---

**Última atualização**: Maio 2026 | **Versão atual**: v0.55.0
