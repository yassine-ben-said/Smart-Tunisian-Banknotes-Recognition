# Caisse intelligente : interface web (React)

Interface de la caisse automatique de billets tunisiens (5, 10, 20 et 50 DT).
Elle affiche le ticket de caisse en direct, les statistiques, l'historique et envoie
les commandes « Valider le paiement » / « Annuler » vers l'objet connecté.

## Où placer le dossier

```
Projet IOT/
├── backend/      (server.js, node_modules, ...)
├── frontend/     <- ce dossier
├── best.pt
└── detection_mqtt.py
```

## Installation (une seule fois)

```
cd "Projet IOT/frontend"
npm install
```

## Mode développement (modifier et voir le résultat tout de suite)

1. Lancez le backend :  `cd backend` puis `node server.js`
2. Dans un autre terminal :  `cd frontend` puis `npm run dev`
3. Ouvrez http://localhost:5173

## Mode présentation (le plus simple le jour J)

```
cd frontend
npm run build
```

Les fichiers sont écrits dans `backend/public`. Il suffit ensuite de lancer
`node server.js` dans le dossier backend et d'ouvrir http://localhost:3000.

## Réglages

Tout se trouve dans `src/config.js` :
- `POLL_MS` : fréquence d'actualisation (1500 ms par défaut) ;
- `REQUIRE_BILL` : `true` = boutons actifs seulement si un billet est détecté, `false` = toujours actifs ;
- `BILLS` : couleur de chaque billet.

## Routes du backend utilisées

| Route | Rôle |
|---|---|
| `GET /api/last` | dernier état (billets détectés ou non) |
| `GET /api/detections?limit=10` | historique |
| `GET /api/stats` | nombre de détections par billet |
| `GET /api/commandes?limit=8` | journal des commandes (route à ajouter, voir ci-dessous) |
| `POST /api/commande` | envoie `{ "action": "valider_paiement" }` ou `{ "action": "annuler" }` |