import logging

from fastapi import Request
from src.agents.dtos.factory_dto import FactoryDTO
from src.types.app_error import AppError
from src.persistence.db.relational.conversation_record import ConversationRecord
from src.persistence.db.relational.conversation_repository import PostgresConversationRepository
from src.services.service_interface import IService
from src.types.dtos.send_message_service_request import SendMessageRequest
from src.agents.factory import build as build_agent


LOG = logging.getLogger(__name__)


class RealTimeCallService(IService):
    @classmethod
    def run(
        cls, dto: SendMessageRequest, request: Request
    ) -> dict[str, str]:

        if not dto.message or not dto.message.strip():
            raise AppError(
                code="INVALID_REQUEST",
                message="The message is required",
                status_code=400,
            )

        # - Verifies if the conversation really exists
        #   - A message sent to a conversation that does not exist does not make sense
        #   - It can be interpreted as a suspicious behavior
        #   - Task: use dependency injection for the repository
        conversation_repo = PostgresConversationRepository(request.app.state.conversation_pool)
        conversation_container = conversation_repo.get_by_id(dto.conversation_id)
        if conversation_container is None:
            raise AppError(
                code="CONVERSATION_NOT_FOUND",
                message="The conversation was not found",
                status_code=404,
            )

        (ConversationValidatorChain()
         .is_conversation_active(conversation_container)
         .is_conversation_participant(dto.sender_id, conversation_container))

        # - Participant id must be the agent_adapter id in this specific context
        agent_id = conversation_container.participant_id

        response: dict[str, str] | None
        try:
            try:
                # Quase todas as propriedades vem de request. `FactoryDTO` expressa contexto de uso.
                # Inserir no DTO o quê mais for necessário de `request`
                agent = build_agent(
                    request,
                    FactoryDTO(
                        id=agent_id,
                        vector_database=request.app.state.vector_store_container,
                        checkpointer=request.app.state.checkpointer,
                        store=request.app.state.store
                    )
                )

                response = agent.respond_to(dto.message, conversation_container.thread_id)
                content = response.get("content") if response else None
                if not isinstance(content, str) or not content.strip():
                    LOG.error("An error has occurred: the agent_adapter was not able to respond.")
                    raise AppError(
                        code="INTERNAL_SERVER_ERROR",
                        message="An error has occurred",
                        status_code=500,
                    )

            # Review those Exceptions Handlers
            except AppError as e:
                LOG.error("Failed to create message record: %s", e)
                raise
            except ValueError as e:
                LOG.error("Failed to create message record: %s", e)
                print(e)
                raise AppError(
                    code="INVALID_REQUEST",
                    message=str(e),
                    status_code=400,
                ) from e
            except Exception as e:  # noqa: BLE001
                print(e)  # Logs
                LOG.error("Failed to create message record: %s", e)
                raise AppError(
                    code="INTERNAL_SERVER_ERROR",
                    message="An error has occurred",
                    status_code=500,
                ) from e

        except AppError as e:
            LOG.error("Failed to create message record: %s", e)
            raise
        except ValueError as e:
            LOG.error("Failed to create message record: %s", e)
            print(e)  # Logs
            raise AppError(
                code="INVALID_REQUEST",
                message=str(e),
                status_code=400,
            ) from e
        except RuntimeError as e:
            LOG.error("Failed to create message record: %s", e)
            print(e)  # Logs
            raise AppError(
                code="RUNTIME_SERVER_ERROR",
                message=str(e),
                status_code=500,
            ) from e
        except Exception as e:
            LOG.error("Failed to create message record: %s", e)
            print(e)  # Logs
            raise AppError(
                code="INTERNAL_SERVER_ERROR",
                message="An error has occurred",
                status_code=500,
            ) from e

        return response


class ConversationValidatorChain:

    def is_conversation_participant(self, sender_id: str, conversation_container: ConversationRecord | None) -> "ConversationValidatorChain":
        if not conversation_container:
            raise AppError(
                code="CONVERSATION_NOT_FOUND",
                message="The conversation was not found",
                status_code=404,
            )
        if sender_id not in (conversation_container.sender_id, conversation_container.participant_id):
            raise AppError(
                code="CONVERSATION_FORBIDDEN",
                message="The sender does not participate in this conversation",
                status_code=403,
            )

        return self

    def is_conversation_active(self, conversation_container: ConversationRecord | None) -> "ConversationValidatorChain":
        if not conversation_container:
            raise AppError(
                code="CONVERSATION_NOT_FOUND",
                message="The conversation was not found",
                status_code=404,
            )
        if not conversation_container.active:
            raise AppError(
                code="CONVERSATION_INACTIVE",
                message="The conversation is inactive",
                status_code=409,
            )

        return self
