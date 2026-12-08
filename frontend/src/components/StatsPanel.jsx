import Banknote from "./Banknote.jsx";
import { BILLS, BILL_VALUES } from "../config.js";

export default function StatsPanel({ stats }) {
  const per = stats?.par_billet || {};
  const max = Math.max(1, ...BILL_VALUES.map((v) => per[v] || 0));
  const n = stats?.nombre_detections;

  return (
    <section className="panel" aria-labelledby="stats-title">
      <div className="panel__head">
        <h2 id="stats-title">Billets reconnus</h2>
        {typeof n === "number" && (
          <span className="meta">
            {n} détection{n > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <ul className="stats">
        {BILL_VALUES.map((v) => {
          const count = per[v] || 0;
          return (
            <li className="stat" key={v}>
              <Banknote value={v} size="md" />
              <div className="stat__body">
                <div className="stat__row">
                  <span>{BILLS[v].label}</span>
                  <strong>{count}</strong>
                </div>
                <div className="bar">
                  <span style={{ width: `${(count / max) * 100}%`, background: BILLS[v].color }} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
