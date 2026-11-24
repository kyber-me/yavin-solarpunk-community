from langgraph.types import Checkpointer
from langgraph.store.base import BaseStore


from src.adapters.vector_store import QdrantVectorStoreContainer


class FactoryDTO:
    id: str
    vector_database: QdrantVectorStoreContainer
    checkpointer: Checkpointer
    store: BaseStore
    identity_prompt: str

    def __init__(self, id: str, vector_database: QdrantVectorStoreContainer, checkpointer: Checkpointer, store: BaseStore, identity_prompt: str):
        self.id = id
        self.vector_database = vector_database
        self.checkpointer = checkpointer
        self.store = store
        self.identity_prompt = identity_prompt

