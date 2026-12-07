import cv2
from ultralytics import YOLO

model = YOLO("best.pt")
cap = cv2.VideoCapture(0)          # si l'image est noire, essayez 1

while True:
    ok, frame = cap.read()
    if not ok:
        break
    img = cv2.resize(frame, (640, 640))     # même format qu'à l'entraînement
    result = model.predict(img, conf=0.5, verbose=False)[0]

    total = 0
    for box in result.boxes:
        nom = result.names[int(box.cls)]    # '5', '10', '20' ou '50'
        total += int(nom)

    annotated = result.plot()
    cv2.putText(annotated, f"Total: {total} DT", (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
    cv2.imshow("Test billets", annotated)
    if cv2.waitKey(1) & 0xFF == ord("q"):   # touche q pour quitter
        break

cap.release()
cv2.destroyAllWindows()