# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/spec/v2.0.0.html).

## [0.50.0] - 2026-04-15 - app-mobile

### ⚡ Performance & Offline
- **ExerciseDB → Dataset Local Stático**: Substituída dependência da API RapidAPI (paga e online) por um dataset local embutido no bundle.
  - Busca de exercícios instantânea e 100% offline.
  - Redução drástica na latência ao pesquisar e adicionar exercícios.
  - Imagens de exercícios agora usam URLs diretas do ExerciseDB, eliminando downloads de blobs.
  - Download do dataset (~1324 exercícios) processado em tempo de build.

### 🔧 Melhorias Técnicas
- Removidas chaves de API RapidAPI (ExerciseDB) do projeto.
- Novo script de build para processar `exercises.csv` em `src/data/exercises.ts`.
- Novo `exerciseCatalog.ts` substituindo o antigo `exerciseDb.ts` com scoring local.
- Otimização do hook `useExerciseImage` para evitar caches desnecessários de ObjectURL.

### 📦 Arquivos Modificados
- `scripts/buildExerciseData.js` (novo)
- `src/data/exercises.ts` (novo)
- `src/services/exerciseCatalog.ts` (novo)
- `src/services/exerciseDb.ts` (deletado)
- `src/hooks/useExerciseImage.ts`
- `src/utils/exerciseImages.ts`
- `src/pages/Treinos/index.tsx`
- `.env`
- `src/vite-env.d.ts`
- `package.json`

## [0.49.0] - 2026-04-15 - app-mobile

### ✨ Novo
- **CrisisModePage**: Títulos simplificados e novas funcionalidades
  - Botão CVV destacado na seção de emergência
  - Safety Plan checklist para plano de segurança
  - Múltiplas técnicas de aterramento (5-4-3-2-1, gelo, relaxamento muscular)
  - Seletor de técnicas de respiração com múltiplas opções
  - Sistema de favoritos e afirmações personalizadas
- **SleepTracker**: Seletor de hora de dormir com input manual e auto-formatação
- **Hooks**: Novo `useReducedMotion` para acessibilidade e preferências de movimento

### 🎨 Aparência
- Removido título "Modo Crise" do header para design mais limpo
- Renomeado "Balanço de Sono" para "Pontuação Atual" no SleepTracker
- Interface mobile-first refinada em todo o CrisisModePage
- Melhorias em touch targets para acessibilidade

### ⚡ Performance
- **Animações otimizadas em todos os componentes principais**
  - `Config.tsx`: Overlays com `will-change-transform`, removidos inline styles
  - `CrisisModePage.tsx`: `AnimatePresence` com `mode="wait"` e `initial={false}`
  - `SleepTracker.tsx`: `CircularScore` memoizado, transições reduzidas para 0.8s
  - `Customizacao.tsx`: Durações reduzidas de 0.2s para 0.12s
  - `Sidebar.tsx`: Menu mobile com transições otimizadas
- **Tema do sistema**: Detecção e aplicação imediata na inicialização (evita flash de cores)

### 🔧 Melhorias Técnicas
- Scroll do body desabilitado quando menu mobile está aberto
- Removidos inline styles de `Config.tsx` (substituídos por classes Tailwind)
- Adicionado `will-change-transform` em elementos animados para GPU acceleration
- Memoização de componentes pesados (`CircularScore`, `ThemeAppIcon`)
- Corrigido lint error de acessibilidade em botões

### 🐛 Correções
- Corrigido ReferenceError de `currentBreathingTech` no CrisisModePage
- Tema "Sistema" agora aplica modo escuro/claro corretamente na inicialização
- Menu mobile agora previne scroll da página atrás do overlay
- **Android:** Google Maps API Key configurado em `local.properties` para mapa nativo
- **Android:** Permissão de notificações solicitada automaticamente na primeira inicialização (se usuário logado)

### ♿ Acessibilidade
- Adicionado `aria-label` em botões sem texto discernível
- Implementado suporte a `prefers-reduced-motion` via hook `useReducedMotion`
- Hook `useLowPowerDevice` para detectar dispositivos de entrada
- Otimizações de performance para dispositivos mais fracos

### 📦 Arquivos Modificados
- `src/pages/CrisisModePage/index.tsx`
- `src/components/SleepTracker.tsx`
- `src/pages/Config.tsx`
- `src/pages/Customizacao.tsx`
- `src/components/Sidebar.tsx`
- `src/components/ThemeController.tsx`
- `src/hooks/useReducedMotion.ts` (novo)

---
