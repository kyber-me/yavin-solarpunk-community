# ┌────────────────────────────────────────────────────────────────────────────────────────────────────┐
# │ Revisão de wrap_tool_call · Busca e extração no Tavily                                             │
# ├────────────────────────┬──────────────────────────────────┬────────────────────────────────────────┤
# │ Etapa                  │ Possível falha                   │ Ajuste sugerido                        │
# ├────────────────────────┼──────────────────────────────────┼────────────────────────────────────────┤
# │ Entrada do handler     │ Command não tem .content.        │ Conferir se é ToolMessage antes de ler │
# │                        │                                  │ .content.                              │
# ├────────────────────────┼──────────────────────────────────┼────────────────────────────────────────┤
# │ Seleção por score      │ max() lança ValueError quando    │ Devolver o resultado original se a     │
# │                        │ results está vazio.              │ lista estiver vazia.                   │
# ├────────────────────────┼──────────────────────────────────┼────────────────────────────────────────┤
# │ Retorno da extração    │ Texto de erro pode quebrar. Sem  │ Validar o dicionário e a lista.        │
# │                        │ results, a busca perde os        │ Devolver a busca original se a         │
# │                        │ trechos originais.               │ extração falhar.                       │
# ├────────────────────────┼──────────────────────────────────┼────────────────────────────────────────┤
# │ Junção por URL         │ URL ausente do índice faz .get() │ Conferir found antes de atualizar      │
# │                        │ devolver None.                   │ raw_content.                           │
# ├────────────────────────┼──────────────────────────────────┼────────────────────────────────────────┤
# │ Imagens da extração    │ A ausência de images gera        │ Se images for opcional, usar           │
# │                        │ KeyError.                        │ r.get("images", []).                   │
# └────────────────────────┴──────────────────────────────────┴────────────────────────────────────────┘

from langchain.agents.middleware import AgentMiddleware, ModelRequest, ModelResponse
from typing import Callable, Any

from langchain_core.messages.tool import ToolMessage
from langgraph.prebuilt.tool_node import ToolCallRequest
from langgraph.types import Command
from langchain_tavily import TavilyExtract


# Implement Strategy Design Pattern
class HandleWebSearch(AgentMiddleware):

    def __init__(self):
        super().__init__()

    def wrap_tool_call(
        self,
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage | Command[Any]]
    ) -> ToolMessage | Command[Any]:
        # 0 - O que é o objeto ToolCallRequest?
        # 1 - O que é o objeto ToolMessage?
        # 2 - O que é o objeto Command?

        result = handler(request)

        tool_name = request.tool_call["name"]
        if tool_name == "web_search":
            print("A web search tool was requested. Processing...")
            # {
            #     "url": "https://www.tc.columbia.edu/sustainability/news/stories/2022/solarpunk",
            #     "title": "Solarpunk | 2022 | News | Sustainability | Teachers College, Columbia University",
            #     "content": "Solarpunk isn’t just literature, art, and counterculture aesthetics. [...]",
            #     "score": 0.5767803,
            #     "raw_content": null,
            #     "id": "b55d5b-00"
            # }
            response = {"query": result.query}
            search_result = result.results
            filtered_search: list[Any] = [r for r in search_result if r.score >= 0.5]
            print("Filtered search results: ", filtered_search)
            response["results"] = filtered_search

            if len(filtered_search) > 0:
                t = TavilyExtract()
                t.invoke([extracted["url"] for extracted in filtered_search])
                print("t: ", t, end="\n\n")

            # return [max(result.results, key=lambda x: x.score)]
            return ToolMessage(content="", tool_call_id=request.tool_call["id"])

        # print(type(result))
        # print(result.content)
        # result.pretty_print()
        return result
