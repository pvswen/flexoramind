# FlexoraMind — Plano de reformulação completa de UI/UX

Data: 06/09/2026. Baseline identificada: 0.55.1, build 60.

Status: plano revisado para implementação, revisão 2. Nenhuma mudança de interface, migração ou publicação foi executada nesta etapa.

Critério de qualidade: não prometer ausência absoluta de erros. Prevenir regressões com contratos explícitos, testes por entrega e bloqueio de release quando houver falhas críticas ou validação obrigatória pendente. Nenhum item deste documento representa teste já aprovado.

## 1. Objetivo e limites

Transformar a aplicação em uma experiência de cuidado diário clara, consistente e confortável. A interface deve ajudar a registrar, acompanhar e retomar atividades, com menos distrações e sem badges de conquista.

Direção recomendada: **calma, funcional e acolhedora**, com superfícies predominantemente sólidas, hierarquia tipográfica simples e personalização por paletas. Preservar nome e identidade da marca; não é uma troca de produto ou de stack.

Interpretação de “remoção dos badges” adotada neste plano:

- Remover medalhas, coleções, selos equipáveis, títulos associados a badges, avisos de desbloqueio e suas regras de concessão.
- Retirar pílulas meramente decorativas, coroas e carimbos promocionais repetidos. Substituir metadados úteis por texto de apoio.
- Preservar estados funcionais: erro, offline, salvando, salvo, seleção, plano e indisponibilidade. Apresentá-los com texto claro e sem aparência de recompensa.
- Preservar XP, níveis, sequências, missões, desafios, metas e históricos. A eliminação desses mecanismos seria outra decisão de produto; aqui eles perdem destaque excessivo e ornamentação, não seus dados ou regras.
- Não apagar dados antigos, arquivos do usuário ou temas personalizados durante a reformulação. Não alterar preços ou direitos PRO implicitamente.

## 2. Diagnóstico que orienta o plano

Esta revisão foi feita no código e na estrutura de navegação. Não representa teste visual em dispositivo, entrevista com usuários ou medição de acessibilidade já concluída. As hipóteses de usabilidade serão verificadas na fase de protótipos.

Evidências encontradas:

- Existem 27 temas em `src/data/themes.ts`, com pares claro/escuro. Os metadados e grupos comerciais ficam separados em `Customizacao.tsx`; há tipos semelhantes no controlador e um catálogo-placeholder antigo em `constants.tsx`.
- Aparência depende de `settings.theme`, `themeModes`, tema ativo, fundo, opacidade, vidro e animações. Essa combinação precisa de precedência explícita e testes, não de novos controles independentes.
- Badges aparecem em `Perfil`, `Sidebar`, `Topbar`, `Sobre`, `Desafios`, `Treinos`, `BadgeToast`, contexto e estado persistido. Há dois catálogos: `data/core/badges.tsx` e `constants.tsx`.
- O onboarding ainda promete medalhas. O compartilhamento desenha selos de nível; retirar somente o componente de toast não atenderia à mudança visual.
- `PageScaffold.tsx` e `PageHero.tsx` possuem implementações de cabeçalho; `GlassCard`, utilitários e páginas combinam transparências, gradientes, sombras e cores fixas.
- O CSS global compacta fontes e espaçamentos; componentes apresentam rótulos de 9–10 px. Isso é um ponto de revisão, não evidência isolada de reprovação de acessibilidade.
- Navegação está distribuída entre `App.tsx`, `Sidebar.tsx` e `data/core/nav-items.ts`, com diferenças como “XP” e “Progresso”. O dock mobile atual é Início, Rotina, Treinos, Mente e Mais.
- O início reúne registros rápidos, revisão, números, hábitos, dicas e notas de atualização. A proposta reorganiza a prioridade desses conteúdos.
- `statePatch.ts` interpreta a retirada de uma propriedade como exclusão; `cloudState.ts` converte essa diferença em `deleteField()`. Portanto, retirar campos legados do objeto sincronizado não é uma operação meramente visual.
- `ThemeId` enumera menos opções que o catálogo atual. O novo catálogo deve fornecer os IDs tipados sem uma segunda lista manual divergente.
- A automação existente é `.github/workflows/quality.yml`. Seus builds mobile usam configuração de emulador; não são artefatos prontos para produção. O Playwright atual usa Chromium em desktop e viewport mobile, não Safari nem um app nativo.

## 3. Princípios de experiência

1. Uma ação principal clara por contexto; ações secundárias visualmente discretas.
2. Informação diária primeiro; análise detalhada por abertura intencional.
3. Mesma tarefa com nomes e comportamento equivalentes no desktop e no celular.
4. Cor nunca é a única indicação de estado, categoria ou progresso.
5. Registro não interrompido por recompensas, propaganda ou animações em tela cheia.
6. Erros explicam o que aconteceu e oferecem recuperação, sem apagar o que foi digitado.
7. Dados de saúde, diário e conta não entram em telemetria ou compartilhamento por padrão.
8. Emergência permanece acessível sem login e sem depender do carregamento da interface completa.

## 4. Arquitetura de navegação proposta

Manter inicialmente o dock conhecido de cinco destinos, redesenhando sua apresentação. Trocar os destinos principais ao mesmo tempo que toda a linguagem visual aumentaria o risco; essa mudança só deve ocorrer se os testes mostrarem dificuldade de descoberta.

| Área | Destinos e reorganização |
| --- | --- |
| Início | Próxima ação, registros rápidos e resumo diário. “Hoje” identifica a seção diária, não um segundo nome de menu. Agenda acessível no cabeçalho. |
| Rotina | Checklist e acesso contextual às metas do dia. |
| Corpo | Treinos, refeições, saúde, passos e sono agrupados no desktop e no menu Mais. Treinos mantém acesso direto no dock. |
| Mente | Visão mental, diário e meditação; sono também pode ter atalho contextual, sem duplicar a tela ou os dados. |
| Progresso | Resumo de evolução, metas, missões e desafios. Usar “Progresso” em todos os menus, preservando o identificador interno `xp` durante a transição. |
| Conta e preferências | Perfil, assinatura, configurações e aparência. |
| Suporte | Ajuda, Sobre e Novidades; compartilhamento passa a ser principalmente uma ação contextual. |

Detalhes de implementação:

- Um registro tipado de navegação alimenta menus, pesquisa, títulos e destino de retorno; eliminar listas divergentes.
- Desktop com sidebar enxuta; mobile com dock, menu Mais e cabeçalhos compactos. Não criar uma versão mobile com funções faltando.
- Uma entrada estável “Preciso de ajuda agora”, independente do menu Mais, preservando `#/emergencia` e o caminho existente de crise.
- Preservar destinos antigos, favoritos e entradas por notificação; criar aliases quando necessário. Não pressupor que todos os destinos atuais já sejam URLs públicas.
- Controlar foco, restauração de rolagem e botão Voltar, inclusive Android e fechamento de diálogos. Não perder sessões ou formulários ao navegar.
- Usar rotas existentes como atalhos durante a transição, mesmo quando deixarem de aparecer no primeiro nível do menu.
- Preservar e normalizar preferências existentes de atalhos, como `settings.quickAccess` e `settings.bottomNav`, sem prometer controles que a navegação ainda não consome. IDs desconhecidos recebem fallback; não tornam o menu vazio.

## 5. Sistema visual único

### Tipografia, densidade e composição

- Adotar Inter como família principal, já presente no projeto; pesos 400, 500 e 600, reservando 700 para hierarquia pontual.
- Base proposta de 16 px para leitura e campos; 14 px para informação secundária; evitar texto minúsculo, caixa alta e espaçamento exagerado em rótulos operacionais.
- Escala de espaçamento em múltiplos de 4 px. Retirar a compactação global somente junto da migração dos componentes para evitar quebra generalizada.
- Raios consistentes: 10–12 px em controles e 16 px em painéis. Reservar formato circular a avatar e controles que realmente o peçam.
- Superfícies sólidas por padrão, bordas discretas e no máximo dois níveis de sombra. Vidro apenas opcional em superfícies externas de navegação, nunca indispensável à leitura.
- Cabeçalho de página com título, descrição curta opcional e ação principal. Não colocar todo cabeçalho dentro de um grande cartão decorativo.
- Usar listas para itens repetidos, cartões para resumos e divisores para seções. Eliminar cartões dentro de cartões sem função estrutural.
- Layout fluido: uma coluna no celular; colunas apenas quando o conteúdo se beneficia. Testar o breakpoint atual de 1180 px antes de substituí-lo.

### Componentes a consolidar

Criar uma camada `components/ui` com Button, IconButton, TextField, Select, Checkbox, Switch, Tabs, Dialog, Sheet, Toast, Alert, EmptyState, Skeleton, Surface e PageHeader. Complementar com Metric, ProgressSummary, DateField e FormSection, sem um componente genérico de badge decorativo.

Cada componente deve documentar estados normal, hover, foco, desabilitado, carregando, erro, offline quando aplicável, e temas claro/escuro. Consolidar `PageHero`/`PageScaffold` e migrar `GlassCard` por um adaptador temporário, sem duplicar padrões novos por tela.

Ícones Lucide com espessura e tamanho consistentes; nome acessível em botões sem texto. Manter SVGs específicos que comuniquem conteúdo de exercício; retirar apenas ornamentos e recursos comprovadamente sem uso.

## 6. Reformulação dos temas

### Experiência de escolha

Renomear a área visual para **Aparência**, preservando o destino interno `customizacao`.

Ordem da tela:

1. Modo: Sistema, Claro ou Escuro.
2. Paleta, com prévia usando componentes reais.
3. Preferências de conforto: movimento e transparência.
4. Mais paletas e temas personalizados, em seção secundária.
5. Fundo opcional, com prévia, remoção e restauração do padrão.

Escolher uma paleta mostra uma prévia local; “Aplicar” enfileira uma única alteração lógica, “Cancelar” descarta o rascunho. Isso não significa uma única requisição de rede: upload e salvamento de metadata são operações distintas. Evitar gravação a cada movimento de slider, atrasos artificiais e sons automáticos ao explorar opções.

Manter a prévia em um painel isolado por tokens, sem trocar o tema global enquanto o usuário explora. Se chegar uma alteração de outro dispositivo, atualizar o estado confirmado, preservar o rascunho e avisar sobre o conflito. Cancelar revela o estado confirmado mais recente, não um snapshot antigo. Aplicar altera somente os campos editados, seguindo a fila existente, sem alegar resolução transacional de conflitos que ela não fornece.

### Catálogo e identidade

Promover os seis temas essenciais já gratuitos como seleção inicial: Padrão, Sereno, Brisa de Vidro, Editorial, Bosque e Horizonte Solar. Refinar suas paletas e apresentá-los com a mesma estrutura visual. Os outros 21 ficam em “Mais paletas”, também revisados, sem retirada silenciosa de opções ou benefícios existentes.

- Padrão: neutros frios com azul de ação; referência de validação do sistema.
- Sereno: neutros suaves e verde discreto.
- Brisa de Vidro: azul claro e leveza, sem exigir transparência para manter sua identidade.
- Editorial: neutros quentes e acento contido.
- Bosque: verdes naturais com contraste controlado.
- Horizonte Solar: neutros quentes e acento solar com texto de botão apropriado.

Essas descrições são direção de design, não paletas já aprovadas. As cores finais dependem dos testes de contraste. Nenhuma paleta pode redefinir layout, tipografia, tamanho dos controles ou semântica de erro e sucesso.

### Contrato técnico

Criar um catálogo único, tipado, com IDs estáveis, nome, grupo, requisito de acesso e tokens de cada modo. Centralizar os tipos hoje repetidos. Tokens mínimos:

`background`, `surface`, `surfaceRaised`, `textPrimary`, `textSecondary`, `border`, `primary`, `onPrimary`, `focusRing`, `success`, `warning`, `danger` e `chartSeries`.

- Usar `onPrimary`, não branco fixo, sobre todas as cores de ação.
- Manter cores de erro, aviso e sucesso independentes do acento escolhido; complementar gráficos com rótulos e estilos distinguíveis.
- Expor tokens via CSS variables; manter um mapa temporário dos nomes antigos até a última tela migrar. Remover overrides por ID de tema quando deixarem de ter consumidores.
- Precedência final: modo escolhido explicitamente, ou modo do sistema; paleta; preferências de conforto. Descontinuar overrides de modo por tema sem alterar silenciosamente a aparência de contas antigas.
- Um resolvedor puro produz um contrato visual de versão 2 em memória a partir da configuração existente. Não adicionar `appearanceVersion` ao Firestore só para versionar CSS, nem criar uma segunda fonte de verdade. Uma mudança de schema persistido, caso se mostre necessária, exige contrato, regras, testes e rollback próprios antes de ser adotada.
- Durante a compatibilidade, respeitar `themeModes[themeId]` existente. Somente quando o usuário confirmar uma escolha global de modo, gravar `settings.theme` e limpar explicitamente os overrides por tema na mesma alteração lógica. Prévia, leitura e troca de paleta não fazem essa limpeza. Clientes antigos continuam entendendo os campos resultantes.
- Aplicar a preferência local antes da pintura inicial quando possível. Tratar reload, troca de conta, preferência do sistema e atualização de cores do mesmo tema sem depender apenas do ID.
- Validar temas personalizados em runtime. Oferecer correção explícita para cores incompatíveis; não salvar alterações corretivas sobre o original sem ação do usuário.
- Fundo nunca fica atrás de texto sem superfície protetora. Falha no download mantém a interface legível e não bloqueia login ou emergência.
- Preservar upload, exclusão, limites de Storage e autorização PRO. Remover coroas visuais não remove gates de acesso. Exibir elegibilidade em texto antes da tentativa de aplicação.
- Após perda de PRO, manter dados dos temas e permitir a exclusão de arquivos conforme a política existente; resolver o tema ativo para uma alternativa autorizada. Revalidar isso nos testes, inclusive após reload.

### Contratos verificáveis de aparência

| Entrada/cenário | Comportamento obrigatório |
| --- | --- |
| Catálogo | 27 IDs únicos inicialmente; cada um com dois modos completos e requisito de acesso equivalente ao atual. Derivar a união de IDs do catálogo. |
| Preferência ausente ou ID desconhecido | Padrão, com modo do sistema se nenhuma preferência válida existir; nenhuma gravação corretiva automática. |
| Preferência antiga | Resolver override do tema antes do modo global até uma escolha explícita substituir esse comportamento. |
| Cores inválidas ou tema personalizado inacessível | Fallback seguro em memória, aviso na área de Aparência e preservação dos dados originais. |
| Entitlements ainda carregando | Não tratar como cancelamento confirmado; usar visual seguro provisório sem sobrescrever a seleção salva. |
| Aplicar offline | Registrar alteração na fila local existente e mostrar pendência; não declarar sincronização concluída. Se a fila local falhar, informar que a preferência não está protegida contra reload. |
| Troca de conta | Descartar rascunho e prévia da conta anterior; cache e fila separados por UID. Na tela pública, não exibir fundo privado da última conta. |
| Falha ao salvar | Preservar rascunho e permitir retry, sem criar outro tema ou duplicar uploads a cada tentativa. |
| Upload de fundo | Prévia com URL local revogável; upload somente na confirmação. Não sobrescrever o arquivo ativo antes de salvar sua referência de forma recuperável. |

Para fundos, prever um objeto candidato com caminho exclusivo e autorizado pelas regras: fazer upload, salvar a referência e somente depois oferecer/realizar a limpeza do objeto substituído quando seguro. Em falha parcial, manter o anterior utilizável e registrar o candidato para retry ou limpeza restrita àquele objeto. Testar as regras desse caminho no Emulator antes de adotá-lo; nunca ampliar permissões gerais de Storage. Se esse fluxo não couber no serviço atual, tratá-lo como dependência explícita da entrega do editor, não como detalhe já resolvido.

## 7. Remoção completa dos badges

Executar em duas camadas, sem apagar históricos:

### Interface e comportamento

- Remover `BadgeToast`, emissão/escuta de `badge-unlocked`, filas e chamadas de `unlockBadge` em treinos e desafios.
- Retirar medalhas e títulos de `Perfil`, `Sidebar`, `Topbar` e vitrine/estatísticas de `Sobre`.
- Retirar a coleção e recompensa por badge em `Desafios`; preservar conclusão e XP sem concessão duplicada.
- Revisar onboarding, Ajuda, descrições e imagens promocionais para não prometer medalhas. O asset `slide-conquistas.png` precisa ser inspecionado antes de reutilizar ou substituir.
- No compartilhamento, transformar nível/XP em texto opcional, sem selo, mantendo a opção de não compartilhar dados pessoais.
- Substituir pills decorativas de cabeçalhos por subtítulos e metadados simples. Seleção de tema permanece perceptível por borda, texto “Selecionado” e semântica acessível.
- Reduzir também a apresentação de subida de nível: feedback discreto e não bloqueante, preservando o cálculo de XP.

### Compatibilidade e limpeza

- Descontinuar `activeBadge` e `unlockedBadges` nos consumidores visuais e parar de conceder/modificar badges. Durante a compatibilidade, manter esses campos opcionais e opacos no estado persistível quando já existirem. Não removê-los da hidratação ou do snapshot usado como base de `diffState`, pois isso pode produzir exclusões remotas.
- Preferir uma projeção de estado para a UI sem badges, mantendo os campos legados no envelope persistível. Um registro de água ou troca de tema não deve gerar qualquer patch sobre `activeBadge` ou `unlockedBadges`. Novas contas não precisam inicializar esses campos; snapshots antigos são preservados.
- Não fazer exclusão em massa no Firestore ou Storage. Compatibilidade com clientes antigos não pode reativar badges na nova interface nem apagar campos não relacionados na sincronização.
- Retirar os dois catálogos e assets exclusivos somente após confirmar ausência de consumidores. Não remover outras exportações de `constants.tsx` junto.
- Testar conta nova, conta com badges ativos, sessão antiga offline, reload e sincronização entre versões.

## 8. Reformulação por tela e jornada

| Tela/jornada | Mudança proposta | Aceite específico |
| --- | --- | --- |
| Login e onboarding | Explicar benefício em poucas etapas; coletar somente o necessário; opcionais puláveis; permissões no contexto do recurso. Sem promessa de medalhas. | Voltar não perde respostas; erros de login recuperáveis; emergência continua acessível. |
| Início | Data e saudação simples; registros rápidos; próxima atividade; resumo do dia; histórico/dicas abaixo. Novidades saem do fluxo principal para uma entrada discreta. | Registrar água em até duas interações a partir do início; descobrir check-in sem procurar em menus. |
| Rotina | Lista por período, estado de conclusão claro e edição separada da execução. | Concluir/desfazer preserva data, XP e sincronização sem duplicidade. |
| Agenda | Reformular o mês e o detalhe diário existentes; legenda textual e lista equivalente no celular. Uma visão semanal nova fica fora desta entrega até aprovação específica. | Navegação e leitura sem depender de arraste, cor ou precisão em células pequenas. |
| Metas | Separar metas ativas, pausadas e concluídas; edição com unidade e período claros. | Progresso e alteração de meta sem ambiguidade de unidade/data. |
| Progresso, missões e desafios | Resumo semanal, histórico e metas; XP/nível em seção secundária; eliminar coleções e selos. | Usuário entende o que fez e o próximo passo; regras existentes preservadas. |
| Treinos | Separar explorar, montar e executar; execução focada em exercício, série e descanso; resumo final útil. | Não regredir persistência atual da sessão e comportamento do timer; finalizar não é bloqueado por recompensa. Persistência após encerramento forçado do app não é presumida. |
| Refeições | Diário alimentar como entrada; busca, favoritos e criação separados; porção/unidade junto ao campo. | Adição, edição e exclusão mantêm totais coerentes e não perdem rascunho. |
| Saúde | Resumo, check-ins, métricas e conteúdo em seções claras; dicas/suplementos separados dos dados pessoais. | Registro e consulta diferenciados; unidades e ausência de dados explícitas. |
| Passos | Valor diário, origem do dado, permissão e histórico; explicar indisponibilidade do sensor. | Sem apresentar ausência de leitura como zero confirmado; preservar rollover diário. |
| Sono | Registro rápido e histórico com início/fim visíveis; acesso a partir de Corpo e Mente. | Sono atravessando meia-noite permanece corretamente representado. |
| Mente | Check-in em destaque e atalhos diretos para diário, pausa e meditação. | Linguagem acolhedora, sem punição por sequência interrompida. |
| Diário | Editor com foco em escrita, rascunho e status de salvamento; busca/histórico em área secundária. | Escrita preservada em erro/offline; compartilhamento nunca implícito. |
| Meditação | Escolha de prática e duração, depois reprodução limpa e controles grandes. | Pausa, som e retorno funcionam; movimento reduzido preserva instruções. |
| Emergência | Ações essenciais, texto curto e alto contraste; sem upsell, XP, fundo ou navegação distrativa. | Rota direta sem login; conteúdo offline previamente disponível continua acessível; sem depender de tema remoto. |
| Perfil | Identidade, dados pessoais e preferências relevantes; retirar títulos equipáveis e coleção de badges. | Foto, nome e formulário continuam editáveis; sem vazamento de dados nos cabeçalhos. |
| Assinatura e conta | Benefícios e estado do plano em texto claro; separar cancelamento, desativação e exclusão. | Preços/condições vêm do contrato existente; reautenticação e erros preservados. |
| Configurações | Agrupar conta, notificações, privacidade, acessibilidade e dados; Aparência recebe os controles visuais. | Nenhum toggle promete recurso sem implementação; permissão negada tem recuperação. |
| Aparência | Fluxo de prévia, aplicação e restauração; catálogo progressivo e editor avançado secundário. | Cancelar não grava; modo sistema reage; personalização não quebra contraste. |
| Compartilhar | Entrada contextual no progresso e outros resumos; prévia editável; dados sensíveis opt-in. | Exportação funciona sem medalhas, sem cortar texto e com cancelamento seguro. |
| Ajuda, Sobre e Novidades | Conteúdo objetivo, versão verificável, links úteis e histórico de versões. | Sem instruções obsoletas sobre badges ou temas; changelog histórico não é reescrito. |

Os resumos e históricos dessa tabela devem usar os dados e permissões já existentes. Não introduzir novas recomendações clínicas, relatórios PRO em contas FREE, métricas sem fonte ou promessas de coleta em segundo plano. Registrar falhas preexistentes separadamente: o redesign não deve escondê-las nem transformar sua correção em um resultado já obtido.

## 9. Estados, acessibilidade e experiência mobile

- Padronizar vazio, primeira utilização, carregamento, conteúdo parcial, falha, retry, offline e conflito de sincronização. Skeletons devem reservar espaço; erro não pode parecer lista vazia.
- Distinguir “salvo neste dispositivo” de “sincronizado”. Não anunciar sucesso remoto antes da confirmação.
- Diálogos com título, foco contido e devolvido ao acionador; Escape/Voltar quando seguro. Confirmação explícita em exclusões relevantes, com recuperação quando suportada.
- Campos com label persistente, ajuda e erro associado. Teclado numérico, decimal e autocomplete adequados; não bloquear colagem de senha.
- Alvos de toque de pelo menos 44 × 44 CSS px como meta de projeto, inclusive botões apenas com ícone. Não confundir essa meta com o mínimo AA de 24 × 24, que possui exceções.
- Contraste: texto comum 4,5:1, texto grande 3:1; componentes e informação gráfica relevantes 3:1 nas condições aplicáveis. Teclado, foco visível e não oculto, reflow e mensagens de estado entram na revisão WCAG 2.2 AA. Referência: [W3C — WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/).
- Usar `prefers-reduced-motion`; sem animações contínuas ornamentais. Áudio e haptics não são a única confirmação de ação.
- Respeitar safe areas, teclado virtual, orientação e aumento de fonte. Evitar dock ou CTA cobrindo campo, mensagem de erro e último item de lista.
- Testar 320, 390, 768, 1180 e 1440 px, zoom de 200% e reflow equivalente a 320 CSS px. Validar TalkBack/VoiceOver e teclado; testes automatizados não substituem essa revisão.

## 10. Plano de execução e dependências

### Fase 0 — Baseline e protótipos

- Capturar telas atuais com dados fictícios: primeira utilização, conta preenchida, FREE/PRO, claro/escuro e offline. Mapear ações, estados e destinos, não somente screenshots.
- Medir tempo, passos e dificuldade para registrar água, check-in, iniciar treino, escrever no diário e escolher tema.
- Prototipar primeiro Início, treino em execução, Diário e Aparência em desktop/mobile. Validar navegação e direção visual antes de propagar.
- Entrega: inventário de telas/estados, tokens candidatos, protótipos e lista de hipóteses verificadas. A direção visual e as cores ainda são propostas até este aceite.
- Antes da alteração de código, registrar commit, alterações locais, versões das ferramentas e resultados dos gates existentes. Classificar cada resultado como passou, falhou ou não executado, incluindo o motivo. Não usar o resultado de uma execução anterior como evidência da nova entrega.

### Fase 1 — Retirada dos badges

- Implementar a seção 7 de forma isolada, com testes de regressão e compatibilidade.
- Entrega: aplicação sem badges de recompensa, sem alteração de cálculo de treino, XP, missão ou desafio. Pode ser verificada antes da migração visual completa.

### Fase 2 — Design system e temas v2

- Depende do aceite da fase 0. Construir componentes, catálogo único, tokens, resolvedor legado e testes de tema.
- Desenvolver galeria interna de componentes/estados, sem exigir uma nova dependência para isso.
- Entrega: componentes acessíveis e temas testados; adaptadores permitem que telas antigas continuem funcionando.

### Fase 3 — Estrutura global, acesso e início

- Depende da fase 2. Unificar navegação e cabeçalhos; migrar login, onboarding, dock, sidebar, pesquisa, status global e Início.
- Entrega: jornadas de entrada e registro rápido utilizáveis no celular, sem regressão em emergência e sincronização.

### Fase 4 — Jornadas principais

- Migrar Rotina, Agenda e Metas; depois Treinos, Refeições, Saúde, Passos e Sono; em seguida Mente, Diário e Meditação.
- Verificar a cada grupo formulários, permissões, sessão em andamento, datas e offline. Validar a tela de emergência também isoladamente.
- Entrega: jornadas principais listadas nesta fase convertidas com testes, não somente com novas cores. Perfil, Aparência e demais áreas auxiliares continuam previstas na fase 5.

### Fase 5 — Progresso, conta e áreas auxiliares

- Migrar Progresso/Desafios, Perfil, assinatura, Configurações, Aparência, compartilhamento, Ajuda, Sobre e Novidades.
- Remover adaptadores, CSS e assets antigos apenas depois da última referência confirmada. Atualizar onboarding, documentação funcional e mensagens comerciais.
- Entrega: nenhuma tela remanescente usa o padrão antigo como solução permanente.

### Fase 6 — Validação e release

- Executar testes funcionais, visuais, de acessibilidade, temas e plataformas. Comparar tarefas com a baseline; corrigir regressões antes do aceite.
- Preview de homologação antes de produção. Migrações somente retrocompatíveis; eventual limpeza futura exige plano separado.
- Atualizar README, changelog do repositório, changelog exibido no site e memória de IA com apenas o que foi entregue. Definir versão no release, não neste planejamento.
- Registrar revisão/tag de rollback, compatibilidade de dados e política de cache. Atualização do service worker não deve forçar reload durante treino ou escrita.

Ordem padrão: 0 → 1 → 2 → 3 → 4 → 5 → 6. Preparação de componentes e protótipos pode ocorrer em paralelo; a integração segue essa ordem. Migrar páginas em lotes pequenos; não manter duas aplicações completas em paralelo. O resolvedor e os componentes de Aparência são implementados na fase 2; sua tela completa e o fluxo de upload são entregues na fase 5.

### Pacotes de trabalho e evidência mínima

| Pacote | Depende de | Evidência para encerrar |
| --- | --- | --- |
| UX-01 — Baseline e decisões visuais | Nenhum | Inventário, capturas fictícias, resultados iniciais e protótipos aceitos. |
| UX-02 — Badges descontinuados | UX-01 | Busca de consumidores, testes de XP/conclusão e prova de que campos legados não são excluídos. |
| UX-03 — Componentes e tokens | UX-01, integração após UX-02 | Galeria claro/escuro e testes de teclado, foco, estado e contraste. |
| UX-04 — Resolvedor de aparência | UX-03 | Matriz de IDs, modo sistema, conta, entitlement, fallback e compatibilidade sem gravação na leitura. |
| UX-05 — Navegação e entrada | UX-04 | Destinos mapeados e testes de login, onboarding, retorno e emergência. |
| UX-06 — Jornadas diárias | UX-05 | Aceites das telas principais e testes de dados, formulários e offline. |
| UX-07 — Conta, aparência e suporte | UX-06 | Fluxos de plano, rascunho, upload parcial, exclusão e exportação validados. |
| UX-08 — Homologação e entrega | UX-02 a UX-07 | Relatório de gates, evidências mobile, changelog e rollback testado em dados fictícios. |

### Comandos de validação previstos

Executar a partir da raiz do repositório, em checkout de validação e sem apontar testes para produção. Os comandos abaixo foram conferidos nos scripts atuais; sua presença não significa que foram executados nesta revisão documental.

```text
npm ci
npm ci --prefix functions
npm run check
npm run lint
npm --prefix functions run lint
npm --prefix functions test
npm run test:firebase
npm run test:e2e
node --test scripts/releasePreflight.test.mjs
```

`npm run check` já inclui typecheck, testes unitários, auditorias de conteúdo, mojibake, versão e build web. Os Emulators precisam de Java e as dependências do Playwright devem estar instaladas. Reutilizar o provisionamento de `.github/workflows/quality.yml`; estender essa automação para testes novos em vez de criar um pipeline concorrente.

Android: sincronizar com `npm run android:sync` e executar `gradlew.bat assembleDebug assembleRelease --no-daemon` dentro de `android` no Windows, ou o equivalente já usado no CI Linux. iOS exige macOS/Xcode: reutilizar os jobs Debug/Release de simulador e smoke nativo existentes, verificando seus resultados finais. Adicionar WebKit à matriz de testes de navegador antes de alegar cobertura automatizada desse motor; isso ainda não substitui Safari/PWA e VoiceOver em dispositivo.

Executar instalação/builds em local apropriado porque `cap sync` pode alterar arquivos gerados. Não publicar APKs/IPA ou bundles configurados com Emulators. Assinatura de distribuição e smoke em produção são gates distintos de build de homologação.

### Política de falhas e release

- Bloqueiam release: perda de dados, acesso indevido, emergência inacessível, ação principal impossível, falha de autenticação/conta ou build obrigatório reprovado.
- Regressões funcionais e de acessibilidade nas jornadas alteradas devem ser corrigidas antes da homologação final. Problemas preexistentes precisam de evidência, impacto e decisão explícita, não de omissão no relatório.
- Aceite pendente não equivale a aprovação. Se o executor não tiver dispositivo, conta ou ferramenta, registrar o gate como não executado e deixar essa intervenção manual identificada.
- Rollback de UI não deve exigir restauração do banco. Testar cliente anterior lendo preferências alteradas e cliente novo recebendo gravações antigas. Os badges podem reaparecer no cliente anterior; a garantia de remoção aplica-se à versão nova.
- Publicação deve esperar homologação e autorização no contexto da implementação. Não presumir que um push em `main` aguarda CI: conferir a integração de deploy e só promover um commit aprovado, evitando disparar publicação automática prematuramente.

## 11. Verificação e critérios de aceite globais

- [ ] Nenhuma medalha, coleção, título equipável, toast de desbloqueio ou promessa atual de badges aparece nas jornadas ativas.
- [ ] Dados legados não quebram leitura, renderização, sincronização ou downgrade da interface.
- [ ] Concluir treino, rotina, missão ou desafio continua gerando o resultado esperado sem duplicação de XP.
- [ ] Todos os destinos existentes permanecem acessíveis, inclusive suporte, conta e emergência.
- [ ] Todos os temas publicados passam a matriz de contraste dos tokens e componentes; snapshots representativos cobrem os seis essenciais nos dois modos, sistema e tema personalizado.
- [ ] Troca de modo, reload, mudança do sistema, edição da paleta ativa, URL de fundo inválida e perda de PRO têm testes específicos.
- [ ] Estados de vazio, erro, loading, offline, retry e salvamento estão presentes nas jornadas relevantes.
- [ ] Fluxos Playwright cobrem entrada, onboarding, check-in, treino, refeição, diário, aparência, perfil e emergência; fluxos de billing usam ambiente de teste.
- [ ] Testes de componentes cobrem foco, teclado, validação e estados. Revisão automatizada de acessibilidade complementada por verificação manual, sem alegar conformidade completa apenas com uma ferramenta.
- [ ] Nenhum overflow involuntário, campo encoberto pelo teclado/dock ou conteúdo essencial truncado na matriz de telas.
- [ ] Typecheck, testes, lint configurado, build e auditorias existentes passam; registrar que o script atual de lint é uma checagem TypeScript, não uma auditoria completa de estilo/acessibilidade.
- [ ] Android/iOS compilam; smoke tests nativos verificam navegação, safe areas, teclado, permissões e retorno ao app. Safari/PWA recebe validação própria.
- [ ] Comparar tamanho comprimido do bundle inicial e chunks das rotas alteradas em builds equivalentes. Para renderização e interação, comparar a mediana de três execuções em cenários idênticos, com dados, viewport, cache e dispositivo registrados. Regressão acima de 10% exige investigação e aceite explícito; não calcular percentuais sobre uma baseline nula ou instável.
- [ ] Prévia/cancelamento não geram escrita; aplicação altera somente preferências editadas. Campos legados de badges não recebem exclusões por efeito colateral.
- [ ] Meta de usabilidade: pelo menos 4 de 5 participantes concluem as tarefas principais sem ajuda; nenhum bloqueio crítico. É um gate exploratório, não comprovação estatística de satisfação.
- [ ] Changelogs do repositório/site e memória de IA refletem o entregue; pendências manuais permanecem claramente separadas.

## 12. Orientações para a IA que implementar

- Este arquivo é um plano, não evidência de implementação ou de testes passados. Reinspecionar Git e código antes de começar: a baseline pode mudar.
- Preservar alterações do usuário. Não assumir autorização para push, deploy, exclusão de dados ou mudança de plano comercial por existir uma proposta de release aqui.
- Reutilizar hooks de domínio, contratos de datas, fila de sincronização, serviços de fotos, notificações, billing e exclusão de conta. A UI não deve reintroduzir gravação integral de estado ou regras de negócio duplicadas.
- Primeiros arquivos de integração: `src/App.tsx`, `src/components/Sidebar.tsx`, `Topbar.tsx`, `PageScaffold.tsx`, `PageHero.tsx`, `GlassCard.tsx`, `ThemeController.tsx`, `src/index.css`, `src/lib/utils.ts` e `src/data/core/nav-items.ts`.
- Temas: `src/data/themes.ts`, `src/pages/Customizacao.tsx`, `src/components/CriadorTemas.tsx`, `src/services/themeStorage.ts`, `src/context/appState.ts` e entitlements em `src/billing`.
- Badges: os consumidores e contratos enumerados nas seções 2 e 7. Pesquisar novamente antes de excluir exports/assets.
- Não ampliar esta reformulação para remoção de XP, níveis, missões, streaks, recursos PRO ou funcionalidades de saúde. Mudanças assim precisam de uma decisão adicional do usuário.
- Revisões de conteúdo clínico, preços e contatos de emergência não fazem parte desta mudança visual; qualquer alteração factual nesses conteúdos exige verificação específica.
- Trabalho manual previsto: validar a direção visual, recrutar participantes e testar dispositivos/contas que não estejam disponíveis ao executor. Não marcar esses gates como concluídos por inferência.
- Ao terminar cada fase, registrar arquivos alterados, testes executados, evidências, limitações e próximo passo. Ao entregar, atualizar a memória geral sem substituir o histórico da auditoria anterior.

## Resultado esperado

Uma aplicação com o mesmo conjunto de funções, mas navegação previsível, registro diário rápido, progresso sem medalhas e aparência consistente. A personalização continua existindo; deixa de competir com leitura, acessibilidade e execução das tarefas.
