from flask import Flask, request, jsonify
import joblib
import numpy as np

app = Flask(__name__)

model = joblib.load("queue_model.pkl")
features = joblib.load("model_features.pkl")

doctor_stats = {}

@app.route("/")
def home():
    return "Queue Prediction (Dynamic) API is running!"

@app.route("/update_doctor_time", methods=["POST"])
def update_doctor_time():
    data = request.get_json()

    doctor_id = str(data.get("doctor_id"))
    consult_time = float(data.get("consult_time", 0))
    doctor_name = data.get("doctor_name", f"Doctor_{doctor_id}")

    if consult_time <= 0:
        return jsonify({"error": "consult_time must be greater than 0"}), 400

    
    if doctor_id not in doctor_stats:
        doctor_stats[doctor_id] = {
            "doctor_name": doctor_name,
            "patients_seen": 1,
            "total_time": consult_time,
            "live_avg_time": consult_time,
            "doctor_speed": round(12 / consult_time, 2)  # baseline = 12 mins
        }
    else:
        stats = doctor_stats[doctor_id]
        stats["patients_seen"] += 1
        stats["total_time"] += consult_time
        stats["live_avg_time"] = stats["total_time"] / stats["patients_seen"]
        stats["doctor_speed"] = round(12 / stats["live_avg_time"], 2)

    return jsonify({
        "message": "Doctor stats updated successfully",
        "doctor_id": doctor_id,
        "doctor_name": doctor_stats[doctor_id]["doctor_name"],
        "live_avg_time": round(doctor_stats[doctor_id]["live_avg_time"], 2),
        "doctor_speed": doctor_stats[doctor_id]["doctor_speed"]
    })

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    doctor_id = str(data.get("doctor_id"))

    if doctor_id in doctor_stats:
        live_avg = doctor_stats[doctor_id]["live_avg_time"]
        speed = doctor_stats[doctor_id]["doctor_speed"]
    else:
        live_avg = data.get("avg_consult_time", 12.0)
        speed = data.get("doctor_speed", 1.0)

    defaults = {
        "queue_length": 0,
        "avg_consult_time": live_avg,
        "doctor_speed": speed,
        "appointment_type": 0,
        "severity": 1,
        "arrival_minutes": 540
    }

    input_data = [data.get(f, defaults[f]) for f in features]
    X = np.array([input_data])

    predicted_wait = float(model.predict(X)[0])

    return jsonify({
        "predicted_wait_time_mins": round(predicted_wait, 2),
        "used_avg_consult_time": round(live_avg, 2),
        "used_doctor_speed": round(speed, 2)
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
