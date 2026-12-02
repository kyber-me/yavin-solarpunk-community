export function MapControls({ canZoomIn, canZoomOut, canCenter, onZoomIn, onZoomOut, onCenter }: {
  canZoomIn: boolean;
  canZoomOut: boolean;
  canCenter: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenter: () => void;
}) {
  return (
    <div className="map-controls" role="group" aria-label="Controles do mapa">
      <button type="button" onClick={onZoomIn} aria-label="Aproximar mapa" title="Aproximar mapa" disabled={!canZoomIn}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <button type="button" onClick={onZoomOut} aria-label="Afastar mapa" title="Afastar mapa" disabled={!canZoomOut}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14" /></svg></button>
      <button type="button" onClick={onCenter} aria-label="Centralizar mapa" title="Centralizar mapa" disabled={!canCenter}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="6" /><path d="M12 2v5m0 10v5M2 12h5m10 0h5" /></svg>
      </button>
    </div>
  );
}
