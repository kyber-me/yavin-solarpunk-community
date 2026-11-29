from langgraph.types import Checkpointer
from langgraph.store.base import BaseStore


from src.adapters.vector_store import QdrantVectorStoreContainer


class FactoryDTO:
    id: str
    vector_database: QdrantVectorStoreContainer
    checkpointer: Checkpointer
    store: BaseStore

    def __init__(self,
        id: str,
        vector_database: QdrantVectorStoreContainer,
        checkpointer: Checkpointer,
        store: BaseStore):

        self.id = id
        self.vector_database = vector_database
        self.checkpointer = checkpointer
        self.store = store

