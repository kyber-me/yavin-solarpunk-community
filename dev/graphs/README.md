# Grafo estrutural do backend

**Natureza:** referência operacional de desenvolvimento.
**Data:** 28/11/2026.

O Graphify está instalado como ferramenta isolada do usuário. Foi reaproveitada
a versão 0.9.71, adicionando o parser SQL 0.3.11; a ferramenta não faz parte das dependências da aplicação.
O projeto Python foi posteriormente movido para `backend/`. A skill de classificação continua
local ao repositório e aplica-se apenas a implementações delegadas no backend.

## Artefatos locais

- [graph.html](backend/graph.html): visualização interativa para abrir no navegador.
- [graph.json](backend/graph.json): grafo consultável.
- [GRAPH_REPORT.md](backend/GRAPH_REPORT.md): relatório gerado pelo Graphify.
- [provenance.json](backend/provenance.json): revisão Git, estado dos arquivos,
  hashes SHA-256 e resumo da geração.

`backend/` neste diretório contém artefatos gerados e está ignorado pelo Git.
O código da aplicação está em `backend/` na raiz do monorepo, separado destes artefatos.
Em outro checkout, gere os artefatos com os comandos abaixo; os links só passam
a existir depois da geração.

## Escopo e resultado verificado

Analisados 71 arquivos em `backend/`: 66 arquivos Python e 5 arquivos SQL.
Os caminhos internos do grafo são relativos a `backend/`, não à raiz do monorepo.
Inclui rascunhos Python e experimentos como `src/main.py`; sua presença no grafo
não significa que sejam código ativo ou aprovado. Nenhum módulo foi importado
ou executado durante a análise.

Excluídos frontend, documentação, prompts/base de conhecimento, JSONs de rascunho,
configurações, dependências e segredos. Não houve acesso ao PostgreSQL ou chamada
a modelo. A cobertura é de código e schema em arquivo, não de todo o backend
operacional nem de contratos frontend por HTTP.

A extração e o agrupamento produziram **479 nós, 1.029 relações e 33 comunidades**.
O grafo inclui `CallService`, `Yavinist.respond_to`, o container LangChain, o
middleware Tavily e os adapters NVIDIA e Qdrant. O JSON final tem `directed: false`;
não interpretar caminhos como sequência dirigida de execução. Relações inferidas
continuam exigindo confirmação no código. O diagnóstico final não encontrou
arestas com endpoints ausentes ou pendentes; isso não prova completude da extração.

Os símbolos de conversa e pesquisa foram conferidos no grafo. A geração não
executa a aplicação. O [registro de retomada](../retomada-2026-11-28.md) reúne as
validações locais e suas limitações.

## Reprodução

Instalação isolada, caso ainda não exista (pode requerer rede):

```sh
uv tool install --with tree-sitter-sql 'graphifyy==0.9.71'
```

Na raiz do projeto:

```sh
GRAPHIFY_OUT="$PWD/dev/graphs/backend" graphify extract backend \
  --code-only --no-cluster --no-dedup --max-workers 1 \
  --exclude .langgraph_api --exclude src/agents/base_knowledge \
  --exclude src/agents/prompts --exclude src/persistence/db/relational/draft \
  --exclude '*.json' --exclude '*.toml' --exclude '*.yaml' \
  --exclude '*.yml' --exclude '*.lock'

GRAPHIFY_OUT="$PWD/dev/graphs/backend" graphify cluster-only backend \
  --graph dev/graphs/backend/graph.json --no-label
```

`--code-only` e `--no-label` evitam extração semântica e nomeação por modelo.
O resultado usa rótulos locais de comunidades. Não execute `graphify install`
ou instale hooks para reproduzir: isso configuraria outras integrações.
Os comandos foram conferidos na versão instalada, não presumidos de outra release.

Consultas:

```sh
graphify explain WebSearchHandler --graph dev/graphs/backend/graph.json
graphify query 'CallService Yavinist respond_to' --graph dev/graphs/backend/graph.json
graphify diagnose multigraph --graph dev/graphs/backend/graph.json --json
```

## Atualidade

O grafo foi regenerado do zero em 28/11/2026 a partir do commit `40aaaa2`.
Os 71 arquivos do manifesto foram comparados byte a byte com o respectivo
conteúdo no commit. Os hashes de `provenance.json` usam caminhos relativos à raiz
do monorepo. A proveniência também registra a árvore Git de `backend/`, os hashes
dos artefatos e o resultado do diagnóstico.
Não há atualização automática.
Compare esses hashes com os arquivos
atuais e confira arquivos novos/excluídos; o commit sozinho não basta. O Graphify
mantém adicionalmente `manifest.json` e cache próprios. Após regenerar, renove a
proveniência; não reutilize a antiga para certificar um grafo novo. O JSON não
garante fidelidade comportamental e não substitui testes ou revisão dos contratos.

Referências: [repositório oficial](https://github.com/Graphify-Labs/graphify) e
[funcionamento](https://github.com/Graphify-Labs/graphify/blob/v8/docs/how-it-works.md).

# Grafo estrutural do frontend

**Natureza** — referência operacional de desenvolvimento.

O grafo cobre os arquivos TypeScript e TSX em `frontend/src`, incluindo os
módulos do mapa e do chat em `features/`. CSS e assets ficam fora da extração.
Os caminhos internos são relativos a `frontend/src`. Use as relações para
localizar dependências e confirme no código as relações relevantes. Para
verificar a navegação e o comportamento da SPA, use o
[mapa de funcionalidades](../../frontend/verification/features/README.md).

## Artefatos locais do frontend

- [graph.html](frontend/graph.html) — visualização interativa.
- [graph.json](frontend/graph.json) — grafo consultável.
- [GRAPH_REPORT.md](frontend/GRAPH_REPORT.md) — relatório de extração e agrupamento.
- [manifest.json](frontend/manifest.json) — lista de arquivos e hashes do Graphify.

Os artefatos em `dev/graphs/frontend/` são gerados localmente e ignorados pelo
Git. A geração de 02/12/2026, com Graphify 0.9.71, cobriu 24 arquivos e produziu
146 nós, 322 relações e 9 comunidades após o agrupamento. O diagnóstico confirmou
que todas as arestas referenciam nós presentes no grafo.

## Como atualizar o grafo do frontend

Na raiz de Yavin, execute com o Graphify instalado:

```sh
GRAPHIFY_OUT="$PWD/dev/graphs/frontend" graphify extract frontend/src \
  --code-only --force --no-cluster --no-dedup --max-workers 1 \
  --exclude assets --exclude '*.css' &&
GRAPHIFY_OUT="$PWD/dev/graphs/frontend" graphify cluster-only frontend/src \
  --graph dev/graphs/frontend/graph.json --no-label &&
graphify diagnose multigraph --graph dev/graphs/frontend/graph.json --json
```

`--force` refaz a varredura do código, inclusive após mudanças de caminho.
Mantenha a pasta de saída dedicada à extração estrutural. `--code-only` e
`--no-label` permitem a atualização local sem chamar modelos. Confira no
diagnóstico se `missing_endpoint_edges` e `dangling_endpoint_edges` são zero.

Regenere após mover arquivos, extrair componentes ou alterar dependências
entre módulos. A extração lê a árvore de trabalho, incluindo mudanças locais.
Use `manifest.json` para conferir os arquivos cobertos e seus hashes, pois o
commit exibido no relatório pode ser o mesmo antes e depois de edições locais.

Exemplos de consulta:

```sh
graphify explain ConversationHistory --graph dev/graphs/frontend/graph.json
graphify query 'MapView MapControls useMapPan' --graph dev/graphs/frontend/graph.json
```

# Grafo de integração HTTP

**Natureza** — piloto de integração entre os grafos estruturais.

O [arquivo de contratos](integration/http-contracts.json) registra as duas
relações verificadas no código atual:

| Cliente da SPA | Método e rota | Handler FastAPI |
| --- | --- | --- |
| `sendMessage()` | `POST /conversation/message` | `chat()` |
| `listMessages()` | `GET /conversations/{conversation_id}/messages` | `messages()` |

O [gerador](integration/build_graph.py) lê os grafos locais do frontend e do
backend, une cópias com `graphify merge-graphs` e grava apenas o
[grafo integrado](integration/graph.json). As arestas `http_contract` vão do
cliente ao handler e guardam o método, a rota e as referências ao código. O
gerador confere as evidências declaradas no cliente, o decorador da rota no
backend e a presença dos dois símbolos no grafo. A rota experimental por
`thread_id` ainda não tem consumidor na SPA.

## Como atualizar o grafo integrado

1. Se a estrutura interna de um lado mudou, atualize seu grafo com o
   procedimento correspondente neste README. A integração usa os snapshots
   disponíveis e a verificação dos contratos não atualiza os nós internos.
2. Ao alterar um contrato consumido pela SPA, atualize o método, a rota, os
   símbolos e a evidência correspondente em `integration/http-contracts.json`.
3. Na raiz de Yavin, execute:

```sh
python3 dev/graphs/integration/build_graph.py &&
graphify diagnose multigraph --graph dev/graphs/integration/graph.json --json &&
graphify explain 'sendMessage()' --graph dev/graphs/integration/graph.json &&
graphify explain 'listMessages()' --graph dev/graphs/integration/graph.json
```

Confira `missing_endpoint_edges` e `dangling_endpoint_edges` iguais a zero e
uma relação `http_contract` com o handler esperado em cada consulta. A consulta
parte dos símbolos do frontend para evitar confundir handlers com nomes iguais.
O piloto usa os snapshots locais disponíveis e valida as duas ligações no código
atual. Este README, `integration/http-contracts.json` e
`integration/build_graph.py` são versionáveis. Os grafos gerados e seus caches
ficam locais.
