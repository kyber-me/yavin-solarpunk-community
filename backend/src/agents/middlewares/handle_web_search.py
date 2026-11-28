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

import json

from pydantic import TypeAdapter, ValidationError

from langchain.agents.middleware import AgentMiddleware #ModelRequest, ModelResponse
from typing import Callable, Any, TypedDict

from langchain_core.messages.tool import ToolMessage
from langgraph.prebuilt.tool_node import ToolCallRequest
from langgraph.types import Command
from langchain_tavily import TavilyExtract


# Abaixo, o formato do objeto de saída do TavilySearch (entender todas as possibilidades de respostas incluindo as que não trazem resultados)
# {
#     "url": "https://www.tc.columbia.edu/sustainability/news/stories/2022/solarpunk",
#     "title": "Solarpunk | 2022 | News | Sustainability | Teachers College, Columbia University",
#     "content": "Solarpunk isn’t just literature, art, and counterculture aesthetics. [...]",
#     "score": 0.5767803,
#     "raw_content": null,
#     "id": "b55d5b-00"
# }
class TavilySearchResponse(TypedDict):
    query: str
    results: list[TavilySearchResult]

class TavilySearchResult(TypedDict):
    url: str
    title: str
    content: str
    score: float
    raw_content: str | None
    id: str


# Implement Strategy Design Pattern
class WebSearchHandler(AgentMiddleware):

    def __init__(self):
        super().__init__()

    def wrap_tool_call(
        self,
        request: ToolCallRequest, # 0 - O que é o objeto ToolCallRequest?
        handler: Callable[[ToolCallRequest], ToolMessage | Command[Any]] # 1 - O que é o objeto ToolMessage e Command?
    ) -> ToolMessage | Command[Any]:

        result: ToolMessage = handler(request)

        if request.tool_call["name"] == "web_search":
            # print("TYPE: ", type(result)) <class 'langchain_core.messages.tool.ToolMessage'>
            # print("REQUEST tool_call_id: ", result.tool_call_id, end="\n\n")

            print("RESULT [Inside Handler]: ", result, end="\n\n") # Result é um ToolMessage com uma propriedade "contemt"

            tavily_search_adapter = TypeAdapter(TavilySearchResponse)

            # print("Type: ", type(result.content)) <class 'str'>
            # web_results: TavilySearchResponse = json.loads(result.content)

            try:
                web_results: TavilySearchResponse = tavily_search_adapter.validate_json(result.content, strict=True)

                # or web_results == {}
                not_expected_format = (not isinstance(web_results, dict)) or web_results is None
                if not_expected_format or not "results" in web_results:
                    return result

                # print("Type: ", type(web_results), end="\n\n")
                # Abaixo, o formato do objeto de saída do TavilySearch (entender todas as possibilidades de respostas incluindo as que não trazem resultados)
                # {
                #     "url": "https://www.tc.columbia.edu/sustainability/news/stories/2022/solarpunk",
                #     "title": "Solarpunk | 2022 | News | Sustainability | Teachers College, Columbia University",
                #     "content": "Solarpunk isn’t just literature, art, and counterculture aesthetics. [...]",
                #     "score": 0.5767803,
                #     "raw_content": null,
                #     "id": "b55d5b-00"
                # }
                # Calcular média dos scores no futuro
                filtered_with_keys = {r["url"]: r for r in web_results["results"] if r["score"] >= 0.4}

                urls: list[str] = list(filtered_with_keys.keys())
                has_results = len(urls) > 0

                if has_results:
                    urls = {"urls": urls}
                else:
                    one_k_top = max(web_results["results"], key=lambda x: x["score"])
                    urls = {"urls": [one_k_top["url"]]}
                    filtered_with_keys[one_k_top["url"]] = one_k_top

                t = TavilyExtract(include_images=True, format="markdown")
                extraction = t.invoke(urls, {"max_concurrency": 3})

                # {
                #     "results": [
                #         {
                #             "url": "https://example.com/article",
                #             "raw_content": "Example extracted article content.",
                #             "images": []
                #         }
                #     ],
                #     "failed_results": [
                #         {
                #             "url": "https://example.com/unavailable",
                #             "error": "Failed to retrieve content"
                #         }
                #     ],
                #     "response_time": 0.5,
                #     "request_id": "123e4567-e89b-12d3-a456-426614174111"
                # }
                # Como utilizar as imagens?
                images = {}
                results: list[TavilySearchResult] = []
                if "results" in extraction:
                    for r in extraction["results"]:
                        url = r["url"]
                        found: TavilySearchResult = filtered_with_keys.get(url)
                        # if found is not None:
                        found["raw_content"] = r["raw_content"]  # This modification is applied on the object itself (same address)?
                        results.append(found)
                        images[url] = r["images"]

                web_results["results"] = results

                print("Images: ", images)
                print("Content: ", web_results, end="\n\n")

                return ToolMessage(
                    content=json.dumps(web_results, ensure_ascii=True), tool_call_id=request.tool_call["id"])
            except ValidationError:
                return result




        return result
