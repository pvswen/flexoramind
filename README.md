# ZenFit — App Mobile

> Branch `app-mobile` · Aplicativo Android completo (React + Vite + Capacitor).

<div align="center">
  <img src="src/assets/logo.svg" width="100" height="100" alt="ZenFit Logo">
</div>

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=white)](https://firebase.google.com/)

---

## Sobre esta branch

Esta branch contém o **aplicativo principal do ZenFit** — um app de bem-estar que unifica corpo, mente e constância em um único fluxo mobile, empacotado para Android via Capacitor.

> O site de apresentação está na branch [`landing-page`](../../tree/landing-page).

---

## Módulos

| Módulo | Descrição |
|---|---|
| **Rotina** | Checklist diário com gamificação de XP e streak |
| **Treino** | Biblioteca de exercícios e registro de treinos |
| **Diário** | Registro de humor, gratidões e reflexões |
| **Saúde** | Peso, hidratação, IMC e suplementos |
| **Sono** | Qualidade e duração do sono com histórico |
| **Calendário** | Visão mensal com abas Calendário · Lembretes · Resumo |
| **Passos** | Rastreio de caminhada via sensor do aparelho |
| **XP / Streak** | Sistema de progressão e ranking por constância |
| **Configurações** | Perfil, aparência, notificações e segurança |

---

## Stack

- **Core**: React 19 + TypeScript
- **Build**: Vite
- **Estilo**: Tailwind CSS (tokens customizados: `gd`, `gm`, `gl`, `cr`, `cd`, `dk`)
- **Animações**: Motion (framer-motion v11)
- **Mobile**: Capacitor 6 (Android)
- **Backend / Auth**: Firebase (Firestore + Auth)
- **Áudio**: Howler.js

---

## Estrutura do projeto

```
src/
  pages/          # Páginas principais (Calendario, Config, Treino, Diario…)
  components/     # Componentes reutilizáveis (CardGlow, ShareModal, CheckinGrid…)
  context/        # AppContext (estado global + Firebase sync)
  hooks/          # Hooks customizados
  lib/            # Utilitários (cn, glassCardClass…)
  utils/          # haptic, formatters…
  data/           # MODULES, WORKOUTS, MOODS…
android/          # Projeto Android nativo (Capacitor)
```

---

## Como rodar localmente (web)

```bash
git clone -b app-mobile https://github.com/pvswen/zenfit-app.git
cd zenfit-app
npm install
npm run dev
```

---

## Como gerar o APK (Android)

```bash
npm run build
npx cap copy android
npx cap run android        # abre no Android Studio / dispositivo conectado
```

Para gerar o APK de release:

```bash
# Android Studio → Build → Generate Signed Bundle / APK
```

---

## Atualizações OTA (beta)

O arquivo `public/beta-update.json` expõe a versão atual para o banner de atualização interno do app. Para publicar uma nova versão beta, atualize `versionCode`, `version` e `apkUrl` nesse arquivo e faça o deploy no Firebase Hosting da branch `landing-page`.

---

<div align="center">
  <p>Desenvolvido por <a href="https://github.com/pvswen">Pedro Vinicius</a></p>
</div>
