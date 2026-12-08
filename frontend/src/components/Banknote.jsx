import { BILLS } from "../config.js";

// Petite illustration de billet, colorée selon sa valeur.
export default function Banknote({ value, size = "md" }) {
  const b = BILLS[value] || { color: "#64748B", dark: "#334155" };
  return (
    <span
      className={`note note--${size}`}
      style={{ "--n1": b.color, "--n2": b.dark }}
      aria-hidden="true"
    >
      <span className="note__value">{value}</span>
      <span className="note__unit">DT</span>
    </span>
  );
}
