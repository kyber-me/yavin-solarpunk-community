from typing import Any

from dotenv import load_dotenv

from src.constants import PROJECT_ROOT
load_dotenv(PROJECT_ROOT / ".env")

from langgraph.store.base import BaseStore
from langgraph.types import Checkpointer

from src.domain.yavinist.role_dto import roleDTO
from src.adapters.langchain_container import LangchainAgentContainer, LangchainAgentContainerOptions
from src.adapters.vector_store import QdrantVectorStoreContainer


class Yavinist:
    id: str
    roles: list[roleDTO]
    name: str
    agent_adapter: LangchainAgentContainer

    def __init__(self,
        vector_database: QdrantVectorStoreContainer,
        checkpointer: Checkpointer,
        store: BaseStore,
        roles: list[roleDTO],
        *,
        unique_identifier: str, # Investigate it
        name: str,
        identity_prompt: str, # Is that really necessary?
    ) -> None:
        self.id = unique_identifier #or str(ULID())
        self.roles = roles
        self.name = name
        self.agent_adapter = LangchainAgentContainer(
            name.lower(),
            roles,
            LangchainAgentContainerOptions(
                checkpointer=checkpointer,
                store=store,
                retriever=vector_database.get_retriever(),
                identity_prompt=identity_prompt
            )
        )


    def respond_to(self, message: str, thread_id: str | None) -> dict[str, Any]:
        if not thread_id:
            raise ValueError("thread_id is required")

        return self.agent_adapter.invoke(message, thread_id)
