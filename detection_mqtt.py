import json
import time
from datetime import datetime

import cv2
import paho.mqtt.client as mqtt
from ultralytics import YOLO

# ---------------- Configuration ----------------
BROKER = "broker.hivemq.com"
PORT = 1883
BASE = "iot/yassine2026/billets"
TOPIC_DETECTION = BASE + "/detection"
TOPIC_COMMANDE = BASE + "/commande"

MODEL_PATH = "best.pt"
CONF = 0.5            # seuil de confiance
STABLE_FRAMES = 8     # nombre d'images identiques avant d'envoyer
CAMERA_INDEX = 0
# -----------------------------------------------

FONT = cv2.FONT_HERSHEY_SIMPLEX
derniere_commande = {"texte": "", "jusqu_a": 0.0}

TEXTES_COMMANDES = {
    "valider_paiement": "PAIEMENT VALIDE",
    "annuler": "PAIEMENT ANNULE",
}


def on_connect(client, userdata, flags, reason_code, properties):
    print("Connecte au broker, code :", reason_code)
    client.subscribe(TOPIC_COMMANDE)
    print("Abonne a :", TOPIC_COMMANDE)


def on_message(client, userdata, msg):
    try:
        data = json.loads(msg.payload.decode("utf-8"))
        action = data.get("action", "inconnue")
    except (ValueError, AttributeError):
        action = "inconnue"
    print("Commande recue :", action)
    derniere_commande["texte"] = TEXTES_COMMANDES.get(action, "COMMANDE : " + str(action))
    derniere_commande["jusqu_a"] = time.time() + 5     # affichee 5 secondes


def publier(client, noms):
    message = {
        "detecte": len(noms) > 0,
        "billets": noms,
        "total": sum(int(n) for n in noms),
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }
    client.publish(TOPIC_DETECTION, json.dumps(message), qos=1)
    print("Publie :", message)


model = YOLO(MODEL_PATH)

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_connect = on_connect
client.on_message = on_message
client.connect(BROKER, PORT, 60)
client.loop_start()

cap = cv2.VideoCapture(CAMERA_INDEX)
etat_candidat = None
compteur = 0
dernier_publie = None

while True:
    ok, frame = cap.read()
    if not ok:
        break

    img = cv2.resize(frame, (640, 640))            # même format qu'à l'entraînement
    result = model.predict(img, conf=CONF, verbose=False)[0]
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

    annotated = result.plot()
    cv2.putText(annotated, f"Total: {total} DT", (10, 30), FONT, 1, (0, 255, 0), 2)
    if time.time() < derniere_commande["jusqu_a"]:
        cv2.putText(annotated, derniere_commande["texte"], (10, 70), FONT, 1, (0, 0, 255), 2)

    cv2.imshow("Caisse billets", annotated)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
client.loop_stop()
client.disconnect()