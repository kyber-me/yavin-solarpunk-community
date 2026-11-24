from src.domain.yavinist.yavinist import Yavinist
from src.agents.dtos.factory_dto import FactoryDTO

# Built-in cache (implement)
agent_pool = {}


def build(factory_dto: FactoryDTO) -> Yavinist:
    yavinist_roles = ["counselor"] # Query Database
    name = "Silas" # Query Database
    return Yavinist(
        factory_dto.vector_database,
        factory_dto.checkpointer,
        factory_dto.store,
        yavinist_roles,
        unique_identifier=factory_dto.id,
        name=name,
        identity_prompt=factory_dto.identity_prompt
    )
