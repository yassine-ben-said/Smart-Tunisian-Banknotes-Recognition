import { formatTime } from "../utils.js";

export default function Header({ online, updatedAt }) {
  return (
    <header className="header">
      <div className="brand">
        <svg className="brand__mark" viewBox="0 0 48 48" aria-hidden="true">
          <rect x="2" y="9" width="44" height="30" rx="6" fill="#10303B" />
          <circle cx="24" cy="24" r="8.5" fill="none" stroke="#fff" strokeWidth="2.4" />
          <circle cx="24" cy="24" r="3.2" fill="#D3202F" />
          <path
            d="M8 16h6M34 32h6"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity=".7"
          />
        </svg>
        <div>
          <h1>Caisse intelligente</h1>
          <p>Reconnaissance de billets tunisiens par caméra</p>
        </div>
      </div>

      <div className={`status ${online ? "" : "status--off"}`} role="status">
        <span className="dot" />
        <span>{online ? "Serveur connecté" : "Serveur hors ligne"}</span>
        {online && updatedAt && <span className="status__time">{formatTime(updatedAt)}</span>}
      </div>
    </header>
  );
}
