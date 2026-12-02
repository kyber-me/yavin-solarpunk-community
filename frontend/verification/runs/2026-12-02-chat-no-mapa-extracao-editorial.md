# Verificação da extração do bloco editorial

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Verificação de `chat-chamada-editorial` e `chat-bancada` a partir de `#/mapa` em uma janela de desktop com 1470 px de largura. [Mapa de funcionalidades](../features/chat-no-mapa.md)

| Ação | Resultado observado |
| --- | --- |
| Abrir **Conversar** no mapa normal. | O bloco editorial permaneceu visível, o link **Abrir a bancada** sumiu e o título do chat recebeu foco. |
| Recolher pelo `Escape`, por **Fechar chat** e por **Recolher chat**, reabrindo o painel entre tentativas. | O link reapareceu nos três casos e o foco voltou para **Abrir chat**. |
| Expandir e recolher o mapa com o chat fechado. | O bloco foi ocultado no modo expandido e reapareceu com o link no modo normal. |
| Ativar **Abrir a bancada** e depois **Voltar ao território**. | A bancada abriu em `#/laboratorio` com foco no título do chat. Ao voltar a `#/mapa`, o título do mapa recebeu foco e o link ficou disponível. |
| Abrir a visita pública após passar pelo atelier e recarregar a página. | Nos dois casos, o mapa público estava visível e o bloco editorial e o chat ficaram fora da interface pública. |

Os 11 testes do frontend e o build passaram. O Vite emitiu o aviso de tamanho do bundle.
