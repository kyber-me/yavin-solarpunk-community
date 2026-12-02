# Indicador de resposta no chat

**Natureza** — verificação de frontend.
**Data** — 02/12/2026.
**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5174/#/mapa`, com o Vite da branch `codex/chat-response-indicator` e respostas simuladas da API.

- Abri o chat, enviei uma mensagem de teste e mantive a resposta pendente. O histórico exibiu “Silas está preparando uma resposta…” e o compositor ficou desabilitado.
- Alternei para outra conversa. O indicador ficou oculto e reapareceu ao voltar para a conversa de origem.
- Liberei uma resposta de sucesso. A mensagem de resposta apareceu, o indicador sumiu e o rascunho foi limpo.
- Simulei uma falha no envio por Enter. O indicador sumiu, o erro ficou visível e o rascunho foi preservado.

O envio real a Silas e a leitura dos checkpoints ficaram fora da cobertura.
