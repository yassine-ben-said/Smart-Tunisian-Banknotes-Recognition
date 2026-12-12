import express from "express";
import mqtt from "mqtt";
import mysql from "mysql2/promise";
import cors from "cors";

// ---------------- 0. Configuration ----------------
const BASE = "iot/yassine2026/billets";
const TOPIC_DETECTION = `${BASE}/detection`;
const TOPIC_COMMANDE = `${BASE}/commande`;

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password : "123456",
  database: "billets_db",
  dateStrings: true,
});
// -----------------------------------------------

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ---------- 1. MQTT : réception des détections ----------
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");    // connexion au broker

client.on("connect", () => {
  console.log("Connecte au broker MQTT");
  client.subscribe(TOPIC_DETECTION, (err) => {                    // à la connexion : Abonnement au topic de la détection
    if (err) console.error("Erreur d'abonnement :", err.message);
    else console.log("Abonne a :", TOPIC_DETECTION);
  });
});

// ------ 2. Réception d'un message et enregistrement en base -----------
client.on("message", async (topic, payload) => {
  if (topic !== TOPIC_DETECTION) return;                      // Traiter seulement les détections
  try {
    const data = JSON.parse(payload.toString()); 
    await pool.query(                                         // Insetion en base de données de la détection 
      "INSERT INTO detections (detecte, billets, total, date_detection) VALUES (?, ?, ?, ?)",
      [
        data.detecte ? 1 : 0,
        JSON.stringify(data.billets || []),
        Number(data.total) || 0,
        data.date || new Date(),
      ]
    );
    console.log("Enregistre :", data);
  } catch (e) {
    console.error("Erreur sur le message :", e.message);
  }
});

// ---------- Traduction pour le frontend React  ----------
function formater(r) {
  let billets = [];
  try {
    billets = JSON.parse(r.billets);
  } catch (e) {}
  return {
    id: r.id,
    detecte: !!r.detecte,
    billets,
    total: r.total,
    date: r.date_detection,
  };
}

// ---------- API REST ----------
// Historique des détections (seulement les vraies détections par défaut)
app.get("/api/detections", async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 500); // min, max
    const filtre = req.query.tout === "1" ? "" : "WHERE detecte = 1"; 
    const [rows] = await pool.query(
      `SELECT * FROM detections ${filtre} ORDER BY id DESC LIMIT ?`, // Plus récentes d'abord
      [limit]
    );
    res.json(rows.map(formater));
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

// Dernière détection enregistrée : l'état actuel
app.get("/api/last", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM detections ORDER BY id DESC LIMIT 1"   
    );
    res.json(rows.length ? formater(rows[0]) : null);
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

// Statistiques : nombre de détections de chaque valeur de billet
app.get("/api/stats", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT billets FROM detections WHERE detecte = 1"      // seulement les vraies détections
    );
    const compte = { 5: 0, 10: 0, 20: 0, 50: 0 };             // Compteurs initialisés à zéro
    rows.forEach((r) => {                                     // pour chaque détection 
      try {
        JSON.parse(r.billets).forEach((b) => {                // pour chaque billet de la liste 
          compte[b] = (compte[b] || 0) + 1;                   // incrémente son compteur
        });
      } catch (e) {}
    });
    res.json({ nombre_detections: rows.length, par_billet: compte });
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

// Envoyer une commande vers l'objet
app.post("/api/commande", async (req, res) => {
  const action = req.body.action;
  if (!["valider_paiement", "annuler"].includes(action)) {
    return res.status(400).json({ erreur: "action invalide" });
  }
  try {
    client.publish(TOPIC_COMMANDE, JSON.stringify({ action }));
    await pool.query("INSERT INTO commandes (action) VALUES (?)", [action]);
    console.log("Commande envoyee :", action);
    res.json({ ok: true, action });
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.get("/api/commandes", async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const [rows] = await pool.query(
      "SELECT id, action, envoyee_le FROM commandes ORDER BY id DESC LIMIT ?",
      [limit]
    );
    res.json(rows.map((r) => ({ id: r.id, action: r.action, date: r.envoyee_le })));
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.listen(3000, () => console.log("Serveur sur http://localhost:3000"));