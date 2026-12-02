import type { RefObject } from 'react';
import { WorkshopReference } from '../../components/WorkshopReference';

export function MapEditorial({ hidden, headingRef, showChatButton, onOpenChat }: {
  hidden: boolean;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  showChatButton: boolean;
  onOpenChat: () => void;
}) {
  return <section className="arrival" hidden={hidden} aria-label="Oficina de futuros possíveis">
    <div className="arrival-copy">
      <span className="eyebrow">LABORATÓRIO DE INVESTIGAÇÃO · SOLARPUNK</span>
      <h1 id="map-title" ref={headingRef} tabIndex={-1}>O futuro se<br />faz <span className="together">junto<svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11Q145-4 296 6M24 15Q146 3 273 11" /></svg></span><span className="headline-period">.</span></h1>
      <div className="arrival-bottom">
        <p>Uma comunidade começa com perguntas.<br />Aqui, pessoas e agentes investigam<br className="desktop-break" /> o que podemos construir.</p>
        {showChatButton && <button type="button" className="action-link" onClick={onOpenChat}>Abrir conversas<span aria-hidden="true">↗</span></button>}
      </div>
    </div>
    <WorkshopReference />
  </section>
}
