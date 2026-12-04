import type { Ref } from 'react';
import './under-construction.css';

type Props = {
  title: string;
  headingId: string;
  headingRef?: Ref<HTMLHeadingElement>;
  hidden?: boolean;
  backLink?: { href: string; label: string };
  illustration?: { src: string; alt: string; width: number; height: number };
};

export function UnderConstructionPage({ title, headingId, headingRef, hidden, backLink, illustration }: Props) {
  return (
    <main className="under-construction-page" hidden={hidden} aria-labelledby={headingId}>
      <div className="under-construction-card">
        <div>
          <h1 id={headingId} ref={headingRef} tabIndex={-1}>{title}</h1>
          <p>Abra um material da conversa para examiná-lo aqui.</p>
          {backLink && (
            <a className="under-construction-back" href={backLink.href}>
              <span aria-hidden="true">←</span> {backLink.label}
            </a>
          )}
        </div>
        {illustration && (
          <img className="under-construction-art" {...illustration} loading="lazy" decoding="async" />
        )}
      </div>
    </main>
  );
}
