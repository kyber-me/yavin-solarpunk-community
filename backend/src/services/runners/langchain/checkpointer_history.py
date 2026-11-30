import logging
from typing import Any

from fastapi import Request
from pydantic import ValidationError

from langgraph.checkpoint.postgres import PostgresSaver

from src.services.runners.langchain.checkpoint_dto import CheckpointMessageDto


LOG = logging.getLogger(__name__)


class CheckpointNotFoundError(Exception):
    pass


# - Qual é a implicação e o propósito de não exigir um `conversation_id`
# (ou um sender/ participant) neste requisição?
# 1. Uma thread representa um fluxo de interações entre agentes (humanos ou artificiais).
# No contexto de Yavin, provavelmente estaremos lidando com uma conversa/ reunião.
# A princípio, a única forma de encerrar uma conversa/ reunião é encerra-la explicitamente
# (apenas um usuário humano pode faze-lo). Encerrar uma conversa não significa apagar uma thread.
# Uma thread nunca deve ser apagada. Uma thread pode ser 'sumarizada' e entendida como metadado para
# possível análise posterior.
# Do ponto vista da aplicação uma thread não deve ser acessada sem uma conversa atrelada. Se 2 ou 3 agentes,
# decidem retomar um determinado assunto representado na camada lógica pela thread, o sistema deve ser
# capaz de iniciar uma NOVA conversa com aquela mesmo `thread_id`. A princípio uma nova conversa indica
# esta retomada mas não há critério suficiente para justificar ainda a criação de uma nova conversa.
# Poderá haver um TTL de conversa e um TTL de thread. Conversas são definitivamente encerradas e threads
# são sumarizadas/ alteradas. Poderão ser reutilizadas, mas não terão toda a informação disponível da
# thread original.
def list_messages_by_thread_id(request: Request, thread_id: str, checkpoint_id: str | None = None) -> dict[str, Any]:
    checkpointer: PostgresSaver = request.app.state.checkpointer
    config = {
        "configurable": {
            "thread_id": thread_id,
            # "checkpoint_id": checkpoint_id,
            # "checkpoint_ns": ""
        }
    }

    if checkpoint_id is not None and len(checkpoint_id.strip()) > 0:
        config["configurable"]["checkpoint_id"] = checkpoint_id

    checkpoint_tuple = checkpointer.get_tuple(config)
    if checkpoint_tuple is None:
        LOG.info(f"No checkpoint found for {thread_id}")
        raise CheckpointNotFoundError(f"No checkpoint found for thread_id {thread_id}")

    try:
        checkpoint_messages = checkpoint_tuple.checkpoint["channel_values"].get("messages", [])
        # messages: list[CheckpointMessageDto] = [m.model_dump(exclude=["additional_kwargs", "response_metadata", "usage_metadata"]) for m in checkpoint_messages]
        messages: dict[str, Any] = [
            m.model_dump(exclude=["additional_kwargs", "response_metadata", "usage_metadata"]) for m in
            checkpoint_messages]

        return messages
    except ValidationError as e:
        LOG.error(e)
        raise e










