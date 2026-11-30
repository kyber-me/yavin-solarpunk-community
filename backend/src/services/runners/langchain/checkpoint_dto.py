from typing import TypedDict, Dict, Annotated, NotRequired
from pydantic import Field


# json.loads() decodifica o JSON em um dict sem consultar este TypedDict.
# TypeAdapter(MessageDTO) valida o schema em tempo de execução ao chamar
# validate_json() ou validate_python(). Uma chave obrigatória ausente gera
# ValidationError. NotRequired permite omitir a chave, e `| None` permite
# que o valor seja null quando ela estiver presente.
class CheckpointMessageDto(TypedDict):
    id: str
    content: str | ContentWrapper
    type: str # ("human", "ai", "tool")
    name: str | None
    # additional_kwargs: Dict[str, Any]
    response_metadata: NotRequired[ResponseMetadata | None]
    status: NotRequired[str]
    tool_call_id: NotRequired[str | None] # This field does not come into every Message response

class ContentWrapper(TypedDict):
    query: str
    results: list[ToolResult]

class ToolResult(TypedDict):
    url: str
    title: str
    search_result: Annotated[str, Field(validation_alias="content")]

class ResponseMetadata(TypedDict):
    reasoning_content: NotRequired[str]
    token_usage: NotRequired[TokenUsage]

# "token_usage": {
#     "prompt_tokens": 50286,
#     "completion_tokens": 1048,
#     "total_tokens": 51334,
#     "prompt_tokens_details": {
#         "cached_tokens": 0
#     },
#     "completion_tokens_details": {
#         "reasoning_tokens": 392
#     }
# },
class TokenUsage(TypedDict): # What about separation between input and output?
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    prompt_token_details: Dict[str, int]
    completion_token_details: Dict[str, int]


