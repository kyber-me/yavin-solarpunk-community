export type Mode = 'conversation' | 'meeting';
export type ResearchMaterial = {
  id: string;
  title: string;
  origin: 'Pesquisa web' | 'Base de conhecimento';
  url?: string;
  content: string;
  rawContent?: string;
  queries: string[];
};

export type HistoryMessage = {
  id: string;
  content: string;
  createdAt?: string;
  kind: 'user' | 'agent';
  materials?: ResearchMaterial[];
};
export type Message = HistoryMessage & { author: string };
export type Conversation = {
  id: string;
  mode: Mode;
  serverConversationId: string;
  threadId: string;
  participantId: string;
  unavailableReason?: string;
  title: string;
  participants: string[];
  messages: Message[];
  draft: string;
  createdAt: string;
};

// Remove only Yavin's retired local history; never read or import its records.
export function discardLocalHistory(): void {
  try { localStorage.removeItem('yavin.conversations.v1'); } catch { /* History always comes from the API. */ }
}
