# Texto extraído do Tavily no Laboratório

**Natureza** — registro de verificação do frontend.
**Data** — 04/12/2026.

A tela de chegada exibiu **Entrar em Yavin**. A jornada partiu de `#/mapa` no Ego Browser, com o Vite e a API do projeto em execução. A listagem e o histórico retornaram HTTP 200.

| Ação | Resultado observado |
| --- | --- |
| Expandir os materiais no chat. | As prévias dos resultados coincidiram com o campo `content`, com o truncamento de 180 caracteres já existente. |
| Abrir o Laboratório e percorrer os materiais. | Cinco materiais web exibiram **Texto extraído**. Para cada material, o texto do DOM coincidiu com `raw_content` e o título e a URL corresponderam ao mesmo resultado da API. |
| Simular `raw_content: null` apenas na aba de teste. | O Laboratório exibiu **Trecho retornado**, com o valor de `content` do material. |

O teste de normalização também cobre texto extraído em branco e um resultado repetido que só recebe `raw_content` na segunda ocorrência. Os 14 testes do frontend e o build passaram. A rodada fez apenas leituras e a aba isolada foi encerrada.
