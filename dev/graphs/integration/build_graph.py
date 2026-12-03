import ast
import json
import re
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


OUTPUT = Path(__file__).resolve().parent
ROOT = OUTPUT.parents[2]
SOURCE_ROOTS = {"frontend": "frontend/src", "backend": "backend"}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def find_node(nodes, layer, endpoint):
    relative_file = Path(endpoint["file"]).relative_to(SOURCE_ROOTS[layer]).as_posix()
    label = f'{endpoint["symbol"]}()'
    matches = [node for node in nodes if node.get("repo") == layer
               and node.get("source_file") == relative_file and node.get("label") == label]
    if len(matches) != 1:
        raise ValueError(f'Esperado um nó para {endpoint["file"]}:{label}, encontrados {len(matches)}')
    return matches[0]["id"]


def verify_client(endpoint):
    source = (ROOT / endpoint["file"]).read_text(encoding="utf-8")
    symbol = re.escape(endpoint["symbol"])
    match = re.search(rf"^(?:export )?(?:async )?function {symbol}\(.*?^\}}", source, re.M | re.S)
    if not match:
        raise ValueError(f'Cliente HTTP ausente em {endpoint["file"]}:{endpoint["symbol"]}')
    body = match.group()
    for evidence in endpoint["evidence"]:
        if evidence not in body:
            raise ValueError(f'Evidência HTTP ausente em {endpoint["file"]}: {evidence}')
    first_evidence = match.start() + body.index(endpoint["evidence"][0])
    line = source.count("\n", 0, first_evidence) + 1
    return f"L{line}"


def verify_handler(endpoint, method, route):
    source = (ROOT / endpoint["file"]).read_text(encoding="utf-8")
    for node in ast.parse(source).body:
        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) or node.name != endpoint["symbol"]:
            continue
        for decorator in node.decorator_list:
            if (isinstance(decorator, ast.Call) and isinstance(decorator.func, ast.Attribute)
                    and decorator.func.attr == method.lower() and decorator.args
                    and isinstance(decorator.args[0], ast.Constant) and decorator.args[0].value == route):
                return f'L{decorator.lineno}'
    raise ValueError(f'Rota {method} {route} ausente em {endpoint["file"]}:{endpoint["symbol"]}')


def build():
    contracts = read_json(OUTPUT / "http-contracts.json")
    with TemporaryDirectory(dir=OUTPUT) as directory:
        work = Path(directory)
        inputs = []
        for layer in SOURCE_ROOTS:
            # O Graphify usa o diretório acima de graphify-out para nomear a origem.
            staged = work / layer / "graphify-out" / "graph.json"
            staged.parent.mkdir(parents=True)
            shutil.copyfile(OUTPUT.parent / layer / "graph.json", staged)
            inputs.append(str(staged))

        merged = work / "graph.json"
        subprocess.run(["graphify", "merge-graphs", *inputs, "--out", str(merged)], check=True)
        graph = read_json(merged)
        ids = {node["id"] for node in graph["nodes"]}
        pairs = {frozenset((edge["source"], edge["target"])) for edge in graph["links"]}
        for contract in contracts:
            client, handler = contract["frontend"], contract["backend"]
            method, route = contract["method"], contract["route"]
            client_line = verify_client(client)
            handler_line = verify_handler(handler, method, route)
            source = find_node(graph["nodes"], "frontend", client)
            target = find_node(graph["nodes"], "backend", handler)
            pair = frozenset((source, target))
            if pair in pairs:
                raise ValueError(f'Par de nós já ligado para {method} {route}')
            pairs.add(pair)
            edge = {
                "source": source, "target": target, "relation": "http_contract", "context": "http",
                "method": method, "route": route, "source_file": client["file"],
                "source_location": client_line, "target_file": handler["file"],
                "target_location": handler_line, "confidence": "EXTRACTED", "confidence_score": 1.0,
                "weight": 1.0, "_origin": "http-contracts.json",
            }
            if fallback := contract.get("fallback"):
                edge["fallback"] = {
                    **fallback,
                    "source_location": verify_client(fallback["frontend"]),
                }
            graph["links"].append(edge)

        if any(not pair <= ids for pair in pairs):
            raise ValueError("O grafo contém arestas com endpoints ausentes")
        merged.write_text(json.dumps(graph, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        merged.replace(OUTPUT / "graph.json")
    print(f'{len(contracts)} contratos HTTP adicionados ao grafo integrado.')


if __name__ == "__main__":
    build()
