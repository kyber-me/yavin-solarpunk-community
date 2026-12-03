# Histórico por thread no chat

**Natureza** — verificação de frontend.

**Data** — 02/12/2026.

**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5176/#/mapa`, com Vite da branch `codex/thread-history-contract` e API simulada no navegador.

- A conversa nova consultou sua thread. O checkpoint ausente acionou a leitura relacional. Com as duas fontes vazias, o compositor ficou disponível.
- O envio usou o ID da conversa. Em seguida, a interface consultou o ID da thread e renderizou a resposta do checkpoint, sem horário e sem o retorno da ferramenta.
- Após uma falha simulada, a interface consultou novamente a thread, mostrou o erro e exibiu a mensagem do usuário que já havia sido gravada.
- Uma conversa antiga sem checkpoint exibiu a mensagem relacional e seu horário. O `403` em outra conversa recusou o acesso sem consultar o histórico relacional.
- Troquei de conversa durante um envio e voltei antes do fim do POST. A leitura iniciada antes da conclusão foi cancelada. Ao liberar sua resposta antiga, o histórico continuou exibindo a resposta mais recente.

Os 13 testes do frontend e o build passaram. O envio real a Silas e a leitura do PostgreSQL do projeto ficaram fora da cobertura.
