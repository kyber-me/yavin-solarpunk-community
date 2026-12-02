# Chat no mapa

O usuário pode abrir e recolher o painel de conversas no mapa do atelier, no modo normal ou expandido, chegar à conversa com Silas pelo atalho junto à estação e alternar entre o mapa e a bancada.

## Subfuncionalidades

- `chat-abrir` — abre o painel pelo botão **Conversar** e transfere o foco para o título.
- `chat-recolher` — recolhe o painel com `Escape`, **Fechar chat** ou o próprio botão **Conversar** e devolve o foco ao controle no mapa.
- `chat-silas` — abre o painel direto para uma conversa disponível com Silas ou para o formulário de criação com preferência por ele.
- `chat-bancada` — leva à bancada com o painel de conversas visível e preserva a abertura do chat ao voltar ao mapa.
- `chat-chamada-editorial` — oculta **Abrir a bancada** enquanto o chat está aberto e restaura o link ao recolher o painel no mapa normal. O bloco editorial permanece visível nesse modo.

## Como chegar pela interface

- **Desde a chegada.** Em `/`, ative **Entrar em Yavin**. Na visita pública (`#/visita`), abra **Área do Idealizador**. Em `#/acesso`, preencha **Palavra-chave** e acione **Entrar**. Após a validação, o atelier abre em `#/mapa`.
- **Do atelier.** Selecione **Território** na navegação. Para verificar apenas o trecho do atelier, também é possível abrir `#/mapa` diretamente.
- **Dentro do mapa.** No módulo **Território em formação**, use **Conversar** ou **Conversar com Silas** junto à estação. Ambos os caminhos estão disponíveis no mapa normal e no expandido.
- **Do mapa à bancada.** **Laboratório** na navegação superior ou lateral, a estação ou o título do laboratório no mapa e **Investigar com Silas** levam a `#/laboratorio`. No mapa normal com o chat recolhido, **Abrir a bancada** também leva a essa rota. Na bancada, **Voltar ao território** ou **Território** leva a `#/mapa`.

## Como verificar com o Ego Browser

**Pré-requisitos.** Abra a SPA local em uma aba de verificação. Para percorrer o acesso desde a chegada, a API deve estar disponível e o Idealizador deve preencher a palavra-chave na interface.

| Ação na interface | Resultado esperado |
| --- | --- |
| Em `/`, ative o botão **Entrar em Yavin**. | A rota muda para `#/visita`. O mapa está visível e o controle de chat está ausente. |
| Abra o link **Área do Idealizador**. | A rota muda para `#/acesso` e o campo **Palavra-chave** aparece. |
| Após o Idealizador preencher **Palavra-chave**, acione **Entrar** ou observe o envio feito pelo Idealizador. | Após a validação, a rota muda para `#/mapa`. A região **Mapa do laboratório** está visível e **Abrir chat** indica `aria-expanded="false"`. |
| Ative **Conversar**, cujo nome acessível é **Abrir chat**. | O painel aparece, o título **Vamos pensar juntos.** recebe o foco e o botão indica `aria-expanded="true"`. A rota permanece em `#/mapa`. |
| Com o foco no painel, pressione `Escape`. | O painel recolhe, o mapa permanece visível, e o foco retorna ao botão **Abrir chat**, com `aria-expanded="false"`. |

Para verificar `chat-chamada-editorial` e `chat-bancada` no desktop, parta do mapa normal em `#/mapa` com o chat recolhido.

| Ação na interface | Resultado esperado |
| --- | --- |
| Localize **Abrir a bancada** e abra o chat. | O link some. O bloco **Oficina de futuros possíveis**, seu texto e o painel de conversas ficam visíveis. |
| Com o chat aberto, ative **Laboratório** na navegação principal. | A rota muda para `#/laboratorio`, o mapa sai de vista e o painel continua visível, com foco no título. |
| Ative **Voltar ao território**. | A rota volta a `#/mapa`, com o chat ainda aberto e o link editorial oculto. |
| Recolha o chat com `Escape`. Repita a abertura e o recolhimento com **Fechar chat** e com **Recolher chat**. | **Abrir a bancada** reaparece a cada fechamento. O foco retorna a **Abrir chat**. |
| Expanda o mapa com o chat recolhido e depois volte ao mapa normal. | O bloco editorial inteiro fica oculto no mapa expandido e reaparece com o link no mapa normal. |
| Ative **Abrir a bancada** com o chat recolhido. | A rota muda para `#/laboratorio` e o painel de conversas fica visível. |

Em rodadas adicionais, reabra o painel para conferir cada resultado. Teste o recolhimento pelo botão **Fechar chat** e pelo controle **Conversar**, cujo nome acessível com o painel aberto é **Recolher chat**. Em seguida, use **Expandir mapa**, abra o chat e confirme que o primeiro `Escape` recolhe apenas o painel. Para o atalho **Conversar com Silas**, confirme o destino esperado de acordo com as conversas disponíveis na sessão.

## Armadilhas

- A visita pública termina em `#/visita` e apresenta Silas como figura estática. O atalho de conversa fica no atelier.
- Mantenha a palavra-chave fora da evidência. Registre a rota, a visibilidade do painel, o foco e o estado de `aria-expanded`.
- A abertura e o recolhimento dispensam criar uma conversa ou enviar mensagens. A seleção de uma conversa existente pelo atalho de Silas depende dos dados disponíveis na API.
- **Conversar com Silas** junto à estação abre o painel em `#/mapa`. **Investigar com Silas** leva à bancada em `#/laboratorio`.
