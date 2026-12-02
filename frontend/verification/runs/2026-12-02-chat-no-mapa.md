# Exercício do chat no mapa em 02/12/2026

**Natureza** — evidência de verificação no Ego Browser.

**Resultado** — o percurso principal de [Chat no mapa](../features/chat-no-mapa.md) passou na SPA local.

| Ação observada | Resultado |
| --- | --- |
| Em `/`, ativar **Entrar em Yavin**. | A visita pública abriu em `#/visita`, com o mapa visível e sem o controle de chat. |
| Abrir **Área do Idealizador**. | A rota `#/acesso` exibiu o campo **Palavra-chave**. |
| Submeter o formulário. | O Idealizador fez esta etapa. Ao retomar a mesma aba, o agente confirmou `#/mapa`, com o mapa visível e o painel recolhido. |
| Ativar **Abrir chat**. | O painel apareceu, o foco foi para **Vamos pensar juntos.** e `aria-expanded` mudou de `false` para `true`. |
| Pressionar `Escape` com o foco no painel. | O painel recolheu, `aria-expanded` voltou a `false` e o foco retornou a **Abrir chat**. O mapa continuou visível, na mesma rota. |

A rodada cobriu o mapa normal e o fechamento pelo teclado. As variações com os botões de fechamento, o mapa expandido e o atalho de Silas ficam para outras rodadas.

A leitura preparatória usou o Graphify em `frontend/src` para localizar a chegada, a visita, o acesso, o mapa e o chat. Os caminhos e o gerenciamento de foco foram conferidos no código. [Roteamento e atelier](../../src/main.tsx) · [Chegada](../../src/components/Arrival.tsx) · [Visita pública](../../src/components/VisitorMap.tsx) · [Acesso](../../src/components/IdealizadorLoginPage.tsx) · [Mapa](../../src/features/map/MapView.tsx) · [Painel](../../src/features/chat/ConversationPanel.tsx)
