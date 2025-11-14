from flask import Flask, request, jsonify
import joblib
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for Node.js backend calls

try:
    model = joblib.load("queue_model.pkl")
    features = joblib.load("model_features.pkl")
    print("✅ ML Model loaded successfully")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None
    features = None

@app.route("/")
def home():
    return jsonify({
        "status": "running",
        "message": "Queue Prediction API is operational",
        "version": "1.0"
    })

@app.route("/predict", methods=["POST"])
def predict():
    try:
        if not model or not features:
            return jsonify({"error": "ML model not loaded"}), 500

        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400

        # Default values for missing fields
        defaults = {
            "queue_length": 0,
            "avg_consult_time": 12.0,
            "doctor_speed": 1.0,
            "appointment_type": 0,
            "severity": 1,
            "arrival_minutes": 540  # 9:00 AM
        }

        # Build input array in correct feature order
        input_data = [data.get(f, defaults[f]) for f in features]
        X = np.array([input_data])

        # Predict wait time
        predicted_wait = model.predict(X)[0]
        predicted_wait = max(0.0, float(predicted_wait))

        return jsonify({
            "predicted_wait_time_mins": round(predicted_wait, 2),
            "status": "success"
        }), 200

    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        return jsonify({
            "error": str(e),
            "status": "error"
        }), 500

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint for Node.js backend"""
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "features": features if features else []
    }), 200

if __name__ == "__main__":
    print("🚀 Starting Queue Prediction API on port 5001...")
    print("📊 Accessible at http://localhost:5001")
    app.run(debug=True, port=5001, host="0.0.0.0")

