# Mapa de verificação do frontend de Yavin

**Natureza** — referência operacional de desenvolvimento.

Comece por este índice. Abra a entrada correspondente ao comportamento que você precisa verificar e siga os caminhos de usuário e os resultados esperados descritos nela.

## Pré-requisitos comuns

- Use uma instância local da SPA. Confira a URL informada pelo Vite e os comandos de execução no [guia do frontend](../../README.md).
- Use o Ego Browser para percorrer a interface. Confira na entrada os pré-requisitos de API, acesso e estado inicial.

## Convenções de verificação

- Prefira controles identificados por papel e nome acessível. Confirme o estado resultante após cada ação.
- Registre a funcionalidade, o caminho usado e os resultados observados em [runs/](../runs/). Para caminhos bloqueados, registre o passo tentado e o pré-requisito que faltou.
- Registre a cobertura de cada caminho separadamente. Se começar pelo acesso direto a uma rota, indique esse ponto de partida na evidência.

## Funcionalidades

- [Chat no mapa](chat-no-mapa.md) — percurso da chegada ao chat do atelier, abertura, recolhimento, foco e navegação entre Território e Laboratório. Inclui a visibilidade de **Abrir conversas**, o atalho de Silas e o mapa expandido.
- [Navegação do Harness](navegacao-harness.md) — acesso ao painel pelo cabeçalho do atelier, retorno pelo menu ou pelo histórico do navegador e navegação em tela estreita.
