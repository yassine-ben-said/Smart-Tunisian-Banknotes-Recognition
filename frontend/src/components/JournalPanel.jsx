import { ACTIONS } from "../config.js";
import { formatTime, parseDate, relative } from "../utils.js";

export default function JournalPanel({ items, now }) {
  return (
    <section className="panel" aria-labelledby="journal-title">
      <div className="panel__head">
        <h2 id="journal-title">Commandes envoyées</h2>
      </div>

      {items.length === 0 ? (
        <p className="empty">
          Aucune commande pour l'instant. Les boutons Valider et Annuler les enregistrent ici.
        </p>
      ) : (
        <ul className="journal">
          {items.map((c) => {
            const d = parseDate(c.date);
            const ok = c.action === "valider_paiement";
            return (
              <li key={c.id}>
                <svg
                  className={`journal__icon ${ok ? "is-ok" : "is-cancel"}`}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="11" />
                  {ok ? (
                    <path d="M7 12.5l3.2 3.2L17 9" />
                  ) : (
                    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />
                  )}
                </svg>
                <span className="journal__label">{ACTIONS[c.action] || c.action}</span>
                <span className="muted">
                  {relative(d, now)}
                  {d ? `, ${formatTime(d)}` : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
