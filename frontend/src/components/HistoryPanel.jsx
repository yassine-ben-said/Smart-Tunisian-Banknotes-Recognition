import { BILLS } from "../config.js";
import { formatTime, groupBills, parseDate, relative } from "../utils.js";

export default function HistoryPanel({ history, now }) {
  const rows = (history || []).filter((h) => h.detecte);

  return (
    <section className="panel" aria-labelledby="history-title">
      <div className="panel__head">
        <h2 id="history-title">Historique des détections</h2>
        {rows.length > 0 && (
          <span className="meta">
            {rows.length > 1 ? `Les ${rows.length} dernières` : "La dernière"}
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="empty">
          Aucune détection pour l'instant. Présentez un billet devant la caméra : il apparaîtra ici.
        </p>
      ) : (
        <table className="ledger">
          <thead>
            <tr>
              <th scope="col">Heure</th>
              <th scope="col">Billets</th>
              <th scope="col" className="num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = parseDate(r.date);
              return (
                <tr key={r.id}>
                  <td>
                    <span className="time">{formatTime(d)}</span>
                    <span className="muted">{relative(d, now)}</span>
                  </td>
                  <td>
                    <span className="chips">
                      {groupBills(r.billets).map(({ value, count }) => (
                        <span
                          className="chip"
                          key={value}
                          style={{ "--n1": (BILLS[value] || {}).color || "#64748B" }}
                        >
                          <i />
                          {count > 1 ? `${count} × ` : ""}
                          {value} DT
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="num">{r.total} DT</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
