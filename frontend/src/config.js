// Réglages de l'interface : modifiez ici sans toucher au reste du code.

// Intervalle d'actualisation automatique (en millisecondes).
export const POLL_MS = 1500;

// true  : les boutons « Valider » et « Annuler » ne sont actifs que si un billet est détecté.
// false : ils sont toujours actifs (pratique pour tester la commande de retour).
export const REQUIRE_BILL = true;

// Billets reconnus par le modèle et leur couleur d'encre.
export const BILLS = {
  5: { label: "5 DT", color: "#6B5BA6", dark: "#4B3F7E" },
  10: { label: "10 DT", color: "#2E8B6B", dark: "#1F6249" },
  20: { label: "20 DT", color: "#C4871A", dark: "#8F5F0C" },
  50: { label: "50 DT", color: "#2F6DB5", dark: "#1F4D82" },
};

export const BILL_VALUES = [5, 10, 20, 50];

// Libellés des commandes envoyées à l'objet connecté.
export const ACTIONS = {
  valider_paiement: "Paiement validé",
  annuler: "Paiement annulé",
};
