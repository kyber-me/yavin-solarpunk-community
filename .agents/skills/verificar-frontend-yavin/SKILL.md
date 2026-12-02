---
name: verificar-frontend-yavin
description: Verifica comportamentos da SPA de Yavin no Ego Browser usando o mapa de funcionalidades do projeto. Use para exercitar jornadas da interface, reproduzir regressões e registrar resultados observáveis.
---

# Verificar o frontend de Yavin

Comece pelo [índice de funcionalidades](../../../frontend/verification/features/README.md). Leia a entrada da jornada solicitada para escolher o ponto de partida, os pré-requisitos e os resultados esperados. A entrada de chat no mapa cobre o piloto.

## Launch

- A partir da raiz de Yavin, confira as portas com `lsof -nP -iTCP:5173 -iTCP:8000 -sTCP:LISTEN`. Reaproveite o Vite se o Doctor confirmar que ele serve o checkout pretendido. Preserve processos e abas do usuário.
- Se precisar de uma instância e a porta estiver livre, execute `npm run dev -- --port 5173 --strictPort` em `frontend/`. Use a URL anunciada pelo Vite. Para uma instância isolada, escolha uma porta livre e confira se a origem é aceita pela API quando a jornada depender dela.
- Se o projeto estiver sem dependências, siga o [guia do frontend](../../../frontend/README.md). Quando a jornada precisar da API, confira se ela já está disponível antes de considerar iniciar o backend. O trecho do chat por `#/mapa` requer apenas uma SPA capaz de exibir o painel.

## Doctor

1. Use o PID do Vite para conferir seu diretório de trabalho com `lsof -a -p <PID> -d cwd`. Confirme que é o `frontend/` do checkout em análise. Se houver dúvida sobre a instância, resolva antes de navegar.
2. Consulte `ego-browser skill` e siga a orientação da versão instalada. Abra a URL local em uma aba de verificação vinculada à tarefa. Na raiz, confirme que **Entrar em Yavin** está disponível. Uma página que apenas responde por HTTP ainda precisa dessa verificação de interface.
3. Em jornadas com acesso do Idealizador, confirme a disponibilidade da API local e o pré-requisito de acesso indicado na entrada. Quando for necessária a intervenção do Idealizador, entregue o controle no formulário e retome na mesma aba após a confirmação.

## Drive

- Percorra os controles reais da entrada e confira o resultado após cada ação. Prefira papéis e nomes acessíveis para localizar elementos. Use a leitura do DOM para observar foco, visibilidade e atributos quando forem critérios da jornada.
- No piloto do chat, siga o roteiro da chegada se o acesso fizer parte da rodada. Se a rodada cobrir apenas a interação do painel, comece por `#/mapa` e registre esse ponto de entrada. Confira painel inicialmente recolhido, abertura com foco no título e fechamento com `Escape` e retorno do foco ao botão.
- Ao encontrar um resultado inesperado, capture o estado observado e confira a instância antes de tentar de novo.

## Evidence

Salve um registro em [frontend/verification/runs/](../../../frontend/verification/runs/) com data, funcionalidade, ponto de entrada, ações, resultados observados e passos bloqueados ou fora da cobertura. Use um nome que preserve registros anteriores. Capture a ação e o estado resultante. Para critérios visuais, capture imagens quando acrescentarem evidência. Mantenha a palavra-chave e dados de conversas fora dos registros.

## Cleanup

Finalize o espaço da rodada conforme o guia do Ego Browser. Feche as abas criadas para a verificação, salvo se o usuário precisar continuar nelas. Encerre apenas processos iniciados pela rodada, usando a sessão ou o PID correspondente. Confira que o registro ainda existe depois da limpeza.
