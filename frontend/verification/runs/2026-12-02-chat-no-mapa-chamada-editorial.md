# Visibilidade de Abrir a bancada com o chat aberto

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

**Resultado** — o percurso `chat-chamada-editorial` passou na SPA local em uma janela de desktop com 1470 px de largura, a partir de `#/mapa`. [Roteiro do chat no mapa](../features/chat-no-mapa.md)

| Ação | Resultado observado |
| --- | --- |
| Conferir o mapa normal e abrir **Conversar**. | O link **Abrir a bancada** estava visível com o chat recolhido. Ao abrir o chat, o link saiu da interface e o bloco editorial permaneceu visível com seu texto. |
| Ir ao **Laboratório** pelo menu e voltar ao território. | O painel permaneceu visível no laboratório. Ao voltar a `#/mapa`, o chat continuou aberto e o link editorial continuou oculto. |
| Recolher por `Escape`, **Fechar chat** e **Recolher chat**, reabrindo entre tentativas. | Nos três casos, o link reapareceu e o foco voltou para **Abrir chat**. |
| Expandir e recolher o mapa com o chat fechado. | O bloco editorial ficou oculto no mapa expandido e voltou com o link no mapa normal. |
| Ativar **Abrir a bancada**. | A bancada abriu em `#/laboratorio` com o painel de conversas visível. |

Os 11 testes do frontend passaram. O build parou em `ManifestoPage.tsx` por uma referência a `conceptsUrl` já presente no `HEAD`.
