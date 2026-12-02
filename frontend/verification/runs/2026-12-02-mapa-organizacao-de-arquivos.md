# Verificação da organização dos arquivos do mapa

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

Usei a SPA local em uma janela de desktop de 1470 px, com acessos diretos ao atelier (`#/mapa`) e à visita pública (`#/visita`). Nas duas rotas, a arte do mapa estava visível e o navegador carregou `styles.css` antes de `features/map/map.css`.

- No atelier, reduzi o zoom de 100% para 90%, desloquei a cena pelo teclado e usei **Centralizar mapa**. A cena voltou ao centro com zoom de 90%.
- **Expandir mapa** ajustou o zoom para 65%, e **Recolher mapa** voltou a 100%.
- Na jornada de [chat no mapa](../features/chat-no-mapa.md), **Abrir a bancada** sumiu quando o chat abriu e voltou ao fechá-lo com `Escape`. O foco voltou a **Abrir chat**.
- Na visita pública, o mapa iniciou em 100% e o controle **Afastar mapa** ajustou o zoom para 90%.

Os 11 testes e o build do frontend passaram. O Vite emitiu o aviso de tamanho do bundle.
