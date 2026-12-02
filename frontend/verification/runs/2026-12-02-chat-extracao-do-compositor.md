# Verificação da extração do compositor do chat

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Usei acesso direto a `#/mapa` e abri o chat em uma conversa disponível na SPA local. [Roteiro do chat no mapa](../features/chat-no-mapa.md)

- O compositor exibiu o rótulo acessível **Mensagem para Silas**. **Enviar mensagem** ficou desabilitado quando o rascunho estava vazio ou continha apenas espaços.
- `Shift+Enter` inseriu uma quebra de linha sem submeter o formulário. `Enter` e o botão **Enviar mensagem** dispararam uma submissão cada. Interceptei os dois eventos antes do manipulador de envio para evitar gravar mensagens de teste.
- O rascunho permaneceu ao ir de `#/mapa` a `#/laboratorio`, voltar ao mapa e reabrir o chat. `Escape` recolheu o painel e devolveu o foco a **Abrir chat**. Limpei o rascunho de teste ao concluir a rodada.

Os 11 testes do frontend e o build passaram. O Vite emitiu o aviso de tamanho do bundle.
