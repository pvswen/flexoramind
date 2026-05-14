# FlexoraMind - App Web

> Aplicativo web principal do FlexoraMind (React + Vite).

## Sobre esta branch

Esta branch contem o aplicativo principal do FlexoraMind, com foco em saude fisica e mental na web.

- Landing page: `landing-page`
- Indice do repositorio: `main`

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Capacitor (compatibilidade Android existente)
- Firebase (Auth + Firestore)

## Rodar localmente

```bash
npm install
npm run dev
```

## Android (compatibilidade existente)

```bash
npm run android:run
```

Outros comandos uteis:

```bash
npm run build
npm run android:sync
npm run android:apk:debug
```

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
