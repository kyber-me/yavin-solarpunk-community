# Laboratório em construção

**Natureza** — verificação de frontend.
**Data** — 02/12/2026.
**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5175/#/mapa`, com o Vite da branch `codex/laboratory-placeholder` e uma conversa simulada.

- Acionei **Abrir conversas** no editorial e confirmei que o painel abriu no mapa.
- Digitei um rascunho e selecionei **Laboratório** na navegação. A página exibiu “Em construção”, focou o título **Laboratório** e ocultou o mapa e o chat.
- Acionei **Voltar ao território**. O chat reabriu com o rascunho. Escape recolheu o painel e devolveu o foco a **Abrir chat**.
- Acionei **Investigar com Silas**. O painel abriu sem sair de `#/mapa`.
- Em viewport de 375 × 812, a página provisória ficou visível, com o chat oculto e sem rolagem horizontal.

A jornada desde a chegada e o acesso do Idealizador ficaram fora da cobertura.

## Após extrair o componente reutilizável

No mesmo ponto de entrada, confirmei que o Laboratório continua exibindo “Em construção” e recebe foco no título ao abrir. O chat ficou oculto e **Voltar ao território** devolveu o foco ao título do mapa. Em 375 × 812, o cartão ficou dentro da área visível, sem rolagem horizontal.
