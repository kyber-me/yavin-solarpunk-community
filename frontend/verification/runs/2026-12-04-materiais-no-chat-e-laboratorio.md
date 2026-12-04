# Materiais no chat e no Laboratório

**Natureza** — registro de verificação do frontend.
**Data** — 04/12/2026.

A verificação usou o Ego Browser e o Vite já aberto neste checkout. A tela de chegada exibiu **Entrar em Yavin**. A jornada começou em `#/mapa`, com respostas sintéticas de listagem e histórico fornecidas somente na aba de teste. A conversa continha uma resposta com duas chamadas de pesquisa web que retornavam a mesma URL e uma consulta à base de conhecimento.

| Ação | Resultado observado |
| --- | --- |
| Abrir o chat e expandir os materiais da resposta com referências. | A resposta mostra um material web e os trechos da base de conhecimento. |
| Abrir o material web. | O Laboratório recebe o foco no título. O material tem link para a fonte, texto e as duas consultas associadas. |
| Fazer uma anotação, selecionar a base de conhecimento e voltar ao material web. | O material interno mostra o texto sem link e com sua própria anotação vazia. O material web recupera a anotação digitada. |
| Usar **Voltar à conversa**. | O Território volta a mostrar o chat aberto com os materiais ainda expandidos. |

A suíte do frontend passou com 14 testes e o build completou. A integração com a API real e o acesso pela palavra-chave ficaram fora desta rodada. A aba de verificação foi encerrada.

Após a jornada, um teste em memória do presenter salvo confirmou os dois formatos de `results`. Uma leitura da API local em execução ainda devolveu duas mensagens `tool` brutas e nenhum `refs`. A API não foi reiniciada e a renderização com histórico real ficou pendente.
