# Abrir a bancada com o chat aberto

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Percurso `chat-bancada` do [mapa de funcionalidades](../features/chat-no-mapa.md). Usei acesso direto a `#/mapa` na SPA local, em uma janela de desktop com 1470 px de largura.

| Ação | Resultado observado |
| --- | --- |
| Abrir **Conversar** no mapa normal. | O painel abriu e recebeu foco. **Abrir a bancada** continuou disponível e apontava para `#/laboratorio`, assim como os links **Laboratório** da navegação. |
| Clicar em **Abrir a bancada**. | A rota mudou para `#/laboratorio`. O mapa ficou oculto e o painel continuou visível, com foco no título. |
| Clicar em **Voltar ao território**. | A rota voltou a `#/mapa`. O chat continuou aberto e a chamada editorial reapareceu. |
| Expandir o mapa com o chat aberto. | O chat continuou visível e a chamada editorial ficou oculta. |

A rodada verificou a coexistência dos caminhos e a troca de tela. A preferência por um caminho principal é uma decisão de produto. [Bloco editorial](../../src/features/map/MapEditorial.tsx) · [Composição do atelier](../../src/main.tsx:69)
