import json
import logging
from typing import Any

from pydantic import TypeAdapter, ValidationError

from src.services.runners.langchain.checkpoint_dto import ToolResult
from src.services.runners.langchain.checkpoint_dto import ContentWrapper
from src.services.runners.langchain.checkpoint_dto import CheckpointMessageDto

LOG = logging.getLogger(__name__)

def present_thread_history(checkpoint_messages: dict[str, Any]) -> list[CheckpointMessageDto]:
    filtered_messages: list[dict[str, Any]] = []

    tool_result_adapter = TypeAdapter(ToolResult)
    content_adapter = TypeAdapter(ContentWrapper)
    tool_calls: dict[str, str] = {}
    for m in checkpoint_messages:

        # The content can be a string or a dictionary
        # The intention of the code below is to verify if content is a valid string
        # Because if it is a string, and it is not valid, it means that the message
        # is much likely to be a TOOL CALL message
        content: str | ContentWrapper = m['content']
        if m['type'] == 'ai':
            is_tool_call_message = isinstance(content, str) and not content.strip()
            if is_tool_call_message:

                # print("TOOL CALL: ", m)

                calls: list | None = m.get('tool_calls', None)
                if calls:
                    for c in calls:
                        tool_calls[c['id']] = c['name']

                continue
            filtered_messages.append(m)
        if m['type'] == 'human':
            # filtered_messages.append(CheckpointMessageDto(**m))
            filtered_messages.append(m)
        if m['type'] == 'tool':
            try:
                print("TOOL CALLS: ", tool_calls)

                call_name = tool_calls.get(m['tool_call_id'])
                if call_name:

                    # print("Call name: ", call_name)

                    if call_name == "web_search":
                        # m['content'] = ContentWrapper(**m['content'])
                        json_content = json.loads(m['content']) # Transformou em um `dict`
                        content: ContentWrapper = content_adapter.validate_python(json_content, extra="ignore")
                        m['content'] = content

                filtered_messages.append(m)
            except ValidationError as e:
                LOG.error(e)
                raise e

        # if 'tool_call_id' in m:
        #     print(m['tool_call_id'], end="\n\n")


    return filtered_messages
