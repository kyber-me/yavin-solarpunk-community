# Verificação da extração dos controles do mapa

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Usei os acessos diretos `#/mapa` e `#/visita` na SPA local. Nas duas rotas, conferi o percentual visível, a escala e o deslocamento da cena e a disponibilidade dos botões.

| Ação | Resultado observado nas duas rotas |
| --- | --- |
| Abrir o mapa e usar **Afastar mapa** até o limite. | O mapa iniciou em 100%, com **Aproximar mapa** desabilitado. Em 65%, **Afastar mapa** ficou desabilitado. |
| Clicar em **Aproximar mapa** a partir de 65%. | O indicador e a escala da cena passaram para 75%. |
| Deslocar a cena com a seta direita e clicar em **Centralizar mapa**. | O botão ficou disponível após o deslocamento. O clique zerou o deslocamento, manteve o zoom em 75% e voltou a desabilitar o botão. |
| Deslocar a cena com a seta para baixo e pressionar `Home`. | A cena voltou ao centro com zoom de 75%. |

No atelier, **Expandir mapa** definiu o zoom em 65% e **Recolher mapa** voltou a 100%. Os 11 testes do frontend e o build passaram. O Vite emitiu o aviso de tamanho do bundle.
