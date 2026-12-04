import type { HistoryMessage, ResearchMaterial } from './conversations';

export type AgentOption = { id: string; name: string; public_description: string | null };
export type ConversationMetadata = { conversation_id: string; thread_id: string; participant_id: string; created_at: string; title: string };
export type CreationResult = { existing: boolean; conversation: ConversationMetadata };

const API_URL = import.meta.env?.VITE_API_URL ?? 'http://127.0.0.1:8000';
export const SENDER_ID = 'idealizador';

export class ChatApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message); this.status = status; this.code = code;
  }
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

function metadata(value: unknown): ConversationMetadata {
  const item = object(value);
  if (!item || typeof item.conversation_id !== 'string' || !item.conversation_id.trim()
    || typeof item.thread_id !== 'string' || !item.thread_id.trim()
    || typeof item.participant_id !== 'string' || !item.participant_id.trim()
    || typeof item.title !== 'string' || !item.title.trim()
    || typeof item.created_at !== 'string' || !Number.isFinite(Date.parse(item.created_at))) {
    throw new Error('A API não retornou uma conversa válida. Tente iniciar a conversa novamente.');
  }
  return item as ConversationMetadata;
}

async function request(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init, signal: init.signal ?? AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error('Não foi possível acessar a API. Verifique a conexão e tente novamente.');
  }
  const payload: unknown = await response.json().catch(() => null);
  const envelope = object(payload);
  const error = object(envelope?.error);
  return { response, data: envelope?.data, error };
}

function fail(status: number, error: Record<string, unknown> | undefined, fallback: string): never {
  throw new ChatApiError(typeof error?.message === 'string' ? error.message : fallback,
    status, typeof error?.code === 'string' ? error.code : undefined);
}

export async function listAgents(signal?: AbortSignal): Promise<AgentOption[]> {
  const { response, data, error } = await request('/agents', { signal, cache: 'no-store' });
  if (!response.ok || error) fail(response.status, error, 'Não foi possível carregar os agentes.');
  const agents = object(data)?.agents;
  if (!Array.isArray(agents) || !agents.every(item => {
    const agent = object(item);
    return agent && typeof agent.id === 'string' && !!agent.id.trim()
      && typeof agent.name === 'string' && !!agent.name.trim()
      && (agent.public_description === null || (typeof agent.public_description === 'string' && !!agent.public_description.trim()));
  })) throw new Error('A API não retornou um catálogo de agentes válido.');
  const typed = agents as AgentOption[];
  if (new Set(typed.map(agent => agent.id)).size !== typed.length) {
    throw new Error('O catálogo retornou agentes com IDs repetidos.');
  }
  return typed;
}

export async function createConversation(participantId: string, title: string): Promise<CreationResult> {
  const { response, data, error } = await request('/conversation/create', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ owner_id: SENDER_ID, conversation_details: { title, participant_id: participantId } }),
  });
  const existing = response.status === 409 && error?.code === 'CONVERSATION_ALREADY_ACTIVE';
  if (!existing && (response.status !== 201 || error)) {
    fail(response.status, error, 'Não foi possível iniciar a conversa.');
  }
  const conversation = metadata(existing ? error?.details : data);
  if (conversation.participant_id !== participantId) {
    throw new Error('A API retornou uma conversa com outro participante. Tente novamente.');
  }
  return { existing, conversation };
}

export async function updateConversationTitle(conversationId: string, title: string): Promise<string> {
  const { response, data, error } = await request(`/conversations/${encodeURIComponent(conversationId)}/title`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ owner_id: SENDER_ID, title }),
  });
  if (!response.ok || error) fail(response.status, error, 'Não foi possível alterar o título.');
  const updated = object(data);
  if (updated?.conversation_id !== conversationId || typeof updated.title !== 'string' || !updated.title.trim()) {
    throw new Error('A API não confirmou o novo título.');
  }
  return updated.title;
}

export async function sendMessage(conversationId: string, content: string): Promise<string> {
  const { response, data, error } = await request('/conversation/message', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversation_id: conversationId, sender_id: SENDER_ID, message: content }),
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok || error) fail(response.status, error, 'Não foi possível enviar a mensagem.');
  const answer = object(data)?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error('O agente retornou uma resposta vazia ou inválida.');
  return answer;
}

export type PersistedConversation = ConversationMetadata & { participant_name: string; active: boolean };

async function readPages<T>(path: string, key: string, validate: (item: unknown) => T, signal?: AbortSignal): Promise<T[]> {
  const items: T[] = [];
  const operationSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000);
  let offset = 0;
  while (true) {
    const query = new URLSearchParams({ sender_id: SENDER_ID, limit: '100', offset: String(offset) });
    const { response, data, error } = await request(`${path}?${query}`, { signal: operationSignal, cache: 'no-store' });
    if (!response.ok || error) fail(response.status, error, 'Não foi possível carregar o histórico do servidor.');
    const page = object(data);
    if (!page || !Array.isArray(page[key])) throw new Error('A API retornou um histórico inválido.');
    items.push(...page[key].map(validate));
    if (page.next_offset === null) return items;
    if (typeof page.next_offset !== 'number' || !Number.isInteger(page.next_offset) || page.next_offset <= offset) {
      throw new Error('A API retornou uma paginação inválida.');
    }
    offset = page.next_offset;
  }
}

export function listConversations(signal?: AbortSignal): Promise<PersistedConversation[]> {
  return readPages('/conversations', 'conversations', value => {
    const item = object(value);
    const info = metadata(value);
    if (!item || typeof item.participant_name !== 'string' || !item.participant_name.trim()
      || typeof item.active !== 'boolean') throw new Error('A API retornou uma conversa inválida.');
    return { ...info, participant_name: item.participant_name, active: item.active };
  }, signal);
}

function listRelationalMessages(conversationId: string, signal?: AbortSignal): Promise<HistoryMessage[]> {
  return readPages(`/conversations/${encodeURIComponent(conversationId)}/messages`, 'messages', value => {
    const item = object(value);
    if (!item || typeof item.id !== 'string' || !item.id.trim() || typeof item.sender_id !== 'string'
      || typeof item.content !== 'string' || typeof item.created_at !== 'string'
      || !Number.isFinite(Date.parse(item.created_at))) throw new Error('A API retornou uma mensagem inválida.');
    return { id: item.id, content: item.content, createdAt: item.created_at,
      kind: item.sender_id === SENDER_ID ? 'user' : 'agent' };
  }, signal);
}

function checkpointText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) throw new Error('A API retornou uma mensagem inválida.');
  return content.map(block => {
    if (typeof block === 'string') return block;
    const item = object(block);
    return item?.type === 'text' && typeof item.text === 'string' ? item.text : '';
  }).join('');
}

function researchMaterials(refs: unknown): ResearchMaterial[] {
  const materials = new Map<string, ResearchMaterial>();
  if (!Array.isArray(refs)) return [];

  for (const value of refs) {
    const ref = object(value);
    if (!ref || typeof ref.tool_call_id !== 'string' || typeof ref.query !== 'string') continue;

    const query = ref.query.trim();
    const queries = query ? [query] : [];
    if (ref.name === 'get_base_knowledge' && typeof ref.results === 'string' && ref.results.trim()) {
      const id = `knowledge:${ref.tool_call_id}`;
      materials.set(id, {
        id,
        title: 'Trechos da base de conhecimento',
        origin: 'Base de conhecimento',
        content: ref.results,
        queries,
      });
    } else if (ref.name === 'web_search' && Array.isArray(ref.results)) {
      for (const value of ref.results) {
        const source = object(value);
        if (!source || typeof source.url !== 'string' || typeof source.title !== 'string'
          || typeof source.content !== 'string' || !source.title.trim()) continue;

        let url: URL;
        try {
          url = new URL(source.url);
        } catch {
          continue;
        }
        if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;

        const id = url.href;
        const rawContent = typeof source.raw_content === 'string' && source.raw_content.trim()
          ? source.raw_content
          : undefined;
        const existing = materials.get(id);
        if (existing) {
          if (query && !existing.queries.includes(query)) existing.queries.push(query);
          if (rawContent) existing.rawContent ??= rawContent;
        } else {
          materials.set(id, {
            id,
            title: source.title,
            origin: 'Pesquisa web',
            url: url.href,
            content: source.content,
            ...(rawContent ? { rawContent } : {}),
            queries: [...queries],
          });
        }
      }
    }
  }

  return [...materials.values()];
}

export async function listMessages(conversationId: string, threadId: string, signal?: AbortSignal): Promise<HistoryMessage[]> {
  const query = new URLSearchParams({ sender_id: SENDER_ID });
  const operationSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000);
  const { response, data, error } = await request(`/threads/${encodeURIComponent(threadId)}/messages?${query}`, {
    signal: operationSignal, cache: 'no-store',
  });
  if (response.status === 404 && error?.code === 'CHECKPOINT_NOT_FOUND') {
    return listRelationalMessages(conversationId, operationSignal);
  }
  if (!response.ok || error) fail(response.status, error, 'Não foi possível carregar o histórico do servidor.');
  if (!Array.isArray(data)) throw new Error('A API retornou um histórico inválido.');

  const messages: HistoryMessage[] = [];
  for (const value of data) {
    const item = object(value);
    if (!item || typeof item.type !== 'string') throw new Error('A API retornou uma mensagem inválida.');
    if (item.type !== 'human' && item.type !== 'ai') continue;
    const content = checkpointText(item.content);
    if (!content.trim()) continue;
    if (typeof item.id !== 'string' || !item.id.trim()) throw new Error('A API retornou uma mensagem inválida.');
    const message: HistoryMessage = { id: item.id, content, kind: item.type === 'human' ? 'user' : 'agent' };
    if (message.kind === 'agent') {
      const materials = researchMaterials(item.refs);
      if (materials.length) message.materials = materials;
    }
    messages.push(message);
  }
  return messages;
}
