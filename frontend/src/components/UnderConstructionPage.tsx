import type { Ref } from 'react';
import './under-construction.css';

type Props = {
  title: string;
  headingId: string;
  headingRef?: Ref<HTMLHeadingElement>;
  hidden?: boolean;
  backLink?: { href: string; label: string };
};

export function UnderConstructionPage({ title, headingId, headingRef, hidden, backLink }: Props) {
  return (
    <main className="under-construction-page" hidden={hidden} aria-labelledby={headingId}>
      <div className="under-construction-card">
        <h1 id={headingId} ref={headingRef} tabIndex={-1}>{title}</h1>
        <p>Em construção.</p>
        {backLink && (
          <a className="under-construction-back" href={backLink.href}>
            <span aria-hidden="true">←</span> {backLink.label}
          </a>
        )}
      </div>
    </main>
  );
}
