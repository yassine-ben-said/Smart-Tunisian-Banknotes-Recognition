import json
from datetime import datetime
import paho.mqtt.client as mqtt

BROKER = "broker.hivemq.com"
TOPIC = "iot/yassine2026/billets/detection"

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.connect(BROKER, 1883, 60)
client.loop_start()

message = {
    "billets": ["20", "5"],
    "total": 25,
    "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
}
info = client.publish(TOPIC, json.dumps(message))
info.wait_for_publish()
print("Message envoyé :", message)

client.loop_stop()
client.disconnect()