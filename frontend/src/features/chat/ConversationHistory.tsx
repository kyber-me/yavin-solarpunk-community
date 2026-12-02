import type { ReactNode, RefObject } from 'react';
import type { Conversation } from './conversations';

type Props = {
  conversation: Pick<Conversation, 'title' | 'createdAt' | 'messages'>;
  historyRef: RefObject<HTMLDivElement | null>;
  loading: boolean;
  pendingResponse?: string;
  error?: string;
  onRetry: () => void;
  emptyState: ReactNode;
  historyNote: string;
};

const time = (date: string) => new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(date));

export function ConversationHistory({ conversation, historyRef, loading, pendingResponse, error, onRetry, emptyState, historyNote }: Props) {
  const { title, createdAt, messages } = conversation;

  return (
    <div className="message-history" ref={historyRef} role="log" aria-label={`Mensagens de ${title}`} aria-live="polite" tabIndex={0}>
      {loading ? <p role="status">Carregando mensagens do servidor…</p> : error !== undefined ? (
        <div role="alert">
          <p>{error}</p>
          <button className="text-button" onClick={onRetry}>Tentar novamente</button>
        </div>
      ) : !messages.length ? (pendingResponse ? null : emptyState) : (
        <>
          <div className="history-divider">{new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(new Date(createdAt))}</div>
          {messages.map(message => (
            <article key={message.id} className={`message message-${message.kind ?? (message.author === 'Você' ? 'user' : message.author === 'Silas' ? 'agent' : 'system')}`}>
              <header><span>{message.author}</span><time dateTime={message.createdAt}>{time(message.createdAt)}</time></header>
              <p>{message.content}</p>
            </article>
          ))}
          <p className="pending-note">{historyNote}</p>
        </>
      )}
      {pendingResponse && (
        <p className="pending-response" aria-hidden="true">
          <span className="pending-response-dot" />
          {pendingResponse}
        </p>
      )}
    </div>
  );
}
