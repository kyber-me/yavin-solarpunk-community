import { lazy, Suspense, useState } from 'react';
import type { ResearchMaterial } from '../chat/conversations';
import './research.css';

const ResearchMarkdown = lazy(() => import('./ResearchMarkdown'));

export type ResearchSelection = {
  id: string;
  title: string;
  materials: ResearchMaterial[];
  materialId: string;
};

export function ResearchPage({ headingId, research }: { headingId: string; research: ResearchSelection }) {
  const [selection, setSelection] = useState<{ research: ResearchSelection; materialId: string }>();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const materialId = selection?.research === research ? selection.materialId : research.materialId;
  const material = research.materials.find(item => item.id === materialId) ?? research.materials[0];
  const readingTitle = material.rawContent ? 'Texto extraído'
    : material.origin === 'Pesquisa web' ? 'Trecho retornado' : 'Trechos recuperados';
  const noteKey = JSON.stringify([research.id, material.id]);

  return <section className="research-page" aria-labelledby={headingId}>
    <header className="research-header">
      <p className="eyebrow">Laboratório / Materiais da conversa</p>
      <h1 id={headingId} tabIndex={-1}>{research.title}</h1>
      <a href="#/mapa">← Voltar à conversa</a>
    </header>
    <div className="research-layout">
      <nav className="research-sources" aria-label="Materiais encontrados">
        <h2>Materiais encontrados</h2>
        <ul>{research.materials.map(item => (
          <li key={item.id}>
            <button type="button" aria-pressed={material.id === item.id} onClick={() => setSelection({ research, materialId: item.id })}>
              <span>{item.title}</span>
              <small>{item.origin}</small>
            </button>
          </li>
        ))}</ul>
      </nav>
      <article className="research-reading" aria-labelledby="research-material-title">
        <p className="eyebrow">{material.origin}</p>
        <h2 id="research-material-title">{material.title}</h2>
        {material.url && <a href={material.url} target="_blank" rel="noopener noreferrer">Abrir fonte (nova aba)</a>}
        <h3>{readingTitle}</h3>
        {material.rawContent
          ? <Suspense fallback={<p role="status">Carregando texto…</p>}>
              <ResearchMarkdown content={material.rawContent} url={material.url} />
            </Suspense>
          : <blockquote className="research-excerpt">{material.content || 'A pesquisa retornou apenas o link da fonte.'}</blockquote>}
        {material.queries.length > 0 && <>
          <h3>Consultas</h3>
          <ul>{material.queries.map(query => <li key={query}>{query}</li>)}</ul>
        </>}
        <label htmlFor="research-notes">Anotações sobre o material</label>
        <textarea id="research-notes" value={notes[noteKey] ?? ''}
          onChange={event => {
            const value = event.target.value;
            setNotes(previous => ({ ...previous, [noteKey]: value }));
          }} />
      </article>
    </div>
  </section>;
}
