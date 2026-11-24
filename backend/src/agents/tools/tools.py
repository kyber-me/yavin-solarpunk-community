from typing import Literal
from dotenv import load_dotenv
load_dotenv()  # Does it make the `TavilySearch` to use the Tavily API Key?

from langchain_core.retrievers import BaseRetriever
from langchain.tools import ToolRuntime, tool
from langchain_core.tools import BaseTool
from langchain_tavily import TavilySearch



def web_search(
        topic: Literal['general', 'news', 'finance'] = "general",
        domains: list[str] | None = None) -> BaseTool:

    t = TavilySearch(
        max_results=5,
        topic=topic,
        include_domains=domains,
        # include_answer=False,
        # include_raw_content=False,
        # include_images=False,
        # include_image_descriptions=False,
        # search_depth="basic",
        # time_range="day",
        # exclude_domains=None
    )

    # t.as_tool(name="web_search").invoke()
    # return t

    # Return a command from here? Use the url extractor by Tavily
    return t.as_tool(name="web_search")


@tool
def get_agent_state(runtime: ToolRuntime) -> dict:
    """Return the state of an agent"""
    return runtime.state


def create_base_knowledge_tool(retriever: BaseRetriever) -> BaseTool:

    @tool
    def get_base_knowledge(query: str) -> str:
        """Search Yavin's knowledge base for context relevant to the query."""
        documents = retriever.invoke(query)
        return "\n\n".join(document.page_content for document in documents)

    return get_base_knowledge
