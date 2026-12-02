# Piloto da skill de verificação do chat no mapa

**Natureza** — evidência de verificação no Ego Browser em 02/12/2026.

**Resultado** — abertura e recolhimento pelo teclado aprovados. Usei o [índice de funcionalidades](../features/README.md) para localizar [Chat no mapa](../features/chat-no-mapa.md) e escolhi o acesso direto ao atelier para exercitar a [skill](../../../.agents/skills/verificar-frontend-yavin/SKILL.md).

O processo do Vite na porta `5173` estava no diretório `frontend/` deste checkout. Em uma aba própria, a raiz exibiu **Entrar em Yavin**, confirmando que a instância estava pronta para o exercício.

| Ação | Resultado observado |
| --- | --- |
| Abrir `#/mapa` diretamente | Mapa visível, painel recolhido, `aria-expanded="false"`. |
| Ativar **Abrir chat** | Painel visível, `aria-expanded="true"`, foco no título **Vamos pensar juntos.** |
| Pressionar `Escape` com o foco no painel | Painel recolhido, `aria-expanded="false"`, foco de volta em **Abrir chat**. |

O mapa permaneceu visível e a rota ficou em `#/mapa` durante o exercício. A chegada foi usada para conferir a instância. A visita pública e o login pertencem ao [exercício anterior](2026-12-02-chat-no-mapa.md). Este piloto cobriu o mapa normal e o fechamento pelo teclado.
