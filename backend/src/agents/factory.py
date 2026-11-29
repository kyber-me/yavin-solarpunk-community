from fastapi import Request

from src.persistence.db.relational.agent_repository import AgentRepository
from src.domain.yavinist.yavinist import Yavinist
from src.agents.dtos.factory_dto import FactoryDTO
from src.types.app_error import AppError

# Built-in cache (implement)
agent_pool = {}


def build(
    request: Request, factory_dto: FactoryDTO) -> Yavinist:

    # - Instantiate the Postgres Repo for messages and agents
    # - Verifies if the agent_adapter is cached (cache the object instead of data, create a pool)
    agent_record = request.app.state.cache_container["agents"].get(factory_dto.id)
    if agent_record is None:
        agent_repo = AgentRepository(request.app.state.conversation_pool)
        agent_record = agent_repo.get(factory_dto.id)
        if agent_record is None:
            raise AppError(
                code="AGENT_UNAVAILABLE",
                message="The conversation agent_adapter is unavailable",
                status_code=422
            )

        request.app.state.cache_container["agents"][agent_record.id] = agent_record

    yavinist_roles = ["counselor"] # Query Database
    name = "Silas" # Query Database
    return Yavinist(
        factory_dto.vector_database,
        factory_dto.checkpointer,
        factory_dto.store,
        yavinist_roles,
        unique_identifier=factory_dto.id,
        name=name,
        identity_prompt=agent_record.identity_prompt # Call `identity_prompt`
    )
