<!-- Plano aprovado na conversa. Parte 2 autorizada em 2026-09-07; Parte 3 ainda não autorizada. -->
# FlexoraMind — reformulação completa em 3 partes

Transformar o FlexoraMind em um aplicativo profissional de bem-estar diário, no qual movimento, alimentação, sono e saúde mental componham uma única rotina.

A proposta parte das escolhas confirmadas: simplificação profunda, vidro discreto, personalização avançada em segundo plano e preservação dos contratos Free/PRO. React, Firebase, Stripe e Capacitor permanecem.

O diagnóstico veio do código: existem 22 destinos de navegação, registros sobrepostos e mecanismos de gamificação ainda ligados às atividades. As remoções propostas são decisões de produto alinhadas ao novo foco, não conclusões baseadas em métricas de utilização.

## Parte 1 — Reorganizar o produto e simplificar a experiência

**Objetivo:** tornar evidente o que fazer hoje, onde registrar uma atividade e como acompanhar a evolução.

### 1.1. Nova navegação

Adotar quatro destinos principais, iguais no desktop e no celular:

| Destino | Responsabilidade |
|---|---|
| **Hoje** | Check-in integrado, próxima atividade, registros rápidos e resumo do dia. |
| **Minha rotina** | Planejamento, agenda, hábitos, atividades e metas pessoais. |
| **Biblioteca** | Encontrar treinos, práticas de respiração, meditação e recursos de alimentação e descanso. |
| **Evolução** | Histórico e acompanhamento conjunto de movimento, sono, humor, energia e hábitos. |

Perfil, assinatura, aparência, configurações e suporte ficam acessíveis pelo avatar. “Preciso de ajuda agora” permanece como acesso independente, gratuito e disponível sem login.

A Biblioteca serve para encontrar atividades; Minha rotina serve para organizar e executar as escolhidas. Não duplicar cadastros, sessões ou históricos entre essas áreas.

### 1.2. Destino de todas as áreas atuais

| Área atual | Reformulação definida |
|---|---|
| Início | Substituir pelo painel Hoje, retirando carrosséis promocionais, números repetidos e novidades do fluxo diário. |
| Rotina e Agenda | Unificar em Minha rotina, com visualizações Hoje, Semana e Calendário. |
| Metas | Incorporar à rotina e mostrar resultados em Evolução. Eliminar a página independente. |
| Progresso/XP | Substituir pontuação por histórico de atividades e acompanhamento de objetivos. |
| Desafios e missões | Retirar da experiência e interromper novas recompensas. Preservar os dados antigos. |
| Saúde e Mente | Dissolver os dois painéis separados. Distribuir registros em Hoje, ferramentas na Biblioteca e histórico em Evolução. |
| Treinos | Manter biblioteca, criação e execução; esconder carga, volume e outros detalhes até o usuário escolher acompanhamento avançado. |
| Refeições | Manter registro alimentar simples; calorias, macros e lista de compras ficam em detalhes opcionais. |
| Passos | Integrar ao resumo de movimento, com origem da leitura, permissões e histórico. |
| Sono | Integrar ao check-in e à evolução; manter formulário próprio para editar duração e qualidade. |
| Diário | Manter escrita privada, rascunho e histórico; reutilizar o check-in do dia sem exigir novo preenchimento. |
| Meditação e respiração | Unificar em Pausas, dentro da Biblioteca, com execução focada em duração e controles. |
| Suplementos e métricas corporais | Manter em Ferramentas avançadas, acessíveis pela Biblioteca, com entrada discreta e sem destaque no início. |
| Compartilhar | Transformar em ação contextual nos resumos; retirar página e item de navegação independentes. |
| Perfil e Configurações | Organizar em Conta, Preferências, Notificações, Privacidade e Dados. |
| Aparência | Manter dentro de Preferências, com opções essenciais e personalização avançada. |
| Ajuda, Sobre e Novidades | Reunir em Ajuda e informações, preservando seus conteúdos e links. |
| Emergência | Manter fluxo independente, legível, sem gamificação, personalização distrativa ou oferta comercial. |

### 1.3. O que remover e o que tornar secundário

Retirar XP, níveis, escudos de sequência, missões, desafios de pontuação, sons de recompensa e avisos de evolução. Substituir a pressão por sequência perfeita por uma visão neutra de frequência e retomada.

Remover referências promocionais e código sem consumidores de Pomodoro/produtividade. Preservar os temporizadores efetivamente utilizados em treinos e pausas.

Retirar recomendações automáticas de dosagem de suplementos e classificações de risco dos painéis gerais. Manter registros informados pelo usuário e métricas opcionais, sem apresentá-los como diagnóstico.

Manter metas pessoais, histórico, treinos personalizados, lembretes e funcionalidades PRO existentes. A simplificação muda descoberta e apresentação; não elimina silenciosamente benefícios contratados.

**Entrega da parte 1:** mapa completo de destinos, navegação funcional de quatro áreas, remoção da gamificação ativa e redirecionamento dos destinos antigos.

## Parte 2 — Reconstruir as jornadas e a identidade visual

**Objetivo:** integrar corpo e mente nas ações do usuário, com uma aparência consistente e menos esforço para registrar informações.

### 2.1. Uma jornada diária integrada

O painel Hoje terá esta ordem:

1. **Como você está?** Check-in curto de humor, energia e sono; todos os campos podem ser pulados.
2. **Próxima atividade.** Mostrar sessão em andamento ou próximo compromisso escolhido pelo usuário.
3. **Registros rápidos.** Água, refeição, movimento, sono e diário.
4. **Resumo do dia.** Apresentar apenas dados existentes, com acesso ao detalhamento.

Mostrar inicialmente até três atividades da rotina, com opção de expandir. Não preencher o painel com recomendações genéricas quando a pessoa ainda não organizou seu dia.

Uma atividade concluída atualiza sua ocorrência na rotina e o histórico correspondente. Desfazer deve reverter essa ocorrência, sem apagar outras sessões do mesmo dia.

O check-in não altera automaticamente o treino ou a alimentação. A integração inicial é organizacional: o usuário vê sua disposição junto das atividades planejadas e pode reagendar, substituir ou pular sem penalização.

### 2.2. Jornadas principais

- **Entrada e onboarding:** apresentar a proposta de cuidado integrado, autenticar e perguntar objetivos, preferências e disponibilidade. Peso, altura, foto e meta corporal deixam de ser requisitos gerais. Solicitar dados específicos quando a pessoa abrir uma ferramenta que dependa deles.
- **Minha rotina:** criar ou adicionar uma atividade, escolher frequência e lembrete, concluir, reagendar, pausar e retomar. Separar edição do planejamento da execução diária.
- **Treino:** explorar → escolher ou montar → executar → revisar e salvar. Sessão em andamento permanece facilmente acessível, com descanso, pausa e encerramento claros.
- **Alimentação:** registrar refeição com nome e porção; campos nutricionais ficam opcionais. Ausência de calorias informadas não aparece como consumo zero.
- **Pausas:** escolher prática e duração, iniciar, pausar e finalizar. Animações ajudam a acompanhar a prática, mas instruções textuais continuam suficientes.
- **Diário:** abrir diretamente na escrita, preservar rascunho e mostrar salvamento. Humor e energia aparecem como dados compartilhados do dia, editáveis pelo mesmo controle.
- **Evolução:** visão semanal inicial e seleção de período respeitando o plano. Exibir sono, movimento e bem-estar lado a lado, sem criar uma “nota de saúde” ou alegar causalidade entre os registros.
- **Conta e assinatura:** benefícios objetivos, preços existentes, estado do plano e acesso claro ao cancelamento. Distinguir cancelar assinatura, desativar conta e excluir dados.

### 2.3. Sistema visual profissional

Aplicar o mesmo sistema a onboarding, páginas internas, formulários, diálogos, estados vazios, mensagens e assinatura:

- Inter como fonte principal; corpo de 16 px, informação secundária de 14 px e hierarquia curta de títulos.
- Espaçamento em múltiplos de 4 px; alinhamento consistente; uma ação principal por contexto.
- Superfícies de conteúdo predominantemente sólidas. Vidro discreto apenas em navegação e barras flutuantes.
- Azul como cor principal, verde discreto como apoio e cores semânticas estáveis para estados. Corpo e mente não terão identidades visuais concorrentes.
- Listas para registros repetidos, cartões para resumos e gráficos apenas quando acrescentarem informação.
- Animações de aproximadamente 150–250 ms para transições e feedback; sem movimento ornamental contínuo.
- Controles com alvos de toque de 44 px, foco visível, mensagens associadas aos campos e suporte a movimento/transparência reduzidos.
- Tratamento consistente para carregando, vazio, offline, erro, salvamento local e sincronização concluída.

### 2.4. Temas e personalização

A entrada de Aparência mostrará apenas:

- Modo Sistema, Claro ou Escuro.
- Três paletas: Padrão, Sereno e Editorial.
- Movimento e transparência da navegação.

“Personalização avançada” manterá os demais temas, o editor e os fundos existentes. Um tema avançado já aplicado continuará identificado e acessível, mesmo fora das três sugestões iniciais.

A personalização poderá mudar cores e fundo, mas não tipografia, disposição dos controles ou significado das cores de estado. Fundos não serão aplicados à emergência nem prejudicarão a leitura dos formulários.

Preservar prévia isolada, aplicar/cancelar, confirmação de descarte e distinção entre salvar um tema na coleção e aplicá-lo.

**Entrega da parte 2:** todas as jornadas migradas para os quatro destinos, com componentes compartilhados e versões desktop/mobile consistentes.

## Parte 3 — Consolidar dados, desempenho e entrega

**Objetivo:** fazer a nova experiência funcionar sobre dados coerentes, sem perder registros, permissões ou funcionalidades existentes.

### 3.1. Contratos e integração

Introduzir interfaces compartilhadas com responsabilidades delimitadas:

| Contrato | Responsabilidade |
|---|---|
| `NavigationTarget` | Destino, detalhe interno e aliases para menus antigos, busca e notificações. |
| `DailyOverview` | Visão derivada do dia, reunindo registros físicos e mentais sem duplicar armazenamento. |
| `DailyCheckinPatch` | Atualização parcial do check-in compartilhado por Hoje, Diário e Sono. |
| `RoutineItem` | Atividade planejada com ID estável, frequência, vínculo com recurso e estado por ocorrência. |
| `ActivityReference` | Ligação entre ocorrência da rotina e registro realizado, evitando dupla contagem. |
| `AppearancePreferences` | Preferências essenciais separadas da personalização avançada, mantendo compatibilidade. |

Usar `dailyCheckins` como fonte principal para humor, energia e sono. Registros antigos de Diário e `days` funcionam como fallback de leitura, nessa ordem quando faltar informação no check-in. Preservar os valores originais; novas edições acontecem pelo fluxo unificado.

Datas diárias usam a chave local já existente. Timestamps de eventos continuam representando instantes. Ausência de informação permanece diferente de zero.

As novas ocorrências da rotina terão IDs estáveis. Novos registros de treino serão salvos por ID, de forma idempotente; retirar o corte silencioso de histórico em 50 sessões identificado no código. Limites de visualização não devem apagar registros armazenados.

### 3.2. Estrutura e desempenho

Separar a composição das páginas das regras de autenticação, rotina, registros, assinatura e aparência. Reutilizar a fila de sincronização e os adaptadores existentes, com extensão explícita para os novos registros.

Carregar Biblioteca, relatórios, imagens de exercícios e personalização avançada sob demanda. A abertura de Hoje não deve depender do carregamento desses módulos.

Centralizar componentes e remover estilos antigos somente após migrar seus consumidores. Consolidar lembretes por ocorrência, evitando duplicatas; desligar notificações de risco de sequência e recompensas.

Manter autenticação, autorização Firebase, billing e exclusão de conta com seus contratos atuais. Dados de diário, medidas, humor e alimentação não entram em logs de diagnóstico.

### 3.3. Compatibilidade e implantação

Executar as partes em ordem, em entregas revisáveis:

1. Criar nova navegação e adaptadores atrás de uma configuração de rollout.
2. Migrar as jornadas e suas leituras/escritas para os contratos compartilhados.
3. Ativar a nova experiência e remover caminhos de interface substituídos.

Preservar campos históricos de gamificação para evitar exclusões produzidas pela sincronização. Não realizar limpeza de dados em produção como efeito colateral do redesign.

Mudanças de armazenamento exigem migração versionada, backup, dry-run e rollback. Clientes antigos devem continuar legíveis durante a transição; novos registros não podem depender de escrita duplicada permanente.

Atualizar README, instruções de ajuda, comparativo de planos, changelogs e memória da IA. Remover promessas antigas sobre medalhas, produtividade e recursos que deixarem de existir.

### 3.4. Critérios de aceite

- Todas as áreas atuais possuem destino, substituição ou retirada documentada; nenhum link ou lembrete abre uma tela inexistente.
- Água pode ser registrada em até duas interações a partir de Hoje; diário e atividade planejada ficam a até duas interações.
- O check-in já registrado aparece em todas as áreas sem exigir repetição.
- Nenhuma ação nova concede XP, nível, missão ou recompensa por sequência.
- Concluir, desfazer, repetir envio e recuperar conexão não duplicam sessões ou registros.
- Dados antigos, temas salvos e direitos Free/PRO continuam acessíveis conforme o contrato.
- Formulários preservam conteúdo após erro, troca de tema e interrupção de conexão.
- Tipagem, build e testes dos contratos alterados passam; validar navegação, registros integrados, assinatura e compatibilidade nos testes de integração.
- O mantenedor realiza o aceite visual e funcional em desktop, celular, claro/escuro, teclado, leitores de tela e dispositivos nativos. Registrar os resultados separadamente das verificações automatizadas.
- A revisão final deve cobrir também onboarding, suporte, emergência, configurações, assinatura e estados de erro — não apenas o painel inicial.

**Resultado esperado:** um único ciclo de uso — entender como estou, organizar meu dia, realizar uma atividade e acompanhar minha evolução — com ferramentas avançadas disponíveis sem dominar a experiência.

