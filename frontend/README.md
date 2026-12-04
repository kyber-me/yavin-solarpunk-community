# Yavin · Oficina de futuros possíveis

**Natureza:** guia de desenvolvimento e referência da interface.

SPA local em React + TypeScript + Vite. A segunda proposta de redesign foi implementada
em 05/11/2026 e recebeu avaliação positiva do Idealizador quanto à identidade. A estação científica v3
continua sendo a arte aprovada. Refinamentos de composição continuam sendo feitos incrementalmente.

```sh
cd frontend
npm install
npm run dev
```

Abra a URL informada pelo Vite. Para validar tipos e gerar a versão estática:

```sh
npm run build
```

## Composição e navegação

- **Protótipo de chegada — 08/11/2026:** `/` abre o observatório de futuros,
  com luneta interativa e som habilitado por padrão, silenciável e sujeito às
  regras do navegador. `Entrar em Yavin` leva a `#/visita`,
  uma prévia do mapa sem chat. A paisagem foi gerada e aprovada como direção
  artística também para futuras artes do mapa. Visor e interação continuam em
  refinamento. [Direção e referências](sketches/direcao-artistica.md) ·
  [Estado e limites](sketches/chegada/README.md).
- O atelier continua acessível diretamente em `#/mapa` e `#/laboratorio`.
  Essa separação visual local não implementa autenticação ou estado público no backend.
- O menu superior inclui **Manifesto**, em `#/manifesto`: leitura do documento
  de referência original, com arte própria, negritos e itálicos preservados e
  destaque para “Somos solarpunks porque as únicas outras alternativas são a
  negação ou o desespero.” [Registro](sketches/manifesto/README.md).
- Entrada do atelier editorial, com chamada para abrir as conversas, referência visual da
  oficina solar urbana e primeiro campo de investigação: energia.
- Mapa interativo em um módulo próprio; edifício e título levam ao laboratório.
- Cabeçalho e navegação lateral entre `#/mapa` e `#/laboratorio`; no celular,
  a navegação permanece no cabeçalho.
- Controle **Conversar** no mapa normal ou expandido abre um drawer recolhível.
  No desktop ele fica ao lado do mapa; no tablet é uma camada lateral e no celular
  uma camada inferior. Fechar ou Escape recolhe o chat antes de recolher o mapa.
- Laboratório exibe “Em construção”, uma ilustração de semeadura e um link de
  retorno ao Território. O painel de conversas fica no mapa. A [arte aprovada](src/assets/laboratorio-semeadura.png)
  foi criada com ImageGen a partir da chegada e do manifesto como referências
  visuais. Uma pessoa e um robô agrícola semeiam juntos em uma cena 3D com
  vegetação tropical, luz quente e fundo transparente.
- Conteúdo de referência identificado como tal, sem métricas, atividades ou agentes
  fictícios para preencher a interface.

## Conversas e integração

O PostgreSQL é a fonte dos históricos.
O frontend não lê nem grava conversas, mensagens ou rascunhos no `localStorage`.
A chave antiga `yavin.conversations.v1` é removida ao abrir; registros locais antigos
não são importados nem exibidos. Rascunhos existem apenas na memória da página.

O backend define os contratos, sempre no envelope `{ data, error }`:

- `GET /agents`: catálogo de participantes disponíveis com `id`, `name` e
  `public_description` (texto público ou `null`); atualmente apenas Silas.
- `POST /conversation/create` devolve `conversation_id` e `thread_id` no `201`
  e em `error.details` no `409 CONVERSATION_ALREADY_ACTIVE`.
- `GET /conversations?sender_id=idealizador` devolve os dois IDs em cada
  conversa, incluindo as inativas. A listagem segue `next_offset`.
- `GET /threads/{thread_id}/messages?sender_id=idealizador` verifica participação
  e devolve o checkpoint mais recente. A interface consulta a rota ao selecionar
  a conversa, exibe mensagens humanas e de IA na ordem recebida e omite o horário
  quando lê o checkpoint.
- Só `404 CHECKPOINT_NOT_FOUND` aciona a consulta paginada a
  `GET /conversations/{conversation_id}/messages` para preservar mensagens
  relacionais antigas. Se o histórico relacional também estiver vazio, a conversa
  fica pronta para o primeiro envio.
- `POST /conversation/message`: recebe `conversation_id`, `sender_id` e `message` como
  texto. Após sucesso ou falha, a interface consulta o histórico novamente: a entrada
  pode ter sido gravada mesmo se o agente falhar. Não cria mensagens provisórias.

A seleção, rascunhos e erros são estado de sessão. Recarregar busca os registros no
servidor. Títulos são derivados do participante; não há título personalizado salvo
somente no navegador. Conversas encerradas são consultáveis, com envio bloqueado.
Reuniões ficam indisponíveis até existir persistência; não criam registros locais.

O projeto Python está em `../backend/`. Para executar a API em outro terminal,
use `cd backend` a partir da raiz e `uv run python main.py`. A migração de pasta
não altera os contratos HTTP.

A URL da API vem de `VITE_API_URL` e usa `http://127.0.0.1:8000` por padrão.
O painel permanece montado ao visitar o Laboratório e voltar ao mapa. Enter envia
e Shift + Enter insere uma linha; uma resposta em andamento permanece vinculada à conversa de origem.

Na visita pública (`#/visita`), **Área do Idealizador** abre o login provisório.
Após a validação pelo backend, o fluxo retorna ao atelier em `#/mapa`; o link
**Harness** é o último item da navegação superior do atelier. O painel mantém
o cabeçalho e o menu lateral nas telas maiores. A palavra-chave está somente em
`backend/.env` como `IDEALIZADOR_ACCESS_KEY`. Esse acesso é um mock de
desenvolvimento e não substitui autenticação real.

### Verificação

```sh
npm test
npm run build
```

Os 13 testes do frontend e o build passaram. A verificação com API simulada
cobriu abertura da conversa, atualização após sucesso ou falha no envio,
fallback relacional e troca de conversa durante o envio.
[Registro da verificação simulada](verification/runs/2026-12-02-historico-por-thread.md).

Em 03/12, um envio real pelo Ego Browser usou Silas e o PostgreSQL do projeto.
Após recarregar, o chat exibiu oito mensagens do checkpoint, incluindo as seis
que também existiam na tabela relacional. A conversa consultada era a única
listada para o Idealizador e não exercitou sobreposição parcial.
[Registro da verificação real](verification/runs/2026-12-03-historico-thread-silas-postgresql.md).

## Mapa e acessibilidade

O botão **Expandir** ocupa toda a área disponível, preservando o cabeçalho e o
menu lateral. **Recolher** ou Escape retornam à composição editorial. Cada entrada
no modo expandido define o zoom em 65%; o modo normal inicia e retorna em 100%.
Depois da troca, os controles de zoom continuam livres. Ao visitar o laboratório
e voltar, o modo expandido é preservado na sessão.

Silas aparece como figura estática junto à estação, no mesmo plano de pan e zoom.
Clicar nele ou ativá-lo pelo teclado abre a conversa individual no drawer, mesmo
quando a aba de reuniões estava selecionada. O avatar amarelo do mesmo personagem
aparece no chat. [Estudos e aplicação](sketches/silas/README.md).

O mapa preserva a perspectiva fixa, zoom de 65% a 100%, panning limitado, gesto de
arraste com mouse ou toque e área interativa SVG sobre a arte transparente.

Com o mapa focado: setas deslocam, Shift amplia o passo, `+`/`−` alteram zoom,
Home centraliza e Escape encerra o gesto. A roda também altera o zoom. Seleção e
arraste nativo são bloqueados apenas no mapa; textos e campos de conversa continuam
selecionáveis.

Há link para pular ao conteúdo, foco visível, foco transferido nas mudanças de rota,
nomes acessíveis para controles e respeito a movimento reduzido. A página inicial
rola em telas menores; o histórico do chat tem rolagem independente. O compositor
se adapta também à altura reduzida da janela.

## Componentização

- **Responsabilidade.** Extraia um componente quando ele tiver uma função clara na
  interface. O mapa cuida da cena e dos controles espaciais, o painel de conversas
  cuida do diretório, do histórico e do compositor, e o atelier coordena a navegação
  entre eles. [Thinking in React](https://react.dev/learn/thinking-in-react)
- **Escopo do estado.** Mantenha o estado perto de quem o usa. Eleve-o ao ancestral
  comum mais próximo quando vários componentes precisarem se coordenar. Pan e zoom
  ficam no mapa. A abertura do chat fica no atelier, que coordena o botão, a
  visibilidade do painel e o foco. A conversa ativa e os rascunhos ficam no painel,
  que permanece montado ao alternar entre mapa e laboratório.
  [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- **Reúso.** Compartilhe código quando houver usos concretos com o mesmo comportamento.
  A visita pública e o atelier usam `MapView` para a mesma cena e os mesmos gestos,
  com controles de conversa disponíveis no atelier.
  [Thinking in React](https://react.dev/learn/thinking-in-react)
- **Desempenho.** Quando a motivação for reduzir re-renderizações, meça a interação
  antes de decidir onde intervir. Uma divisão em componentes, por si só, não
  impede que descendentes renderizem quando o estado do ancestral muda.
  [Render and Commit](https://react.dev/learn/render-and-commit) ·
  [React Profiler](https://react.dev/reference/react/Profiler)

Agrupe em `src/features/<funcionalidade>/` os componentes, hooks e estilos que
pertencem à mesma funcionalidade. Use um arquivo por componente e crie uma
subpasta quando ele tiver arquivos próprios que precisem ficar juntos. As telas
compõem a funcionalidade pelo componente de entrada, como `MapView`. Componentes
usados por funcionalidades distintas ficam em `src/components/`. Por exemplo,
`WorkshopReference` atende ao editorial do mapa.

## Organização e referências

- `src/main.tsx`: estrutura e navegação.
- [`src/features/map/`](src/features/map): `MapView`, bloco editorial, controles,
  câmera e gestos em `useMapPan` e estilos do mapa. Em `main.tsx`, `map.css` é
  importado após `styles.css` para preservar a ordem da cascata.
- [`src/features/chat/`](src/features/chat): `ConversationPanel` reúne o diretório
  e as mensagens. `CreateConversationForm` cuida da criação, `conversations.ts`
  contém os tipos de apresentação e remove a chave local legada, e `chatApi.ts`
  reúne os contratos e a leitura paginada do servidor.
- `src/components/WorkshopReference.tsx`: imagem de referência e legenda.
- `src/styles.css`: tokens e estilos compartilhados.
- [Origem dos assets](src/assets/README.md).
- [Registro e capturas do redesign](sketches/redesign-oficina-v2.md).

Barlow Condensed, Space Grotesk e DM Mono são carregadas pelo Google Fonts, com
fallbacks locais. A luneta da chegada usa Three.js com renderização transparente,
geometria e iluminação locais. O mapa existente permanece em 2D.

## Histórico e estudos visuais

**Natureza:** referências visuais e registros de desenvolvimento, reunidos aqui a
partir da revisão editorial do README público em 06/11/2026.

A primeira tentativa de redesign foi rejeitada por conservar a composição anterior
e concentrar mudanças em cores e detalhes. O
[prompt e a avaliação](../dev/project/redesign-yavin-oficina-de-futuros-prompt.md)
preservam os critérios dessa revisão. A segunda proposta recebeu avaliação positiva
quanto à identidade; sua composição, capturas e verificações estão no
[registro do redesign](sketches/redesign-oficina-v2.md).

- [Conceito de plataforma v2](sketches/yavin-platform-concept-v2.svg): direção
  anterior para organização do atelier.
- [Estação científica v3](sketches/laboratorio-v3.md): modelo visual aprovado e
  origem da arte integrada ao mapa.
- [Conceito inicial](sketches/yavin-frontend-concept.svg): exploração anterior,
  preservada para comparação.
- [Referência atmosférica](sketches/tumblr_na42u3YMgH1s1rw00o6_1280.jpg): inspiração
  para um possível mapa futuro.
- [Chat no mapa](sketches/chat-drawer.md): decisão de interface e verificações.
- [Silas](sketches/silas/README.md): estudos do personagem, prompts e aplicações.

A foto principal do README público utiliza o mesmo asset
`src/assets/oficina-solar.jpg` da interface, sem duplicar o arquivo. Sua origem e
natureza de referência visual estão descritas no [registro dos assets](src/assets/README.md).

## Retomada após a sessão de 07/11/2026

API (8000) e Vite (5173) foram encerrados por solicitação do Idealizador; as portas
foram conferidas livres. A aba de resultado foi deixada para consulta, mas o site
não responde até os servidores serem iniciados novamente. Não há tarefa rodando
em segundo plano a ser retomada pelo assistente.

O envio real de dois turnos foi feito por HTTP em processo; o navegador verificou
recarga/retomada do histórico e fez QA controlado do compositor, sem novas chamadas
ao modelo. Envio real pelo compositor ainda é uma pendência, distinta da validação
já concluída do backend. Consulte [o ponto de retomada](../dev/retomada-2026-11-07.md).

Para os erros de Keychain observados no ambiente, testes e build passaram com
`NODE_OPTIONS='--use-bundled-ca --no-use-system-ca'` apenas no comando; TLS segue
habilitado e nenhuma configuração permanente do Node foi alterada.
