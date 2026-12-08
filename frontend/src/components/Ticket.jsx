import Banknote from "./Banknote.jsx";
import { formatDay, formatTime, parseDate, relative, useCountUp } from "../utils.js";

// Le ticket de caisse : il « s'imprime » à chaque nouvelle détection.
export default function Ticket({ bills, total, lastReal, online, hasData, now }) {
  const shown = useCountUp(total);
  const hasBill = bills.length > 0;
  const lastDate = lastReal ? parseDate(lastReal.date) : null;
  const today = new Date(now);

  let state = "En attente d'un billet";
  if (hasBill) state = "Billets détectés";
  else if (online && !hasData) state = "Aucune détection reçue";

  return (
    <div className="ticket-wrap">
      <article className="ticket" aria-labelledby="ticket-title">
        <header className="ticket__head">
          <h2 id="ticket-title">Ticket de caisse</h2>
          <p>{formatDay(today)}</p>
          <p>{formatTime(today)}</p>
        </header>

        <div className="ticket__state" aria-live="polite">
          <span className={`pulse ${hasBill ? "pulse--on" : ""}`} />
          {state}
        </div>

        <ul className="lines">
          {hasBill ? (
            bills.map(({ value, count }) => (
              <li className="line" key={`${value}-${count}`}>
                <Banknote value={value} size="sm" />
                <span className="line__name">
                  Billet de {value} DT
                  <small>
                    {count} × {value}
                  </small>
                </span>
                <span className="line__sum">{count * value}</span>
              </li>
            ))
          ) : (
            <li className="line line--empty">
              Présentez un ou plusieurs billets devant la caméra.
            </li>
          )}
        </ul>

        <div className="ticket__total">
          <span>Total</span>
          <strong className={hasBill ? "" : "is-zero"}>
            {shown}
            <em>DT</em>
          </strong>
        </div>

        <p className="ticket__foot">
          {lastDate
            ? `Dernière détection ${relative(lastDate, now)}, à ${formatTime(lastDate)}`
            : "Aucune détection enregistrée"}
        </p>
      </article>
    </div>
  );
}
