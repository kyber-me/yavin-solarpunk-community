# Navegação do Harness no atelier

**Natureza** — verificação de frontend.

**Data** — 02/12/2026.

**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5173/#/admin`, com login e conversa simulados em uma aba de teste.

- Sem sessão, a rota exibiu o formulário do Idealizador. Após o login simulado, o Território abriu.
- No Território, abri o chat e digitei um rascunho. Selecionei **Harness** no cabeçalho. O mesmo menu superior e a navegação lateral continuaram visíveis, só **Harness** ficou marcado na navegação superior e o título do painel recebeu foco.
- Pelo menu lateral, voltei ao Território com o chat aberto e o rascunho preservado. Ao abrir o Harness a partir do Laboratório, o comando Voltar do navegador retornou à página anterior e restaurou o foco ao link **Harness**.
- Em 320 px, a navegação superior ficou dentro do cabeçalho, sem rolagem horizontal. Com a sessão de teste ativa, o endereço direto `/admin` também abriu o painel.

Os 11 testes e o build passaram. A validação com a palavra-chave real ficou fora da cobertura.
