# Backlog de Padronizacao da IU

Base de referencia: pagina de temas em [src/pages/Customizacao.tsx](src/pages/Customizacao.tsx).

## Lote atual

- Foundation compartilhada criada em [src/components/PageScaffold.tsx](src/components/PageScaffold.tsx).
- Telas harmonizadas neste lote:
  - [src/pages/Ajuda.tsx](src/pages/Ajuda.tsx)
  - [src/pages/Changelog.tsx](src/pages/Changelog.tsx)
  - [src/pages/Config.tsx](src/pages/Config.tsx)

## Proximo lote: baixo risco

- [src/pages/Compartilhar.tsx](src/pages/Compartilhar.tsx)
  - alinhar hero e agrupamentos de configuracao ao novo scaffold
  - manter preview/canvas sem alterar logica
- [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx)
  - reduzir variacoes de header local
  - consolidar cards de atalhos e blocos informativos
- [src/pages/Sobre.tsx](src/pages/Sobre.tsx)
  - migrar secoes repetidas para primitives compartilhadas

## Lote medio risco

- [src/pages/Refeicoes.tsx](src/pages/Refeicoes.tsx)
- [src/pages/XPPage.tsx](src/pages/XPPage.tsx)
- [src/pages/Desafios.tsx](src/pages/Desafios.tsx)
- [src/pages/NotificacoesAjuda.tsx](src/pages/NotificacoesAjuda.tsx)

Objetivo:
- padronizar hero, labels de secao, paineis e estados vazios
- preservar comportamento, handlers e estrutura de dados

## Lote alto risco

- [src/pages/Calendario/index.tsx](src/pages/Calendario/index.tsx)
- [src/pages/Passos.tsx](src/pages/Passos.tsx)
- [src/pages/Saude/index.tsx](src/pages/Saude/index.tsx)
- [src/pages/Treinos/index.tsx](src/pages/Treinos/index.tsx)
- [src/pages/MentalPage/index.tsx](src/pages/MentalPage/index.tsx)

Objetivo:
- aplicar o mesmo sistema visual com overrides locais
- evitar que estilos globais prejudiquem grids, mapa, cronometros e trackers

## Criterios de aceite por tela

- nenhuma funcionalidade removida
- build sem erros
- validacao visual em mobile e desktop
- contraste consistente em claro e escuro
- superfices e hierarquia alinhadas ao padrao novo