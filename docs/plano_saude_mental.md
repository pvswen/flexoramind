# Plano de Evolucao da Secao de Saude Mental (FlexoraMind - 120 dias)

## 1. Objetivo
- Transformar a area mental de um painel de exercicios isolados em uma jornada continua de autocuidado, reflexao e acompanhamento.
- Aumentar recorrencia semanal, valor percebido do app e retencao dos usuarios que usam recursos emocionais.
- Criar base para monetizacao futura com trilhas guiadas, biblioteca premium e insights personalizados.

## 2. Estado atual
- A pagina `mental` ja oferece check-in de humor/energia, respiracao guiada, sessao de aterramento, pensamentos positivos, reenquadramento cognitivo, espaco de desapego, diario, gratidao e historico recente.
- Os dados mentais estao centralizados principalmente em `state.diary`, com `DiaryEntry { text, mood, energy, tags, wc, ts }`.
- O app ja usa XP mental (`xpMental`) e premios por acao, o que facilita gamificacao incremental.
- O codigo ja referencia `diario` e `meditacao` em partes da navegacao e do conteudo, mas hoje nao existem paginas dedicadas montadas no `App.tsx` para essas abas.

## 3. Oportunidades mais claras
- Separar fluxos profundos em paginas proprias para reduzir poluicao visual da aba `mental`.
- Melhorar continuidade entre "como estou" e "o que faco agora".
- Evoluir de registro solto para acompanhamento de padroes emocionais.
- Criar fluxos de apoio rapido para ansiedade, sobrecarga, crise leve e autoregulacao.
- Aproveitar melhor os sinais ja existentes do app, como sono, hidratacao, treinos, streak e XP.

## 4. Arquitetura recomendada de paginas

### 4.1 Pagina `mental` - Hub do dia
Funcao principal:
- ser a porta de entrada da jornada mental diaria.

Conteudo recomendado:
- check-in rapido de humor, energia e nivel de estresse.
- recomendacao automatica do "proximo melhor passo" com base no estado atual.
- atalhos para respiracao, diario, meditacao e plano de apoio.
- card de resumo com streak mental, XP mental e ultimo registro.
- CTA fixo de ajuda imediata com CVV e plano pessoal de apoio.

Beneficio:
- mantem a aba atual como painel rapido e reduz a necessidade de rolagem longa.

### 4.2 Pagina `diario` - Diario emocional completo
Funcao principal:
- virar a tela dedicada para reflexao, escrita e revisao emocional.

Funcionalidades recomendadas:
- modos de escrita: livre, gratidao, descarga emocional, reflexao guiada e revisao do dia.
- roda de emocoes ou selecao mais detalhada de sentimentos.
- campos opcionais para gatilhos, pensamentos, sintomas fisicos e resposta ao dia.
- timeline com busca, filtros por tag, humor, periodo e intensidade emocional.
- resumo semanal com perguntas de fechamento.
- favoritos ou entradas marcadas como importantes.

Beneficio:
- aprofunda o que hoje esta comprimido dentro da aba `mental`.

### 4.3 Pagina `meditacao` - Respiracao e meditacoes guiadas
Funcao principal:
- reunir todas as praticas de autoregulacao em um lugar unico.

Funcionalidades recomendadas:
- biblioteca por objetivo: ansiedade, foco, sono, recuperacao emocional, pausas rapidas.
- sessoes curtas de 1, 3, 5 e 10 minutos.
- modos com audio, texto guiado e silencioso.
- favoritos, historico de praticas e sequencias recomendadas.
- programas prontos: "acalmando em 2 minutos", "voltar ao foco", "desligar antes de dormir".

Beneficio:
- organiza recursos ja existentes e abre espaco para conteudo premium depois.

### 4.4 Pagina interna `apoio` - SOS emocional e plano de seguranca
Funcao principal:
- oferecer um fluxo simples para momentos de sobrecarga.

Funcionalidades recomendadas:
- botao SOS com fluxo em 3 passos: respirar, aterrar, contatar apoio.
- plano pessoal com contatos de confianca, frases de ancoragem e tecnicas favoritas.
- kit de enfrentamento com exercicios salvos pelo usuario.
- gatilho automatico para sugerir apoio quando houver queda recorrente de humor.

Beneficio:
- aumenta utilidade pratica do produto nos momentos mais criticos.

Observacao:
- esta pagina pode comecar como subpagina dentro de `mental` para nao inflar a navegacao principal.

### 4.5 Pagina interna `insights` - Progresso e padroes mentais
Funcao principal:
- transformar registros em entendimento acionavel.

Funcionalidades recomendadas:
- grafico de humor, energia e estresse por semana e mes.
- correlacao simples com sono, hidratacao, exercicio e checklist.
- detectores de padrao: "nos dias com treino voce relata energia maior".
- score de consistencia mental e metas semanais leves.
- resumo automatico com pontos de atencao e pequenas vitorias.

Beneficio:
- aumenta percepcao de progresso e cria loops de retorno ao app.

## 5. Novas funcionalidades priorizadas

## Fase 1 (0-30 dias) - Base e quick wins
- Separar a experiencia atual em tres destinos claros: `mental`, `diario` e `meditacao`.
- Corrigir a navegacao que ja aponta para `diario` e `meditacao`, mas ainda nao possui paginas dedicadas ativas.
- Expandir o check-in com estresse e sugestao de pratica logo apos salvar.
- Evoluir o diario com prompts por objetivo e filtros basicos no historico.
- Criar cards de recomendacao no hub mental: "respire agora", "escreva por 2 min", "faca uma pausa guiada".

Impacto esperado:
- melhora usabilidade imediata e resolve uma inconsistencia de navegacao ja existente.

## Fase 2 (31-75 dias) - Continuidade e apoio real
- Lancar fluxo SOS emocional com plano pessoal de apoio.
- Adicionar biblioteca inicial de meditacoes/respiracoes por objetivo.
- Criar resumo semanal mental com tendencias e pequenos alertas de queda.
- Salvar praticas favoritas e sequencias recentes.
- Introduzir lembretes contextuais leves para check-in e pausa mental.

Impacto esperado:
- maior recorrencia semanal e mais valor pratico no dia a dia.

## Fase 3 (76-120 dias) - Personalizacao e monetizacao
- Implementar pagina de insights com correlacoes entre humor, sono, agua e treinos.
- Criar trilhas tematicas: ansiedade, foco, autoestima, descanso e recomeço.
- Liberar conteudo premium: series guiadas, meditacoes exclusivas e relatorios mais completos.
- Criar revisao mensal com progresso emocional e metas sugeridas.
- Estudar coach reflexivo assistido por IA como experimento futuro, sempre opcional e com privacidade clara.

Impacto esperado:
- fortalece diferenciacao do produto e cria caminho premium sem quebrar a experiencia gratuita.

## 6. Ordem recomendada de implementacao
1. Ativar arquitetura de paginas `mental`, `diario` e `meditacao`.
2. Extrair componentes reutilizaveis da `MentalPage` atual para reduzir duplicacao.
3. Evoluir o modelo de dados do diario sem quebrar compatibilidade.
4. Entregar biblioteca de praticas e fluxo SOS.
5. Adicionar insights e correlacoes.
6. Expandir para trilhas premium e personalizacao profunda.

## 7. Ajustes recomendados no modelo de dados
- Evoluir `DiaryEntry` para suportar:
  - `stress?: number`
  - `gratitude?: string[]`
  - `triggers?: string[]`
  - `symptoms?: string[]`
  - `practiceIds?: string[]`
  - `entryType?: 'livre' | 'gratidao' | 'reflexao' | 'desabafo'`
- Criar estruturas futuras para:
  - `mentalSessions`
  - `savedMeditations`
  - `copingPlan`
  - `mentalInsightsCache`

## 8. KPIs de sucesso
- Usuarios com 3+ interacoes mentais por semana.
- Taxa de conclusao de check-in diario.
- Taxa de retorno ao diario em 7 e 30 dias.
- Sessoes de respiracao/meditacao concluidas por usuario ativo.
- Aumento do XP mental medio semanal.
- Conversao para uso recorrente de pelo menos 2 recursos mentais por semana.

## 9. Riscos e mitigacao
- Excesso de abas: manter apenas `mental`, `diario` e `meditacao` como niveis principais; resto como subpagina.
- Sensibilidade dos dados: oferecer controle claro, exclusao e linguagem de privacidade simples.
- Sobrecarga emocional: UX deve acolher, nao culpar. Evitar tom de cobrança em lembretes.
- Escopo muito amplo: priorizar primeiro organizacao de paginas e continuidade de fluxo antes de IA ou conteudo premium.

## 10. Recomendacao final
- Melhor caminho para o produto: transformar a aba `mental` em um hub rapido e promover `diario` e `meditacao` para paginas proprias.
- Melhor aposta de medio prazo: adicionar `apoio` e `insights` como subareas internas da frente mental.
- Melhor aposta de negocio: usar biblioteca guiada, trilhas e relatorios mais profundos como expansao premium futura.
