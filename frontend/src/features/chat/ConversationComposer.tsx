import type { FormEvent, RefObject } from 'react';
import type { Mode } from './conversations';

type Props = {
  draft: string;
  mode: Mode;
  agentName: string;
  sending: boolean;
  readOnly: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onDraftChange: (draft: string) => void;
  onSubmit: (event: FormEvent) => void;
};

export function ConversationComposer({ draft, mode, agentName, sending, readOnly, textareaRef, onDraftChange, onSubmit }: Props) {
  const meeting = mode === 'meeting';
  const disabled = sending || readOnly;

  return (
    <form className="composer" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="message">
        {meeting ? 'Mensagem para a reunião' : `Mensagem para ${agentName}`}
      </label>
      <div className="composer-box">
        <textarea
          id="message"
          ref={textareaRef}
          rows={3}
          maxLength={12000}
          disabled={disabled}
          placeholder={meeting ? 'Traga uma questão para a mesa…' : readOnly ? 'Registro disponível para consulta' : `Escreva para ${agentName}…`}
          value={draft}
          onChange={event => onDraftChange(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="composer-actions">
          <span>Enter para enviar · Shift + Enter para nova linha</span>
          <button className="send-button" type="submit" disabled={disabled || !draft.trim()} aria-label="Enviar mensagem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m4 11 8-8 8 8M12 3v18" />
            </svg>
          </button>
        </div>
      </div>
      {readOnly && <p className="connection-note">Envio indisponível.</p>}
    </form>
  );
}
