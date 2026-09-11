# Reformulação FlexoraMind — Parte 1

Data: 2026-09-07. Escopo autorizado: implementar apenas a primeira parte e aguardar comando para a segunda e a terceira.

## Decisões e implementação

Público principal: pessoas que querem cuidar do bem-estar diário, com corpo e mente no mesmo aplicativo. Nesta etapa houve reorganização do produto e retirada da gamificação ativa, não reconstrução completa das jornadas.

| Área | Destinos e comportamento |
| --- | --- |
| Hoje | Check-in de bem-estar, acesso à rotina, diário, treinos, refeições, sono, passos e registro rápido de água. Sem carrossel, recompensas ou pressão por sequência. |
| Minha rotina | Subnavegação Hoje, Semana, Calendário e Metas. Checklist preserva os índices de dados existentes. Semana é uma leitura de check-ins/diário por data, sem novo modelo de planejamento. |
| Biblioteca | Movimento, alimentação, pausas e sono. Diário/check-in como recursos de reflexão. Medidas e suplementos em ferramentas avançadas recolhidas. |
| Evolução | Acessos ao histórico, metas, compartilhamento e relatórios existentes, sem pontuação ou competição. |
| Conta | Perfil, Configurações, Aparência e Ajuda; Ajuda agrupa Sobre e Novidades. |
| Emergência | Atalho independente `#/emergencia`, sem autenticação e com suporte offline existente. |

`src/data/core/nav-items.ts` centraliza títulos, áreas e aliases. `xp`/`desafios` abrem Evolução; `rotina` abre Checklist; `hoje` abre Dashboard. Hashes de entrada e navegação interna resolvem os aliases. Compartilhamento não aparece como destino principal ou resultado da busca, mas continua disponível dentro de Evolução.

## Retirado da experiência ativa

- Concessão de XP em treinos, metas, diário, check-in, sono e meditação.
- Missões, desafios, níveis, escudos e avisos de sequência em risco.
- Painéis e componentes obsoletos de recompensas, carrossel inicial e compartilhamento duplicado.
- Pomodoro sem consumidores; temporizadores de treino e autocuidado continuam funcionando.
- Recomendação automática de suplementos/dosagens e classificação geral de risco pelo IMC. Os registros manuais e limites de protocolos permanecem.

Arquivos de componentes removidos eram fontes recuperáveis pelo Git; nenhum dado de usuário foi removido. `xp`, `xpPhysical`, `xpMental`, `challenges`, `dailyMissions`, `streakShields` e campos legados de badges continuam no esquema/persistência para evitar exclusões por diff.

## Preservado / fora do escopo

- Firebase, Stripe, autenticação, exclusão de conta, sincronização e regras de autorização.
- Preços e limites Free/PRO; editor/catálogo de temas, fundos, treinos personalizados, refeições, lembretes e exportações existentes.
- Histórico salvo. Nenhuma migração ou limpeza de produção foi executada.
- Parte 2: reconstrução das jornadas, novo sistema visual integral, revisão completa de temas/onboarding/formulários e testes manuais de usabilidade.
- Parte 3: modelo canônico dos registros, unificação de datas/unidades, conflitos e migrações de dados, arquitetura e validação completa de plataformas.

Limitações deliberadamente mantidas para não antecipar a Parte 3: índices numéricos legados do checklist/diário, unidades históricas de hidratação em telas distintas e limite existente de 50 sessões no gravador de treino. Não tratar esses contratos como migrados. As telas secundárias foram reaproveitadas; não afirmar que toda a UI/UX foi refeita.

## Validação e entrega

Resultados finais são registrados também em `MEMORIA_IA.md`. Não houve alteração de versão: `0.55.1`, build 60. Não houve commit, push ou deploy nesta tarefa. Próxima ação: aguardar instrução explícita do mantenedor; não iniciar automaticamente as Partes 2 ou 3.
