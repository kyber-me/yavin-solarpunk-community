# Integração do Laboratório e do indicador de resposta

**Natureza** — verificação de frontend.

**Data** — 02/12/2026.

**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5176/#/mapa`, com o Vite da branch `codex/integrate-laboratory-chat` e API simulada no navegador.

- Abri o chat, enviei uma pergunta e confirmei que o indicador apareceu. Visitei o Laboratório durante a espera. A ilustração carregou, o foco foi para o título e o painel ficou oculto.
- Voltei ao Território. A mesma conversa, a mensagem em envio e o indicador continuaram visíveis. Ao liberar a resposta simulada, a mensagem apareceu e o indicador e o rascunho sumiram.
- Num segundo envio, simulei uma falha enquanto o Laboratório estava aberto. Ao voltar, o chat exibiu o erro, preservou o rascunho e ocultou o indicador. Escape recolheu o chat e devolveu o foco a **Abrir chat**.
- Em desktop e em 375 × 812, a arte permaneceu legível e o fundo do cartão ficou visível através do PNG. O cartão coube em 375 px. Nessa largura, a navegação superior ocupou 396 px tanto na integração quanto na `main`. O excesso de 21 px é preexistente.

Os 11 testes do frontend e o build passaram. O Vite manteve o aviso de tamanho do bundle. Login, envio real a Silas e leitura por thread ficaram fora da cobertura.
