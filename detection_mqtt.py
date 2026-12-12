# Objet connecté : détection des billets par la webcam, publication des
# résultats sur le broker MQTT et réception des commandes de retour.

import json
import time
from datetime import datetime

import cv2                                     # OpenCV : capture webcam et affichage
import paho.mqtt.client as mqtt                # client MQTT (publish / subscribe)
from ultralytics import YOLO                   # chargement et utilisation du modèle YOLO

# ---------------- 1. Configuration ----------------
BROKER = "broker.hivemq.com"
PORT = 1883
BASE = "iot/yassine2026/billets"                # préfixe commun des topics
TOPIC_DETECTION = BASE + "/detection"           # topic de publication des détections
TOPIC_COMMANDE = BASE + "/commande"             # topic de réception des commandes

MODEL_PATH = "best.pt"                          # poids du modèle entraîné sur Google Colab
CONF = 0.5                                      # seuil de confiance (ignorer les détections < 50 %)
STABLE_FRAMES = 8                               # nombre d'images identiques avant d'envoyer
CAMERA_INDEX = 1                                # !!! Camo Camera (Main Camera = 0)


FONT = cv2.FONT_HERSHEY_SIMPLEX
derniere_commande = {"texte": "", "jusqu_a": 0.0}

# Action reçue -> message affiché
TEXTES_COMMANDES = {
    "valider_paiement": "PAIEMENT VALIDE",
    "annuler": "PAIEMENT ANNULE",
}


# ---------------- 2. FONCTIONS MQTT ----------------
def on_connect(client, userdata, flags, reason_code, properties):
    """Appelée automatiquement quand la connexion au broker est établie."""
    print("Connecte au broker, code :", reason_code)
    client.subscribe(TOPIC_COMMANDE)
    print("Abonne a :", TOPIC_COMMANDE)


def on_message(client, userdata, msg):
    """Appelée à chaque message reçu sur un topic auquel on est abonné."""
    try:
        data = json.loads(msg.payload.decode("utf-8"))
        action = data.get("action", "inconnue")
    except (ValueError, AttributeError):
        action = "inconnue"
    print("Commande recue :", action)
    derniere_commande["texte"] = TEXTES_COMMANDES.get(action, "COMMANDE : " + str(action))
    derniere_commande["jusqu_a"] = time.time() + 7     # affichee 7 secondes


def publier(client, noms):
    """Construit le message JSON de détection et le publie sur le topic."""
    message = {
        "detecte": len(noms) > 0,                   # True s'il y'a au moins 1 seul Billet
        "billets": noms,                            # valeurs détectées
        "total": sum(int(n) for n in noms),
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),           # Date et Heure
    }
    client.publish(TOPIC_DETECTION, json.dumps(message), qos=1)
    print("Publie :", message)



# ---------------- 3. INITIALISATION ----------------
# Important 

model = YOLO(MODEL_PATH)  # charger le modèle entraîné

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)                              # Créer le client MQTT
client.on_connect = on_connect                                                      # Appel de la fonction à la connexion
client.on_message = on_message                                                      # Appel de la fonction à la réception d'un message
client.connect(BROKER, PORT, 60)
client.loop_start()

cap = cv2.VideoCapture(CAMERA_INDEX)                                                # Ouvrir la webcam
etat_candidat = None
compteur = 0
dernier_publie = None

# ---------------- 4. BOUCLE PRINCIPALE : une itération = une image de la webcam ----------------
while True:
    ok, frame = cap.read()
    if not ok:
        break

    img = cv2.resize(frame, (640, 640))
    result = model.predict(img, conf=CONF, verbose=False)[0]
    # Noms des classes détectées et triés
    noms = sorted(result.names[int(b.cls)] for b in result.boxes)
    total = sum(int(n) for n in noms)

    # N'envoyer que si l'état est stable pendant plusieurs images
    if noms == etat_candidat:
        compteur += 1
    else:
        etat_candidat = noms
        compteur = 1
    if compteur >= STABLE_FRAMES and noms != dernier_publie:
        publier(client, noms)
        dernier_publie = list(noms)

    # --- Affichage ---
    annotated = result.plot()
    cv2.putText(annotated, f"Total: {total} DT", (10, 30), FONT, 1, (0, 255, 0), 2)
    if time.time() < derniere_commande["jusqu_a"]:
        cv2.putText(annotated, derniere_commande["texte"], (10, 70), FONT, 1, (0, 0, 255), 2)

    affiche = cv2.resize(annotated, (1000, 750))   # taille d'affichage seulement (largeur, hauteur)
    cv2.imshow("Caisse billets", affiche)          
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
client.loop_stop()
client.disconnect()