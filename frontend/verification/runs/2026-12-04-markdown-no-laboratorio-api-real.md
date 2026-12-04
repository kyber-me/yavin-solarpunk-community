# Markdown no Laboratório com resultados reais do Tavily

**Natureza** — registro de verificação integrada do frontend.
**Data** — 04/12/2026.

A jornada partiu de `#/mapa` no Ego Browser, usando o Vite e a API locais. A listagem e o histórico responderam HTTP 200. O histórico existente trouxe duas chamadas a `web_search` e cinco materiais distintos na interface. A rodada fez apenas leituras e não enviou mensagens.

| Ação | Resultado observado |
| --- | --- |
| Expandir os materiais no chat. | As prévias conferidas corresponderam a `content` com o truncamento de 180 caracteres. |
| Abrir cada material no Laboratório. | Os cinco abriram como **Texto extraído**, com parágrafos e links. Quatro tinham títulos e listas, e dois tinham imagens no Markdown. Uma imagem foi confirmada visualmente. Nenhum desses resultados continha tabela renderizada. |
| Conferir uma leitura em desktop e a 390 px. | O texto quebrou dentro da coluna, a imagem coube na largura disponível e a página não teve rolagem horizontal. Em tela estreita, a lista de materiais vem antes do conteúdo. |
| Voltar à conversa. | O Território voltou a exibir os materiais expandidos. |

O Markdown extraído conserva elementos dos sites de origem. Em um material, havia um link de navegação do próprio site e títulos repetidos antes do artigo. O fallback para `content` foi coberto na [rodada simulada](2026-12-04-markdown-no-laboratorio.md). A aba isolada foi encerrada. As capturas com conteúdo real ficaram fora do repositório.
