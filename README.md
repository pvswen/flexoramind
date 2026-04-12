# FlexoraMind - App Mobile

> Branch `app-mobile` · Aplicativo Android completo (React + Vite + Capacitor).

## Sobre esta branch

Esta branch contem o aplicativo principal do FlexoraMind, com foco em saude fisica e mental no mobile.

- Landing page: `landing-page`
- Indice do repositorio: `main`

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Capacitor (Android)
- Firebase (Auth + Firestore)

## Rodar localmente

```bash
npm install
npm run dev
```

## Android

```bash
npm run android:run
```

Outros comandos uteis:

```bash
npm run build
npm run android:sync
npm run android:apk:debug
```

## Mobile updater (OTA beta)

Arquivos de manifesto:

- `public/beta-update.json`
- `public/beta-update.example.json`

Base URL atual do updater/download:

- `https://flexoramind.web.app`

## Qualidade e manutencao

Ultima manutencao tecnica (2026-04-12):

- Correcao de caracteres quebrados em telas da landing interna
- Otimizacao de listeners de scroll/inatividade
- Menor custo de re-render em rotinas de notificacao
- Validacao de QA com `npm run lint` e `npm run build`

## Estrutura principal

```text
src/
  pages/
  components/
  context/
  hooks/
  services/
  data/
android/
public/
```

---

Desenvolvido por Pedro Vinicius