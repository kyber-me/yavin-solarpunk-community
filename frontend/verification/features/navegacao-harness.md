# Navegação do Harness

O painel do Harness abre pelo último item da navegação superior do atelier. A página mantém o cabeçalho e, em telas maiores, o menu lateral. O usuário pode escolher outra seção pelo menu ou voltar à página anterior pelo navegador.

## Pré-requisitos

Use uma instância local da SPA com acesso do Idealizador ativo. Para iniciar sem sessão, abra `#/admin` e confirme que o formulário de acesso é exibido. Após a validação da palavra-chave, o Território abre em `#/mapa`. Mantenha a palavra-chave fora da evidência.

## Como verificar com o Ego Browser

| Ação na interface | Resultado esperado |
| --- | --- |
| No Território ou no Laboratório, acione **Harness** no cabeçalho. | A rota muda para `#/admin`, o título do painel recebe foco e **Harness** fica marcado como página atual. O cabeçalho continua visível, assim como o menu lateral nas telas maiores. |
| No painel, selecione **Território** ou **Laboratório** no menu. | A seção escolhida abre. Se o chat estava aberto com um rascunho no Território, ambos são preservados ao voltar. |
| Abra o Harness a partir de uma seção e use **Voltar** no navegador. | A seção anterior é restaurada pelo histórico. |
| Em uma janela de 320 px de largura, abra o Harness. | Todos os itens do cabeçalho ficam acessíveis sem rolagem horizontal. |
| Com a sessão ativa, abra diretamente `/admin`. | O painel abre com a navegação do atelier. |
