# Markdown no Laboratório

**Natureza** — registro de verificação do frontend.
**Data** — 04/12/2026.

A chegada exibiu **Entrar em Yavin**. A jornada partiu de `#/mapa` no Ego Browser, com o Vite do projeto e uma resposta simulada restrita à aba de verificação.

| Ação | Resultado observado |
| --- | --- |
| Expandir os materiais do chat. | A prévia continuou usando `content`, com o truncamento de 180 caracteres já existente. |
| Abrir o material com `raw_content`. | O Laboratório renderizou título, ênfase, lista e tabela. O link relativo apontou para a origem correta. Um elemento HTML embutido foi ignorado e um link com protocolo fora de HTTP/HTTPS ficou sem destino. |
| Selecionar o material com `raw_content: null`. | O Laboratório exibiu `content` com a sintaxe Markdown preservada como texto. |
| Voltar à conversa. | O chat retornou com os materiais da resposta expandidos. |

Os 14 testes do frontend e o build passaram. Nenhuma mensagem foi enviada, e a aba isolada foi encerrada.
