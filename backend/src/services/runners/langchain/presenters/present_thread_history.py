import json
import logging
from typing import Any

from pydantic import TypeAdapter, ValidationError

from src.services.runners.langchain.checkpoint_dto import ContentWrapper
from src.services.runners.langchain.checkpoint_dto import CheckpointMessageDto

LOG = logging.getLogger(__name__)

def present_thread_history(checkpoint_messages: list[dict[str, Any]]) -> list[dict[str, Any]]:

    filtered_messages: list[dict[str, Any]] = []
    tool_calls_mapper: dict[str, dict[str, Any]] = {}
    ai_round = []
    for m in checkpoint_messages:

        # O 'content' da mensagem pode ser uma string ou um dicionário
        # A função do código abaixo é verificar se este conteúdo
        # é uma ‘string’ válida, porque se for uma ‘string’ e for inválida,
        # isso significa que provavelmente é uma mensagem de 'tool'
        # content: str | ContentWrapper = m['content']
        if m['type'] == 'ai':

            # 1. Garante que existe uma propriedade 'tool_calls'
            if "tool_calls" in m:
                # 1.1. Verifica se há chamadas para 'tools'
                tool_calls: list = m['tool_calls']
                if len(tool_calls) > 0:

                    # 1.2. Caso haja, cria um objeto para cada chamada.
                    # Posteriormente esses objetos serão preenchidos com
                    # o resultado dessas chamadas usando a associação por
                    # ‘id’ único

                    # — > Agentes criam mensagens que representam
                    # 'tool calls' internamente. Essas mensagens possuem
                    # uma propriedade chamada 'tool_calls' que é um array
                    # de ferramentas que serão usadas para concluir uma
                    # determinada tarefa. Cada ‘item’ do array representa
                    # uma chamada que será feita, com seu nome e tipo,
                    # ainda sem os resultados; é o plano de execução do agente.
                    for tool_call in tool_calls:
                        t = {
                            "tool_call_id": tool_call['id'],
                            "query": tool_call['args']['query'],
                            "name": tool_call['name'],
                            # "results": [] {"title", "url", "content"}

                            # "agent": m["name"],
                            # "type": tool_call["type"]
                        }

                        tool_calls_mapper[t['tool_call_id']] = t

            content: str = m['content']
            if len(content.strip()):
                message = {
                    "id": m['id'],
                    "content": content,
                    "type": m['type'],
                    "name": m['name'],
                }

                if len(ai_round) > 0:
                    # t = {
                    #     "tool_call_id": tool_call['id'],
                    #     "query": tool_call['args']['query']
                    #     "results": [] {"title", "url", "content"}
                    # }
                    message['refs'] = ai_round
                    ai_round = []

                filtered_messages.append(message)

            # filtered_messages.append({ "id": m['id'], })
        elif m['type'] == 'human':
            # filtered_messages.append(CheckpointMessageDto(**m))
            message = {
                "id": m['id'],
                "content": m['content'],
                "type": m['type'],
                "name": m['name'],
                "refs": []
            }
            filtered_messages.append(message)
        elif m['type'] == 'tool':
            if "tool_call_id" in m:
                tool_call_parent = tool_calls_mapper.get(m['tool_call_id'])
                if not tool_call_parent:
                    raise ValueError(f"tool_call_id:{m['tool_call_id']} not exist")

                tool_name = tool_call_parent['name']
                if tool_name == "web_search":
                    content_json = json.loads(m['content'])
                    print("query: ", content_json['query'])
                    # [title, url, content]
                    results: list[dict[str, str]] = content_json['results']
                    tool_call_parent['results'] = results
                    # for r in results:
                    #     print(r)
                elif tool_name == "get_base_knowledge":
                    tool_call_parent['results'] = m['content']
                    print("is knowledge_base")

                # Aponta para o endereço de 't'
                ai_round.append(tool_call_parent)
            else:
                raise ValueError("Unknown type")


    return filtered_messages
