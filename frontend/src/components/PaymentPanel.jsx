// Les deux commandes de retour : elles partent vers l'objet connecté via le backend et MQTT.
export default function PaymentPanel({ total, hasBill, canAct, busy, feedback, onAction }) {
  const disabled = !canAct || Boolean(busy);

  return (
    <section className="pay" aria-labelledby="pay-title">
      <h2 id="pay-title">Paiement</h2>
      <p className="pay__amount">
        {hasBill ? (
          <>
            <strong>{total} DT</strong> à encaisser
          </>
        ) : (
          "Aucun billet sur la caisse."
        )}
      </p>

      <div className="pay__buttons">
        <button
          type="button"
          className="btn btn--primary"
          disabled={disabled}
          onClick={() => onAction("valider_paiement")}
        >
          {busy === "valider_paiement" ? "Envoi en cours…" : "Valider le paiement"}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={disabled}
          onClick={() => onAction("annuler")}
        >
          {busy === "annuler" ? "Envoi en cours…" : "Annuler"}
        </button>
      </div>

      <p
        className={`pay__hint ${feedback ? `pay__hint--${feedback.type}` : ""}`}
        aria-live="polite"
      >
        {feedback
          ? feedback.text
          : canAct
          ? "La commande est envoyée à l'objet connecté par MQTT."
          : "Présentez un billet devant la caméra pour activer le paiement."}
      </p>
    </section>
  );
}
