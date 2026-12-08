// Appels vers le backend Express (même adresse que la page).

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const getLast = () => get("/api/last");
export const getDetections = (limit = 12) => get(`/api/detections?limit=${limit}`);
export const getStats = () => get("/api/stats");
export const getCommandes = (limit = 8) => get(`/api/commandes?limit=${limit}`);

export async function sendCommande(action) {
  const res = await fetch("/api/commande", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
