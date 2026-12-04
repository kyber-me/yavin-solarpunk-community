# Materiais no chat e no Laboratório com a API real

**Natureza** — registro de verificação integrada do frontend.
**Data** — 04/12/2026.

O Idealizador reiniciou a API antes da rodada. A chegada exibiu **Entrar em Yavin** e o percurso partiu de `#/mapa`, usando o Vite do checkout de Yavin e uma aba isolada do Ego Browser.

| Ação | Resultado observado |
| --- | --- |
| Consultar a listagem e o histórico existente. | Ambas as leituras retornaram HTTP 200. O histórico trouxe duas chamadas de pesquisa web agrupadas em `refs` e zero mensagens brutas de ferramenta. |
| Abrir o chat e expandir os materiais das respostas. | As respostas com referências tinham materiais e prévias no chat. |
| Abrir o Laboratório e selecionar os materiais. | Cinco materiais web foram percorridos. Em todos, título, URL e texto exibidos corresponderam aos valores da mesma referência no histórico da resposta. |
| Selecionar **Voltar à conversa**. | O Território voltou a mostrar o chat com os materiais da resposta expandidos. |

O histórico real consultado não continha referências de `get_base_knowledge`. A renderização desse formato foi coberta na [rodada simulada](2026-12-04-materiais-no-chat-e-laboratorio.md). O teste usou somente leituras, sem registrar novas mensagens. A aba de verificação foi encerrada.
