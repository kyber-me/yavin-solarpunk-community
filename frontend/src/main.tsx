import { StrictMode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ConversationPanel } from './features/chat/ConversationPanel';
import { ResearchPage, type ResearchSelection } from './features/research/ResearchPage';
import { MapView } from './features/map/MapView';
import { Arrival } from './components/Arrival';
import { VisitorMap } from './components/VisitorMap';
import { useArrivalSound } from './arrivalSound';
import { ManifestoPage } from './components/ManifestoPage';
import { AdminPage } from './components/AdminPage';
import { UnderConstructionPage } from './components/UnderConstructionPage';
import laboratoryIllustration from './assets/laboratorio-semeadura.png';
import { IdealizadorLoginPage } from './components/IdealizadorLoginPage';
import { hasIdealizadorAccess } from './idealizadorAccess';
import './styles.css';
import './features/map/map.css';

function subscribeToRoute(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const laboratoryHeadingId = 'laboratory-title';
const harnessHeadingId = 'admin-title';
type WorkspaceRoute = 'map' | 'laboratory' | 'harness';

function isWorkspaceRoute(route: string): route is WorkspaceRoute {
  return route === 'map' || route === 'laboratory' || route === 'harness';
}

function Workspace({ route }: { route: WorkspaceRoute | null }) {
  const inMap = route === 'map';
  const inLaboratory = route === 'laboratory';
  const inHarness = route === 'harness';
  const [mapExpanded, setMapExpanded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [research, setResearch] = useState<ResearchSelection>();
  const [silasChatRequest, setSilasChatRequest] = useState(0);
  const chatButton = useRef<HTMLButtonElement>(null);
  const previousChatOpen = useRef(false);
  const mapHeading = useRef<HTMLHeadingElement>(null);
  const previousRoute = useRef<WorkspaceRoute | null>(null);
  const headingId = inHarness ? harnessHeadingId : inLaboratory ? laboratoryHeadingId : 'map-title';

  useEffect(() => {
    if (route === null) {
      previousRoute.current = null;
      return;
    }
    document.title = inHarness ? 'Harness · Yavin' : inLaboratory ? 'Laboratório · Yavin' : 'Yavin · Oficina de futuros possíveis';
    if (previousRoute.current !== route) {
      if (inMap) mapHeading.current?.focus();
      else document.getElementById(headingId)?.focus();
    }
    previousRoute.current = route;
  }, [route, headingId, inHarness, inLaboratory, inMap]);

  useEffect(() => {
    if (!inMap) return;
    if (chatOpen) document.getElementById('panel-title')?.focus({ preventScroll: true });
    else if (previousChatOpen.current) {
      chatButton.current?.focus({ preventScroll: true });
      chatButton.current?.scrollIntoView({ block: 'nearest' });
    }
    previousChatOpen.current = chatOpen;
  }, [chatOpen, inMap, silasChatRequest]);

  return <div className={`app-shell ${inMap && mapExpanded ? 'map-expanded' : ''}`}>
    <a className="skip-link" href={`#${headingId}`} onClick={event => {
      event.preventDefault();
      (inMap ? mapHeading.current : document.getElementById(headingId))?.focus();
    }}>Ir para o conteúdo</a>
    <header className="workspace-header">
      <a className="wordmark" href="#/mapa" aria-label="Yavin, início"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="7" fill="currentColor" /><path d="M20 0v9m0 22v9M0 20h9m22 0h9M6 6l7 7m14 14 7 7M6 34l7-7M27 13l7-7" stroke="currentColor" strokeWidth="3" /></svg>YAVIN<span className="brand-period">.</span></a>
      <span className="workspace-caption">Oficina de futuros possíveis</span>
      <span className="preview-badge">PRÉVIA LOCAL</span>
      <nav className="header-navigation" aria-label="Navegação principal"><a href="#/mapa" aria-current={inMap ? 'page' : undefined}>Território</a><a href="#/laboratorio" aria-current={inLaboratory ? 'page' : undefined}>Laboratório <span aria-hidden="true">↗</span></a><a href="#/manifesto">Manifesto</a><a href="#/admin" aria-current={inHarness ? 'page' : undefined}>Harness</a></nav>
    </header>
    <nav className="workspace-rail" aria-label="Espaços de trabalho">
      <a href="#/mapa" aria-current={inMap ? 'page' : undefined}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16" /></svg><span>Território</span></a>
      <a href="#/laboratorio" aria-current={inLaboratory ? 'page' : undefined}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 3h8M10 3v7L4 20h16l-6-10V3M7 15h10" /></svg><span>Laboratório</span></a>
      <span className="rail-note">PENSAR · FAZER · REFAZER</span>
    </nav>
    <div className={`workspace-content ${inHarness ? 'harness-workspace' : inLaboratory ? 'laboratory-workspace' : 'map-workspace'} ${inMap && chatOpen ? 'drawer-open' : ''}`} onKeyDownCapture={event => {
      if (inMap && chatOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setChatOpen(false);
      }
    }}>
      <MapView hidden={!inMap} headingRef={mapHeading} expanded={mapExpanded} onToggleExpanded={() => setMapExpanded(value => !value)} chatOpen={chatOpen} onToggleChat={() => setChatOpen(value => !value)} chatButtonRef={chatButton} onOpenSilasChat={() => { setChatOpen(true); setSilasChatRequest(value => value + 1); }} />
      {research ? (
        <div hidden={!inLaboratory}><ResearchPage headingId={laboratoryHeadingId} research={research} /></div>
      ) : <UnderConstructionPage
        title="Laboratório"
        headingId={laboratoryHeadingId}
        hidden={!inLaboratory}
        illustration={{
          src: laboratoryIllustration,
          alt: 'Uma pessoa e um robô agrícola semeiam juntos.',
          width: 1312,
          height: 1199,
        }}
        backLink={{ href: '#/mapa', label: 'Voltar ao território' }}
      />}
      {inHarness && <AdminPage headingId={harnessHeadingId} />}
      <div id="conversation-surface" className="conversation-surface" hidden={!inMap || !chatOpen}>
        <ConversationPanel silasChatRequest={silasChatRequest} drawer onCollapse={() => setChatOpen(false)}
          onOpenResearch={selection => {
            setResearch(selection);
            window.location.hash = '#/laboratorio';
          }} />
      </div>
    </div>
  </div>;
}

const getExperience = () => {
  const hash = window.location.hash;
  if (hash === '#/admin') return hasIdealizadorAccess() ? 'harness' : 'idealizador-login';
  if (hash === '#/acesso') return 'idealizador-login';
  if (hash === '#/mapa') return 'map';
  if (hash === '#/laboratorio') return 'laboratory';
  if (hash === '#/visita') return 'visit';
  if (hash === '#/manifesto') return 'manifesto';
  if (window.location.pathname === '/admin') return hasIdealizadorAccess() ? 'harness' : 'idealizador-login';
  return 'arrival';
};

function App() {
  const experience = useSyncExternalStore(subscribeToRoute, getExperience);
  const workspaceRoute = isWorkspaceRoute(experience) ? experience : null;
  const sound = useArrivalSound(workspaceRoute === null);
  const [atelierVisited, setAtelierVisited] = useState(workspaceRoute !== null);
  const previousExperience = useRef(experience);
  useEffect(() => {
    if (workspaceRoute !== null) setAtelierVisited(true);
    else document.title = experience === 'visit' ? 'Visite Yavin · Território em formação' : experience === 'manifesto' ? 'Manifesto Solarpunk · Yavin' : experience === 'idealizador-login' ? 'Acesso do Idealizador · Yavin' : 'Yavin · O futuro tem lugar';
    if (previousExperience.current !== experience) {
      window.scrollTo(0, 0);
      if (experience === 'arrival') document.getElementById('arrival-title')?.focus();
      if (experience === 'visit') document.getElementById('visitor-territory-title')?.focus();
      if (experience === 'manifesto') document.getElementById('manifesto-title')?.focus();
      if (experience === 'idealizador-login') document.getElementById('idealizador-login-title')?.focus();
    }
    previousExperience.current = experience;
  }, [experience, workspaceRoute]);
  return <>
    {experience === 'arrival' && <Arrival sound={sound} />}
    {experience === 'visit' && <VisitorMap sound={sound} />}
    {experience === 'manifesto' && <ManifestoPage sound={sound} />}
    {experience === 'idealizador-login' && <IdealizadorLoginPage />}
    {(atelierVisited || workspaceRoute !== null) && <div hidden={workspaceRoute === null}><Workspace route={workspaceRoute} /></div>}
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
