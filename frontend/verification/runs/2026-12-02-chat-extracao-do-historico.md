# Verificação da extração do histórico de mensagens

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Abri o chat pelo mapa do atelier (`#/mapa`). Para controlar carregamento, falha e recuperação, simulei apenas as respostas de leitura das mensagens dentro da aba de teste. O diretório usou a API local. [Roteiro do chat no mapa](../features/chat-no-mapa.md)

- Enquanto a primeira leitura aguardava resposta, o histórico exibiu o status de carregamento e o compositor ficou desabilitado.
- Uma resposta HTTP 500 exibiu o alerta no histórico. **Tentar novamente** iniciou uma segunda leitura e restaurou o status de carregamento.
- A segunda leitura exibiu 24 mensagens de teste, reabilitou o compositor e rolou até o fim do histórico. Com foco no histórico, `Home` e `End` levaram ao início e ao fim. A navegação para o laboratório preservou as mensagens sem disparar outra leitura.
- Ao recarregar o laboratório, a aba voltou a usar a leitura real das mensagens e exibiu o histórico da API local.

Os 11 testes do frontend e o build passaram. O Vite emitiu o aviso de tamanho do bundle.
