import './yavin-logo.css';

export function YavinLogo() {
  return (
    <a className="yavin-logo" href="/#/" aria-label="Yavin, início">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M24 2v9m0 26v9M2 24h9m26 0h9M8.5 8.5l6.4 6.4m18.2 18.2 6.4 6.4M8.5 39.5l6.4-6.4m18.2-18.2 6.4-6.4" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span>yavin<span className="yavin-logo-dot">.</span></span>
    </a>
  );
}
