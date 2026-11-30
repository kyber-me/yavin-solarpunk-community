import logging

from pydantic import TypeAdapter, ValidationError

from src.services.runners.langchain.checkpoint_dto import ContentWrapper
from src.services.runners.langchain.checkpoint_dto import CheckpointMessageDto

LOG = logging.getLogger(__name__)

def present_thread_history(checkpoint_messages: list[CheckpointMessageDto]) -> list[CheckpointMessageDto]:
    filtered_messages: list[CheckpointMessageDto] = []

    content_adapter = TypeAdapter(ContentWrapper)
    for m in checkpoint_messages:
        # m['additional_kwargs'] = None
        m['response_metadata'] = {}

        # The content can be a string or a dictionary
        # The intention of the code below is to verify if content is a valid string
        # Because if it is a string, and it is not valid, it means that the message
        # is much likely to be a TOOL CALL message

        content: str | ContentWrapper = m['content']
        if m['type'] == 'ai':
            is_tool_call_message = isinstance(content, str) and not content.strip()
            if is_tool_call_message:
                continue
            filtered_messages.append(m)
        if m['type'] == 'human':
            # filtered_messages.append(CheckpointMessageDto(**m))
            filtered_messages.append(m)
        if m['type'] == 'tool':
            try:
                if m['name'] == "web_search":
                    m['content'] = content_adapter.validate_json(content)

                filtered_messages.append(m)
            except ValidationError as e:
                LOG.error(e)
                raise e

        if 'tool_call_id' in m:
            print(m['tool_call_id'], end="\n\n")

    return filtered_messages
