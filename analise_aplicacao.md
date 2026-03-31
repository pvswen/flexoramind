# Análise Técnica e Funcional: FitRoutine

Este documento fornece uma visão detalhada da estrutura, lógica e utilidade da aplicação **FitRoutine**, uma plataforma progressiva (PWA) focada na integração de saúde física e mental.

---

## 1. Visão Geral (O que é?)

O **FitRoutine** é um ecossistema de bem-estar projetado para ajudar usuários a cultivarem hábitos consistentes através de uma abordagem holística. Diferente de apps de treino comuns, ele divide a jornada em dois pilares principais: **Modo Físico** e **Modo Mental**, utilizando gamificação (XP e Níveis) para manter o engajamento a longo prazo.

---

## 2. Estrutura Tecnológica (Stack)

A aplicação utiliza as tecnologias mais modernas do ecossistema web para garantir performance e uma experiência fluída:
- **Frontend:** React 19 com Vite.
- **Estilização:** Tailwind CSS v4 (utilizando o novo engine de design system).
- **Animações:** Framer Motion (otimizado com aceleração por hardware/GPU).
- **Backend/Persistência:** Firebase Auth e Firestore para sincronização em nuvem.
- **Instalação:** Configurada como PWA (Progressive Web App).

---

## 3. Principais Funcionalidades

### 🧩 Gerenciamento de Hábitos (Checklist)
O coração da aplicação é um checklist diário segmentado por categorias:
- **Mentalidade:** Meditação, leitura e diário.
- **Alimentação:** Hidratação, consumo de proteínas e controle de ultraprocessados.
- **Sono:** Higiene do sono e metas de descanso.
- **Estresse & Rotina:** Exercícios de respiração e organização pessoal.

### 💪 Sistema de Treinos (Modo Físico)
- **Biblioteca de Exercícios:** Integração com banco de dados de exercícios com imagens e instruções.
- **Planos Customizados:** Opções para treinos em casa ou academia.
- **Métricas de Saúde:** Calculadora de IMC, TMB (Taxa Metabólica Basal) e TDEE.

### 🧘 Equilíbrio Mental (Modo Mental)
- **Diário de Reflexão:** Espaço para escrita terapêutica e registro de gratidão.
- **Meditação Guiada:** Timer dedicado para práticas de atenção plena.
- **Registro de Humor:** Acompanhamento emocional diário para identificar padrões de bem-estar.

### 🎮 Gamificação e Progresso
- **Sistema de XP:** Ganho de experiência ao completar tarefas e treinos.
- **Níveis Evolutivos:** Categorias que vão de "Iniciante" até "Lendário".
- **Missões:** Desafios específicos (ex: "5 dias seguidos") que concedem bônus de XP.

---

## 4. Lógica de Navegação e Estados

- **Aceleração por Modo:** O app alterna dinamicamente o tema e as funcionalidades disponíveis baseando-se no `appMode` (Físico ou Mental).
- **Sincronização em Nuvem:** Todos os dados (peso, progresso, treinos) são salvos de forma assíncrona no Firestore com *debouncing* para evitar excesso de requisições.
- **Offline First:** Graças ao PWA e à persistência local do Firestore, o usuário pode registrar atividades mesmo sem conexão, que serão sincronizadas posteriormente.

---

## 5. Experiência do Usuário (UX) e Animações

A aplicação prioriza o feedback visual imediato para reduzir a carga cognitiva:
- **Transições de Modo:** Ao alternar entre Físico e Mental, um overlay animado com ícones (`Biceps` e `Cérebro`) e cores temáticas ilustra a mudança, suavizando o carregamento de novos componentes.
- **Micro-interações:** Uso extensivo de *hover effects*, escalas e pulsações para indicar elementos clicáveis e ações concluídas.
- **Aceleração por Hardware:** Todas as transições críticas são executadas na GPU para manter 60fps mesmo em dispositivos móveis menos potentes.

---

## 6. Utilidade e Valor para o Usuário

O **FitRoutine** resolve o problema da fragmentação de dados de saúde. Em vez de usar um app para academia, outro para meditação e um terceiro para diário, o usuário centraliza sua **"Agenda de Vida"** em um único lugar.

**Benefícios Imediatos:**
1.  **Consistência:** Através do sistema de *streaks* (sequências) e lembretes de hidratação.
2.  **Consciência:** Visualização clara da evolução do peso e do humor ao longo de 30 dias.
3.  **Facilidade de Uso:** Interface premium focada em dispositivos móveis, otimizada para ser leve mesmo em aparelhos mais antigos.

---

> [!NOTE]
> A aplicação foi recentemente refatorada para remover todas as referências ao nome antigo ("Projeto 30D"), consolidando-se agora sob a marca única **FitRoutine**.
