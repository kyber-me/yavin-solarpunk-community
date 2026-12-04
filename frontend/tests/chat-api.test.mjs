import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createConversation, listAgents, sendMessage, listConversations, listMessages, updateConversationTitle, ChatApiError } from '../src/features/chat/chatApi.ts';
import { discardLocalHistory } from '../src/features/chat/conversations.ts';

const info = { conversation_id: 'Conv_server', thread_id: 'thread/server', participant_id: 'opaque-agent', created_at: '2026-11-07T12:00:00Z', title: 'Conversa com Íris' };
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('catalog uses opaque IDs, validates payload and propagates API errors', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(200, { data: { agents: [{ id: 'opaque-agent', name: 'Íris', public_description: null }] } }));
  assert.deepEqual(await listAgents(), [{ id: 'opaque-agent', name: 'Íris', public_description: null }]);
  assert.match(fetch.mock.calls[0].arguments[0], /\/agents$/);
  fetch.mock.mockImplementation(async () => reply(200, { data: { agents: [{ id: 'opaque-agent', name: 'Íris', public_description: 'Investiga energia em Yavin.' }] } }));
  assert.equal((await listAgents())[0].public_description, 'Investiga energia em Yavin.');
  fetch.mock.mockImplementation(async () => reply(200, { data: { agents: [{ id: 'opaque-agent', name: 'Íris' }] } }));
  await assert.rejects(listAgents(), /catálogo/);
  fetch.mock.mockImplementation(async () => reply(200, { data: { agents: [{ id: 'x' }] } }));
  await assert.rejects(listAgents(), /catálogo/);
  fetch.mock.mockImplementation(async () => reply(503, { error: { message: 'Indisponível' } }));
  await assert.rejects(listAgents(), /Indisponível/);
  fetch.mock.restore();
});

test('creation confirms server metadata and sends owner and conversation details', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(201, { data: info }));
  assert.deepEqual(await createConversation('opaque-agent', 'Conversa com Íris'), { existing: false, conversation: info });
  assert.match(fetch.mock.calls[0].arguments[0], /\/conversation\/create$/);
  assert.deepEqual(JSON.parse(fetch.mock.calls[0].arguments[1].body), {
    owner_id: 'idealizador', conversation_details: { title: 'Conversa com Íris', participant_id: 'opaque-agent' },
  });
  fetch.mock.mockImplementation(async () => reply(201, { data: { ...info, participant_id: 'wrong' } }));
  await assert.rejects(createConversation('opaque-agent', 'Conversa com Íris'), /outro participante/);
  fetch.mock.mockImplementation(async () => reply(201, { data: { ...info, conversation_id: '' } }));
  await assert.rejects(createConversation('opaque-agent', 'Conversa com Íris'), /conversa válida/);
  fetch.mock.mockImplementation(async () => reply(201, { data: { ...info, thread_id: ' ' } }));
  await assert.rejects(createConversation('opaque-agent', 'Conversa com Íris'), /conversa válida/);
  fetch.mock.restore();
});

test('only the agreed 409 code is offered as an existing conversation', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(409, {
    error: { code: 'CONVERSATION_ALREADY_ACTIVE', details: info },
  }));
  assert.deepEqual(await createConversation('opaque-agent', 'Conversa com Íris'), { existing: true, conversation: info });
  fetch.mock.mockImplementation(async () => reply(409, { error: { code: 'OTHER_CONFLICT', message: 'Outro conflito' } }));
  await assert.rejects(createConversation('opaque-agent', 'Conversa com Íris'), error => error instanceof ChatApiError && error.code === 'OTHER_CONFLICT');
  fetch.mock.restore();
});

test('renaming sends owner and returns the persisted title', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(200, { data: { conversation_id: 'Conv_server', title: 'Energia solar' } }));
  assert.equal(await updateConversationTitle('Conv_server', 'Energia solar'), 'Energia solar');
  assert.match(fetch.mock.calls[0].arguments[0], /\/conversations\/Conv_server\/title$/);
  assert.equal(fetch.mock.calls[0].arguments[1].method, 'PATCH');
  assert.deepEqual(JSON.parse(fetch.mock.calls[0].arguments[1].body), { owner_id: 'idealizador', title: 'Energia solar' });
  fetch.mock.mockImplementation(async () => reply(403, { error: { code: 'CONVERSATION_FORBIDDEN', message: 'Sem acesso' } }));
  await assert.rejects(updateConversationTitle('Conv_server', 'Outro'), error => error instanceof ChatApiError && error.status === 403);
  fetch.mock.restore();
});

test('chat uses conversation ID, never local thread ID, and preserves server errors', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(200, { data: { content: 'Resposta' } }));
  assert.equal(await sendMessage('Conv_server', 'Olá'), 'Resposta');
  assert.match(fetch.mock.calls[0].arguments[0], /\/conversation\/message$/);
  assert.deepEqual(JSON.parse(fetch.mock.calls[0].arguments[1].body), { conversation_id: 'Conv_server', sender_id: 'idealizador', message: 'Olá' });
  fetch.mock.mockImplementation(async () => reply(404, { error: { message: 'Conversa ausente' } }));
  await assert.rejects(sendMessage('Conv_server', 'Olá'), error => error.status === 404 && error.message === 'Conversa ausente');
  fetch.mock.restore();
});

test('network failures are explicit and invalid answers are rejected', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  await assert.rejects(createConversation('opaque-agent', 'Conversa com Íris'), /acessar a API/);
  fetch.mock.mockImplementation(async () => reply(200, { data: { content: '' } }));
  await assert.rejects(sendMessage('Conv_server', 'Olá'), /vazia ou inválida/);
  fetch.mock.restore();
});

test('legacy local history is removed without reading or importing it', () => {
  const removed = [];
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem() { throw new Error('Legacy records must never be read'); },
    setItem() { throw new Error('History must never be stored locally'); },
    removeItem(key) { removed.push(key); },
  } });
  try { discardLocalHistory(); assert.deepEqual(removed, ['yavin.conversations.v1']); }
  finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});

test('conversation history uses persisted records and follows server pagination', async t => {
  const record = { ...info, participant_name: 'Silas', active: true };
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    const offset = new URL(url).searchParams.get('offset');
    return reply(200, { data: { conversations: offset === '0' ? [record] : [], next_offset: offset === '0' ? 100 : null } });
  });
  assert.deepEqual(await listConversations(), [record]);
  assert.equal(fetch.mock.calls.length, 2);
  assert.match(fetch.mock.calls[0].arguments[0], /\/conversations\?sender_id=idealizador/);
  fetch.mock.mockImplementation(async () => reply(503, { error: { message: 'Banco indisponível' } }));
  await assert.rejects(listConversations(), /Banco indisponível/);
  fetch.mock.restore();
});

test('thread history preserves message order and selects readable human and AI content', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(200, { data: [
    { id: 'u', type: 'human', content: 'Pergunta' },
    { id: 'tool', type: 'tool', content: { query: 'energia', results: [] } },
    { id: 'empty', type: 'ai', content: '' },
    { id: 'a', type: 'ai', content: [{ type: 'reasoning', text: 'Interno' }, { type: 'text', text: 'Resposta' }] },
  ] }));
  assert.deepEqual(await listMessages(info.conversation_id, info.thread_id), [
    { id: 'u', content: 'Pergunta', kind: 'user' },
    { id: 'a', content: 'Resposta', kind: 'agent' },
  ]);
  const url = new URL(fetch.mock.calls[0].arguments[0]);
  assert.equal(url.pathname, '/threads/thread%2Fserver/messages');
  assert.equal(url.searchParams.get('sender_id'), 'idealizador');
  assert.equal(fetch.mock.calls.length, 1);
});

test('a missing checkpoint falls back to persisted relational messages', async t => {
  const message = { id: 'server-message', sender_id: 'silas', content: 'Persistida', created_at: info.created_at };
  let legacyMessages = [message];
  const fetch = t.mock.method(globalThis, 'fetch', async url => new URL(url).pathname.startsWith('/threads/')
    ? reply(404, { error: { code: 'CHECKPOINT_NOT_FOUND' } })
    : reply(200, { data: { messages: legacyMessages, next_offset: null } }));
  assert.deepEqual(await listMessages(info.conversation_id, info.thread_id), [
    { id: message.id, content: message.content, createdAt: message.created_at, kind: 'agent' },
  ]);
  assert.equal(new URL(fetch.mock.calls[1].arguments[0]).pathname, '/conversations/Conv_server/messages');
  legacyMessages = [];
  assert.deepEqual(await listMessages(info.conversation_id, info.thread_id), []);
  legacyMessages = [{ ...message, created_at: 'invalid' }];
  await assert.rejects(listMessages(info.conversation_id, info.thread_id), /mensagem inválida/);
});

test('thread errors and malformed history are reported without a relational fallback', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => reply(403, {
    error: { code: 'CONVERSATION_FORBIDDEN', message: 'Sem acesso' },
  }));
  await assert.rejects(listMessages(info.conversation_id, info.thread_id), error => error.status === 403);
  fetch.mock.mockImplementation(async () => reply(404, { error: { code: 'CONVERSATION_NOT_FOUND' } }));
  await assert.rejects(listMessages(info.conversation_id, info.thread_id), error => error.code === 'CONVERSATION_NOT_FOUND');
  fetch.mock.mockImplementation(async () => reply(200, { data: [{ id: 'a', type: 'ai', content: { unexpected: true } }] }));
  await assert.rejects(listMessages(info.conversation_id, info.thread_id), /mensagem inválida/);
  assert.equal(fetch.mock.calls.length, 3);
});

test('thread history attaches normalized web and knowledge materials to their response', async t => {
  const source = { title: 'Manual solar', url: 'https://example.org/manual', content: 'Trecho web' };
  const fallbackSource = { ...source, url: 'https://example.org/outro', content: 'Outro trecho web' };
  const extracted = 'Texto extraído\n\nSegundo parágrafo';
  t.mock.method(globalThis, 'fetch', async () => reply(200, { data: [
    { id: 'a1', type: 'ai', content: 'Resposta', refs: [
      { tool_call_id: 'web-1', name: 'web_search', query: 'energia', results: [
        { ...source, raw_content: null }, { ...fallbackSource, raw_content: '  \n' },
      ] },
      { tool_call_id: 'web-2', name: 'web_search', query: 'baterias', results: [
        { ...source, raw_content: extracted }, { ...source, url: 'javascript:alert(1)' },
      ] },
      { tool_call_id: 'base', name: 'get_base_knowledge', query: 'projeto', results: 'Trecho A\n\nTrecho B' },
      { tool_call_id: 'invalid', name: 'web_search', query: 'outra', results: 'inválido' },
    ] },
    { id: 'a2', type: 'ai', content: 'Outra resposta' },
  ] }));

  const [first, second] = await listMessages(info.conversation_id, info.thread_id);
  assert.deepEqual(first.materials, [
    { ...source, id: source.url, origin: 'Pesquisa web', rawContent: extracted, queries: ['energia', 'baterias'] },
    { ...fallbackSource, id: fallbackSource.url, origin: 'Pesquisa web', queries: ['energia'] },
    {
      id: 'knowledge:base',
      title: 'Trechos da base de conhecimento',
      origin: 'Base de conhecimento',
      content: 'Trecho A\n\nTrecho B',
      queries: ['projeto'],
    },
  ]);
  assert.equal(second.materials, undefined);
});
