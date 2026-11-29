from typing import TypedDict, Literal

from langchain.agents import AgentState, create_agent
from langchain_core.retrievers import BaseRetriever
from langgraph.graph.state import CompiledStateGraph  # pyright: ignore[reportMissingTypeStubs]
from langchain_core.tools import BaseTool
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from langchain_core.runnables import RunnableConfig
from langgraph.store.base import BaseStore
from langgraph.types import StateSnapshot, Checkpointer
from pydantic import BaseModel, Field

from src.agents.middlewares.handle_web_search import WebSearchHandler
from src.adapters.drivens.ai_providers import NvidiaProviderAdapter
from src.adapters.drivens.language_models import Nemotron3_5SuperVL120bA12b

from src.agents.tools.tools import get_agent_state, web_search, create_base_knowledge_tool
from src.domain.yavinist.role_dto import roleDTO
from src.ports import AiProviderPort




# Explore concept
class Attributes:
    pass

# Explore concept
class CustomAgentState(AgentState):
    preferences: dict | None
    attributes: Attributes

class LangchainAgentContainerOptions(TypedDict):
    checkpointer: Checkpointer
    store: BaseStore
    retriever: BaseRetriever
    identity_prompt: str


# Create an `Enum` for roles
CAPACITIES: dict[str, list[BaseTool]] = {
    "founder": [get_agent_state, web_search()],
    "counselor": [get_agent_state, web_search()],
    "researcher": [get_agent_state, web_search()],
    "engineer": [get_agent_state, web_search()],
    "citizen": [get_agent_state]
}


def load_tools(role: list[roleDTO]) -> list[BaseTool]:
    tools: list[BaseTool] = []
    for r in role:
        tools.extend(CAPACITIES[r])

    return tools

class GetStateDTO(BaseModel):
    thread_id: str = Field(min_length=1)
    checkpoint_id: str = Field(default=None)
    get_full_history: bool = Field(default=False)

class LangchainAgentContainer:
    _provider: AiProviderPort
    agent: CompiledStateGraph

    def __init__(self,
        name: str,
        roles: list[roleDTO],
        options: LangchainAgentContainerOptions
    ):

        # OllamaProviderAdapter(
        #     model_adapter=Qwen3_5_4bAiModel(),
        #     temperature=0.25
        # )
        self._provider = NvidiaProviderAdapter(
            model_adapter=Nemotron3_5SuperVL120bA12b(),
            temperature=0.25
        )

        self.agent = create_agent(
            system_prompt=options["identity_prompt"],
            name=name, # Criar padrão `name_{ULID}`
            model=self._provider.get_container(),
            checkpointer=options["checkpointer"],
            store=options["store"],
            tools=load_tools(roles) + [create_base_knowledge_tool(retriever=options["retriever"])],
            middleware=[WebSearchHandler()]
        )

    def invoke(self, message: str, thread_id: str) -> dict[str, str]:
        if not thread_id or not thread_id.strip():
            raise ValueError("thread_id is required")

        result = self.agent.invoke(
            {"messages": [HumanMessage(message)]},
            {"configurable": {"thread_id": thread_id}},
        )

        # What does this "return" looks like?
        print("RESULT [inside invoke - final response]: ", result)

        return {"content": result["messages"][-1].content}

    # - Quais são as possibilidades de retorno deste método?
    # 1. Todo o histórico do agente com base no `thread_id`. Usa `get_state_history`
    # 2. Retorna um `get_state` com `thread_id`. `get_state` retorna o estado ATUAL do grafo, incluindo
    # as mensagens que foram atribuídas a thread especificada.
    def get_state(self, get_state_dto: GetStateDTO) -> list[StateSnapshot]:
        if not get_state_dto.thread_id.strip():
            raise ValueError("thread_id is required")
        config: RunnableConfig = {"configurable": {"thread_id": get_state_dto.thread_id}}
        if get_state_dto.get_full_history:
            return list(self.agent.get_state_history(config))

        config["configurable"]["checkpoint_id"] = get_state_dto.checkpoint_id if get_state_dto.checkpoint_id is not None else None
        return [self.agent.get_state(config)]




def get_base_message(m_type: Literal["system", "human", "ai"],
                     content: str) -> SystemMessage | HumanMessage | AIMessage:
    if m_type == "system":
        return SystemMessage(content)
    elif m_type == "human":
        return HumanMessage(content)
    elif m_type == "ai":
        return AIMessage(content)
    else:
        raise ValueError("Invalid type")


# def get_agent(self) -> AgentExecutor:
#     return AgentExecutor.from_agent_and_tools(
#         agent_adapter=self.agent_adapter,
#         tools=self.agent_adapter.tools,
#         verbose=True
#     )
