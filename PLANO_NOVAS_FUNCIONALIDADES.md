# Plano de Novas Funcionalidades - FlexoraMind
## Versão 1.0 - Roadmap de Implementação

---

## Visão Geral

Este plano detalha novas funcionalidades organizadas por:
- **Prioridade de implementação** (Alta → Média → Baixa)
- **Plano alvo** (FREE vs PRO)
- **Complexidade técnica**
- **Impacto no usuário**

---

## FASE 1: Consolidação e Melhorias Core (Prioridade ALTA)

### 1.1 Sistema de Metas e Objetivos
**Plano:** FREE (básico) + PRO (avançado)  
**Complexidade:** Média  
**Impacto:** Alto

#### FREE:
- Definir 3 metas simultâneas
- Tipos: Peso, Frequência de treino, Hidratação
- Progresso visual simples (barra)
- Lembretes semanais de revisão

#### PRO:
- Metas ilimitadas
- Metas SMART (específicas, mensuráveis, com prazo)
- Categorias: Físico, Mental, Nutricional, Sono
- Progresso detalhado com análise de tendência
- Metas compartilháveis (accountability)
- Templates de metas pré-definidos ("Perder 5kg em 3 meses", "Meditar 10min por dia")

**Arquivos afetados:**
- `src/pages/Metas.tsx` (nova página)
- `src/context/AppContext.tsx` (estado)
- `src/billing/entitlements.ts` (limites)

---

### 1.2 Integração com Apple Health / Google Fit
**Plano:** PRO  
**Complexidade:** Alta  
**Impacto:** Alto

#### Funcionalidades:
- Sincronização bidirecional de:
  - Passos diários
  - Batimento cardíaco (repouso e ativo)
  - Calorias queimadas
  - Sono (se disponível)
  - Peso (do Health para o app)
- Importação histórica (últimos 90 dias)
- Exportação de dados do app para Health

**Arquivos afetados:**
- `src/services/healthKit.ts` (novo)
- `src/services/googleFit.ts` (novo)
- `src/pages/Passos.tsx` (integração)
- `src/pages/Saude/index.tsx` (integração)

---

### 1.3 Sistema de Notificações Inteligentes
**Plano:** FREE (básico) + PRO (inteligente)  
**Complexidade:** Média  
**Impacto:** Médio-Alto

#### FREE:
- Lembretes em horários fixos
- Notificação de streak a perder (faltando 2h)

#### PRO:
- Notificações contextuais baseadas em padrões:
  - "Você costuma treinar às 18h. Hoje ainda não registrou."
  - "Seu sono foi curto ontem. Que tal uma meditação?"
- Notificações de progresso de metas (70%, 90%, concluído)
- Lembretes de reabastecimento de suplementos
- Notificações de "momento ideal" (analisado via ML simples)

**Arquivos afetados:**
- `src/services/notificationEngine.ts` (novo)
- `src/workers/notifications.ts` (novo)

---

## FASE 2: Comunidade e Engajamento (Prioridade ALTA)

### 2.1 Sistema de Grupos/Desafios Públicos
**Plano:** PRO  
**Complexidade:** Alta  
**Impacto:** Alto

#### Funcionalidades:
- Criar grupos privados (família, amigos, empresa)
- Desafios mensais com leaderboard:
  - "Quem mais medita em abril"
  - "Maior sequência de treinos"
- Sistema de "nudges" (toques amigáveis)
- Feed de conquistas do grupo (sem expor dados sensíveis)
- Compartilhamento de conquistas

**Arquivos afetados:**
- `src/pages/Grupos/` (nova pasta)
- `src/pages/Desafios.tsx` (expansão)
- Firebase: nova collection `groups`, `challenges`, `leaderboards`

---

### 2.2 Sistema de Mentoria/Coaching
**Plano:** PRO (assinatura adicional opcional)  
**Complexidade:** Muito Alta  
**Impacto:** Muito Alto

#### Funcionalidades:
- Profissionais (nutricionistas, personal trainers, psicólogos) podem:
  - Acessar dashboard de clientes (dados agregados, não individuais)
  - Criar planos personalizados
  - Enviar mensagens motivacionais
  - Ajustar metas remotamente
- Usuários podem:
  - Vincular-se a profissionais
  - Compartilhar progresso em tempo real
  - Receber feedback nos check-ins

**Arquivos afetados:**
- `src/pages/Coaching/` (nova pasta)
- `src/components/CoachDashboard.tsx` (novo)
- Firebase: collections `coaches`, `clients`, `sharedAccess`

---

## FASE 3: Inteligência e Automação (Prioridade MÉDIA)

### 3.1 Análise Local de Padrões (Sem AI Externa)
**Plano:** PRO  
**Complexidade:** Média  
**Impacto:** Alto

#### Funcionalidades (100% local, sem APIs pagas):
- Análise de correlações simples baseada em dados do usuário:
  - "Quando você dorme 8h, seus treinos têm 23% mais volume"
  - "Meditação está correlacionada com melhor humor na segunda"
- Detecção de padrões de comportamento:
  - "Você costuma pular treinos às quintas"
  - "Seu melhor desempenho é às segundas e quartas"
- Sugestões baseadas em regras simples (if-then):
  - Se sono < 6h → sugerir meditação
  - Se não treinou 3 dias → lembrete extra

**Arquivos afetados:**
- `src/services/patternAnalysis.ts` (novo - algoritmos locais)
- `src/pages/Insights.tsx` (nova página)

---

### 3.2 Banco de Dados de Alimentos Local
**Plano:** PRO  
**Complexidade:** Média  
**Impacto:** Alto

#### Funcionalidades (sem APIs de visão):
- Banco de dados com 1000+ alimentos comuns (brasileiros)
- Busca rápida por nome
- Cálculo automático de calorias/macros
- Histórico de alimentos frequentes
- Sugestões baseadas em histórico (local, não AI)
- Leitura de código de barras (se disponível no dispositivo)

**Arquivos afetados:**
- `src/data/foodDatabase.ts` (novo - JSON local)
- `src/components/FoodSearch.tsx` (novo)

---

## FASE 4: Gamificação Avançada (Prioridade MÉDIA)

### 4.1 Sistema de Conquistas (Badges) Expandido
**Plano:** FREE (básico) + PRO (avançado)  
**Complexidade:** Média  
**Impacto:** Médio

#### FREE (atual):
- Badges existentes por streak e milestones

#### PRO (novo):
- Categorias de badges:
  - Consistência (dias seguidos)
  - Força (volume total levantado)
  - Explorador (tipos de exercícios diferentes)
  - Mente (minutos de meditação)
  - Social (compartilhamentos)
- Níveis de badges (bronze, prata, ouro, platina)
- Badges secretos (achievements escondidos)
- Coleções temáticas ("Maratona de Verão", "Winter Warrior")

**Arquivos afetados:**
- `src/data/core/badges.tsx` (expansão)
- `src/pages/Badges.tsx` (nova página dedicada)

---

### 4.2 Sistema de Nível e Recompensas
**Plano:** Todos (diferentes velocidades)  
**Complexidade:** Média  
**Impacto:** Alto

#### Funcionalidades:
- Sistema de níveis 1-100 (expansão do atual 1-10)
- Recompensas a cada nível:
  - FREE: 1 tema a cada 5 níveis, badges exclusivos
  - PRO: Temas premium a cada 3 níveis, templates de compartilhamento, sons personalizados
- Season Pass sazonal (eventos de 30 dias com recompensas exclusivas)

---

## FASE 5: Análise e Relatórios (Prioridade MÉDIA)

### 5.1 Relatórios Avançados e Insights
**Plano:** PRO  
**Complexidade:** Média  
**Impacto:** Alto

#### Funcionalidades:
- Relatórios semanais/mensais/trimestrais por email
- Dashboard de correlações:
  - "Quando você dorme 8h, seus treinos têm 23% mais volume"
  - "Meditação está correlacionada com melhor humor na segunda"
- Comparativo com períodos anteriores
- Predições: "Se continuar nesse ritmo, você atingirá seu peso meta em 6 semanas"

**Arquivos afetados:**
- `src/pages/Relatorios.tsx` (nova página)
- `src/services/analyticsEngine.ts` (novo)

---

### 5.2 Exportação de Dados Avançada
**Plano:** PRO  
**Complexidade:** Baixa  
**Impacto:** Médio

#### Funcionalidades:
- Exportar dados em múltiplos formatos:
  - PDF (relatório visual)
  - CSV (dados brutos)
  - JSON (backup completo)
- Agendamento de exportações automáticas mensais
- Importação de dados de outros apps (MyFitnessPal, Strava, etc.)

---

## FASE 6: Experiência Premium (Prioridade BAIXA-MÉDIA)

### 6.1 Temas e Personalização PRO
**Plano:** PRO  
**Complexidade:** Baixa  
**Impacto:** Médio

#### Funcionalidades:
- Temas dinâmicos por hora do dia (amanhecer, dia, anoitecer, noite)
- Temas colaborativos (usuários podem criar e vender temas)
- Ícones de app personalizados (iOS)
- Widgets de home screen avançados (iOS/Android)

---

### 6.2 Modo Offline Avançado
**Plano:** PRO  
**Complexidade:** Média  
**Impacto:** Médio

#### Funcionalidades:
- Sincronização inteligente quando online
- Download de conteúdo para uso offline:
  - Vídeos de exercícios
  - Áudios de meditação
  - Planos de treino
- Uso completo do app sem internet por até 7 dias

---

## Estrutura de Planos Atualizada

### Plano FREE (Essencial)
**Objetivo:** Retenção e hábito

**Inclui:**
- Checklist diário completo
- Registro de treinos básico (biblioteca limitada)
- Diário de humor e energia
- Meditações guiadas (5 básicas)
- Sono simples (registro manual)
- Passos (só do celular)
- 3 metas simultâneas
- 1 tema personalizado
- 3 treinos personalizados
- Calendário e lembretes básicos
- Emergência completa
- Progresso (níveis 1-100)
- Badges básicos

**Limitações:**
- Sem relatórios exportáveis
- Sem integração com wearables
- Sem AI/assistente
- Sem grupos sociais

---

### Plano PRO (Evolução)
**Objetivo:** Profundidade e resultados

**Inclui tudo do FREE, mais:**
- **Treinos:** Biblioteca completa (800+ exercícios), séries personalizadas ilimitadas, timer avançado
- **Nutrição:** Scanner de alimentos, macros detalhados, planos alimentares ilimitados
- **Mente:** Meditações ilimitadas, diário avançado com insights
- **Sono:** Análise de qualidade, integração com wearables, protocolos avançados
- **Saúde:** Integração Apple Health/Google Fit, métricas ilimitadas
- **Metas:** Ilimitadas, templates SMART, tendências
- **Social:** Grupos privados, desafios, leaderboard
- **Inteligência:** Assistente AI, análises preditivas, notificações inteligentes
- **Relatórios:** Exportação PDF/CSV/JSON, insights automáticos, email semanal
- **Personalização:** Temas ilimitados, sem watermark no compartilhamento, widgets
- **Suporte:** Prioridade no atendimento

**Preço sugerido:** R$ 19,90/mês ou R$ 199/ano (2 meses grátis)

---

### Plano PRO+ com Coach (Transformação)
**Objetivo:** Acompanhamento profissional

**Inclui tudo do PRO, mais:**
- Acesso a profissionais certificados
- Planos personalizados por especialistas
- Consultas mensais por video
- Ajustes de metas semanais por coach
- Dashboard exclusivo para acompanhamento

**Preço sugerido:** R$ 99,90/mês (inclui PRO)

---

## Cronograma de Implementação Sugerido (Web-Only, Sem Custos de API)

### Mês 1-2: Fase 1 (Core) ✅ IMPLEMENTADO
1. ✅ Sistema de metas (FREE/PRO)
2. Notificações inteligentes (agendadas via Firebase Functions)
3. Melhorias de UX baseadas em feedback

### Mês 3-4: Fase 2 (Integração Web)
1. Apple Health / Google Fit (Web API - gratuito)
2. Banco de dados de alimentos local (JSON)
3. Backup/exportação CSV/JSON melhorado

### Mês 5-6: Fase 3 (Comunidade)
1. Sistema de grupos (Firestore)
2. Desafios públicos
3. Leaderboards

### Mês 7-8: Fase 4 (Análise Local)
1. Análise de padrões (algoritmos locais)
2. Detecção de correlações simples
3. Sugestões baseadas em regras

### Mês 9-10: Fase 5 (Relatórios Avançados)
1. Relatórios visuais ricos
2. Exportação PDF (client-side)
3. Dashboard de insights

### Mês 11-12: Polimento
1. Testes A/B de conversão
2. Otimização de performance
3. PWA avançado (offline completo)

---

## Métricas de Sucesso

### Retenção:
- D1: 60%+ (atual: ?)
- D7: 40%+
- D30: 25%+

### Conversão:
- Free → PRO: 3-5%
- Trial → Pago: 40%+

### Engajamento:
- Sessões/semana: 4+ (atual: ?)
- Tempo médio: 8+ min
- Streak médio: 14+ dias

---

## Notas Técnicas

### Infraestrutura necessária (sem custos de API):
- Firebase Functions (para notificações agendadas - incluído no plano Spark/Blaze)
- Firebase Firestore (banco de dados - gratuito até limites)
- Firebase Auth (autenticação - gratuito)
- Firebase Storage (opcional, para imagens)
- Integração com Web APIs gratuitas:
  - Apple Health (iOS Safari - gratuita)
  - Google Fit (Android Web - gratuita)
  - Web Notifications API (gratuita)
  - Service Workers (gratuito - para PWA)
- **Sem APIs pagas:**
  - Sem OpenAI/Anthropic
  - Sem Google Vision
  - Sem Algolia (usar busca local com Fuse.js)

### Custo estimado mensal:
- **Plano Spark (Firebase):** Gratuito (até 50k leituras/dia)
- **Se ultrapassar:** ~$25/mês (Blaze plan)
- **Sem custos de API de terceiros**

### Segurança:
- Dados de saúde criptografados (AES-256)
- Compliance LGPD/GDPR
- Autenticação 2FA para PRO (Firebase Auth)

---

**Documento criado:** 18 de Maio de 2026  
**Próxima revisão:** Após implementação da Fase 1
