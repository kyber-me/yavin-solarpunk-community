# Verificação da organização dos arquivos do chat

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Usei acesso direto a `#/mapa` na SPA local e uma conversa já disponível no diretório. [Roteiro do chat no mapa](../features/chat-no-mapa.md)

- **Conversar** abriu o painel no mapa e transferiu o foco para o título.
- **Iniciar conversa** exibiu o formulário e o catálogo trouxe Silas. **Cancelar** fechou o formulário.
- Um rascunho temporário permaneceu no compositor ao ir de `#/mapa` a `#/laboratorio` e voltar ao mapa.
- `Escape` recolheu o painel e devolveu o foco a **Abrir chat**. Ao reabrir, o rascunho continuava presente. Limpei o texto temporário ao concluir o exercício.

A rodada usou a API para leitura, sem criar conversa ou enviar mensagem. Os 11 testes e o build do frontend passaram. O Vite emitiu o aviso de tamanho do bundle.
