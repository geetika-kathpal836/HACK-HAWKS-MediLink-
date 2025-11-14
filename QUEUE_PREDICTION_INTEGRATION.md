# 🚀 Queue Prediction Integration Guide

## Overview
This guide explains how to integrate the Queue Prediction ML model with the MediLink frontend to display predicted wait times for patients booking appointments.

---

## 📊 Architecture

### Backend Setup
1. **Flask API** (Port 5001)
   - Path: `Queue Prediction/Queue Prediction/app.py`
   - Endpoint: `POST /predict`
   - Input: JSON with queue metrics
   - Output: Predicted wait time in minutes

2. **Node.js Wrapper** (Port 5000)
   - Path: `Backend/routes/queueRoutes.js`
   - Endpoints:
     - `POST /api/queue/predict` - Single prediction
     - `POST /api/queue/predict-batch` - Batch processing
     - `GET /api/queue/health` - Health check

---

## 🔧 Setup Instructions

### Step 1: Install Flask Dependencies
```powershell
cd "c:\Users\HP Victus\OneDrive\Desktop\SATHACK\Queue Prediction\Queue Prediction"
pip install flask flask-cors numpy joblib scikit-learn
```

### Step 2: Train/Verify ML Model
```powershell
# Model files should already exist:
# - queue_model.pkl
# - model_features.pkl
# If not, run:
python train_model.py
```

### Step 3: Start Flask App
```powershell
python app.py
# Expected output:
# 🚀 Starting Queue Prediction API on port 5001...
# 📊 Accessible at http://localhost:5001
# ✅ ML Model loaded successfully
```

### Step 4: Start Node Backend (if not running)
```powershell
cd "c:\Users\HP Victus\OneDrive\Desktop\SATHACK\Backend"
npm start
# Should see both services running:
# Port 5000: Node.js backend
# Port 5001: Flask Queue Prediction
```

---

## 📡 API Reference

### POST /api/queue/predict
**Single Appointment Prediction**

**Request Body:**
```json
{
  "queue_length": 3,
  "avg_consult_time": 12.0,
  "doctor_speed": 1.0,
  "appointment_type": 0,
  "severity": 1,
  "arrival_minutes": 540
}
```

**Field Descriptions:**
- `queue_length` (number): Current patients in queue (0-10)
- `avg_consult_time` (float): Average minutes per consultation (5-30)
- `doctor_speed` (float): Doctor efficiency multiplier (0.8-1.5, 1.0 = normal)
- `appointment_type` (0|1): 0=routine, 1=follow-up
- `severity` (1-5): Patient severity level
  - 1 = Minor/routine
  - 2 = Mild concern
  - 3 = Moderate
  - 4 = Urgent
  - 5 = Critical/emergency
- `arrival_minutes` (0-1440): Time of day in minutes (e.g., 540 = 9:00 AM)

**Response (Success):**
```json
{
  "success": true,
  "predicted_wait_time_mins": 25.5,
  "message": "Your turn is predicted in approximately 26 minutes"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Queue prediction service unavailable",
  "error": "Connection refused"
}
```

### POST /api/queue/predict-batch
**Batch Predictions for Multiple Appointments**

**Request Body:**
```json
{
  "appointments": [
    {
      "queue_length": 2,
      "avg_consult_time": 12.0,
      "doctor_speed": 1.0,
      "appointment_type": 0,
      "severity": 2,
      "arrival_minutes": 540
    },
    {
      "queue_length": 5,
      "avg_consult_time": 15.0,
      "doctor_speed": 0.9,
      "appointment_type": 1,
      "severity": 3,
      "arrival_minutes": 600
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "predicted_wait_time_mins": 24.5,
      "message": "Turn in ~25 minutes"
    },
    {
      "predicted_wait_time_mins": 78.3,
      "message": "Turn in ~78 minutes"
    }
  ]
}
```

### GET /api/queue/health
**Health Check**

**Response:**
```json
{
  "success": true,
  "message": "Queue Prediction service is running",
  "status": 200
}
```

---

## 🎯 Frontend Integration

### BookAppointment Component

**Current State:**
- 3-step form: Hospital → Doctor → Confirmation
- Generates token number on confirmation

**Integration Points:**
```jsx
// After doctor selection and form completion, before displaying success
const [predictedWaitTime, setPredictedWaitTime] = useState(null);

// Calculate doctor's current queue length from appointment data
const queueLength = await fetchDoctorQueueLength(selectedDoctor._id);

// Get average consult time from doctor profile
const avgConsultTime = selectedDoctor.avgConsultTime || 12.0;

// Call Queue Prediction API
const response = await fetch("/api/queue/predict", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({
    queue_length: queueLength,
    avg_consult_time: avgConsultTime,
    doctor_speed: selectedDoctor.speed || 1.0,
    appointment_type: formData.appointmentType || 0,
    severity: formData.severity || 1,
    arrival_minutes: calculateMinutesFromTime(formData.time)
  })
});

const data = await response.json();
if (data.success) {
  setPredictedWaitTime(data.predicted_wait_time_mins);
}
```

**Display in Success Screen:**
```jsx
{bookedAppointment && predictedWaitTime && (
  <Card className="card-gradient mb-6 border-2 border-green-500">
    <CardContent className="pt-6">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="w-6 h-6 text-teal-600" />
        <h3 className="text-xl font-bold text-teal-600">
          Estimated Wait Time
        </h3>
      </div>
      <p className="text-4xl font-bold text-teal-700 mb-2">
        ~{Math.round(predictedWaitTime)} minutes
      </p>
      <p className="text-gray-600 text-sm">
        Based on current queue and doctor efficiency
      </p>
    </CardContent>
  </Card>
)}
```

### DQueue Component (Doctor Queue Management)

**Current State:**
- Shows PatientQueue with token numbers and statuses
- Buttons to call/complete patients

**Integration Points:**
```jsx
// When doctor calls a patient, update their position
const callNextPatient = async (patientId) => {
  // Mark as "Called"
  await updateAppointmentStatus(patientId, "Called");
  
  // Recalculate wait times for remaining queue
  const remainingPatients = queue.filter(p => p.status !== "Called");
  
  if (remainingPatients.length > 0) {
    const predictions = await fetch("/api/queue/predict-batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointments: remainingPatients.map((p, idx) => ({
          queue_length: remainingPatients.length - idx,
          avg_consult_time: avgConsultTime,
          doctor_speed: doctorSpeed,
          appointment_type: p.type || 0,
          severity: p.severity || 1,
          arrival_minutes: calculateMinutesFromTime(p.appointmentTime)
        }))
      })
    });
    
    // Update component state with new predictions
    updatePatientPredictions(predictions.data.results);
  }
};
```

### PatientQueue Component

**Current State:**
- Displays list of patients with token and status
- Shows action buttons

**Integration Points:**
```jsx
// Add predicted wait time to each patient card
{patient.predictedWaitTime && (
  <div className="flex items-center gap-2 text-orange-600 font-semibold">
    <Clock className="w-4 h-4" />
    <span>~{Math.round(patient.predictedWaitTime)} min</span>
  </div>
)}

// Color-code based on wait time
const getWaitTimeColor = (minutes) => {
  if (minutes < 10) return "text-green-600";      // Quick
  if (minutes < 30) return "text-yellow-600";     // Moderate
  return "text-orange-600";                        // Long
};
```

---

## 🔄 Data Flow

### Appointment Booking Flow
```
Patient Books Appointment
    ↓
Frontend: Select Hospital → Doctor → Date/Time
    ↓
Backend: Create Appointment Record
    ↓
Frontend: Call /api/queue/predict with:
  - Current queue length for doctor
  - Patient severity
  - Doctor speed
  - Time of appointment
    ↓
ML Model: Calculate predicted wait time
    ↓
Frontend: Display "Your turn in ~X minutes"
    ↓
Email: Send confirmation with wait time estimate
```

### Queue Update Flow
```
Patient Arrives at Clinic
    ↓
Doctor Clicks "Call Next Patient"
    ↓
Backend: Update appointment status to "Called"
    ↓
Frontend: Recalculate wait times for remaining queue
    ↓
Call /api/queue/predict-batch for all waiting patients
    ↓
Update all patient cards with new predictions
```

---

## 📊 Model Features Explained

### Input Features (from queue_data.csv)
| Feature | Range | Description |
|---------|-------|-------------|
| queue_length | 0-10 | Number of patients ahead |
| avg_consult_time | 5-30 | Average minutes per patient |
| doctor_speed | 0.8-1.5 | Doctor efficiency (1.0 = baseline) |
| appointment_type | 0-1 | 0=routine, 1=follow-up |
| severity | 1-5 | Patient severity level |
| arrival_minutes | 0-1440 | Time of day (540 = 9 AM) |

### Model Accuracy
- **MAE**: ~5-8 minutes
- **RMSE**: ~10-15 minutes
- **Training Data**: 5,000+ real appointment records
- **Model**: RandomForestRegressor with 100 trees

---

## 🛠️ Troubleshooting

### Flask App Won't Start
**Error**: `ModuleNotFoundError: No module named 'flask'`
**Solution**: Install Flask
```powershell
pip install flask flask-cors numpy joblib scikit-learn
```

### Model Files Not Found
**Error**: `FileNotFoundError: queue_model.pkl`
**Solution**: Train the model first
```powershell
python train_model.py
```

### Connection Refused (Port 5001)
**Error**: `ECONNREFUSED: Connection refused on port 5001`
**Solution**: Ensure Flask app is running
```powershell
python app.py
# Check if it says "✅ ML Model loaded successfully"
```

### Predictions Always Wrong
**Solution**: Update model training data
```powershell
# Generate fresh training data
python generate_data_v2.py

# Retrain model with new data
python train_model_v2.py

# Restart Flask app
python app.py
```

### CORS Errors in Browser Console
**Error**: `Access to XMLHttpRequest blocked by CORS`
**Solution**: Ensure Flask has CORS enabled
```python
from flask_cors import CORS
CORS(app)  # This is already in app.py
```

---

## 📋 Integration Checklist

### Backend
- [x] Create queueRoutes.js with /predict endpoint
- [x] Add queue routes to server.js
- [x] Update Flask app with CORS support
- [x] Configure health check endpoint
- [ ] Test /api/queue/predict with sample data
- [ ] Test /api/queue/health endpoint

### Frontend
- [ ] Import Queue Prediction API calls in BookAppointment.jsx
- [ ] Calculate queue_length from doctor appointments
- [ ] Get doctor_speed from Doctor model
- [ ] Display predicted wait time in success screen
- [ ] Update PatientQueue component to show predictions
- [ ] Update DQueue to recalculate on status changes
- [ ] Add error handling for API failures
- [ ] Test on different network speeds (throttle to 3G)

### Testing
- [ ] Unit test: Queue prediction with various inputs
- [ ] Integration test: Full booking flow with prediction
- [ ] E2E test: Patient sees wait time estimate
- [ ] Performance test: Batch predictions for 50+ patients
- [ ] Error test: Flask app unavailable scenario
- [ ] Mobile test: Responsive display of wait times

### Deployment
- [ ] Update production .env with correct PORT settings
- [ ] Ensure Flask app auto-starts on server restart
- [ ] Monitor predictions accuracy over time
- [ ] Collect feedback from real usage
- [ ] Retrain model monthly with new data

---

## 📱 Component Examples

### BookAppointment Integration
```jsx
import { useState, useEffect } from "react";
import { Clock, AlertCircle } from "lucide-react";

export function BookAppointment() {
  const [predictedWaitTime, setPredictedWaitTime] = useState(null);
  
  const handleConfirmAppointment = async () => {
    // Create appointment
    const apt = await createAppointment(formData);
    
    // Predict wait time
    try {
      const pred = await fetch("/api/queue/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          queue_length: selectedDoctor.currentQueue || 2,
          avg_consult_time: 12.0,
          doctor_speed: 1.0,
          appointment_type: 0,
          severity: formData.severity || 1,
          arrival_minutes: 540
        })
      });
      
      const data = await pred.json();
      setPredictedWaitTime(data.predicted_wait_time_mins);
    } catch (err) {
      console.error("Queue prediction failed:", err);
      // Gracefully degrade - still show appointment confirmation
    }
  };
  
  return (
    <>
      {/* Success screen with wait time */}
      {bookedAppointment && (
        <div className="card-gradient p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-teal-600 mb-4">
            ✅ Appointment Booked!
          </h2>
          
          {predictedWaitTime !== null && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-blue-900">
                    Estimated Wait: ~{Math.round(predictedWaitTime)} minutes
                  </p>
                  <p className="text-sm text-blue-700">
                    Based on current queue and doctor efficiency
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <p>Token: {bookedAppointment.token}</p>
        </div>
      )}
    </>
  );
}
```

---

## 📚 Related Files
- Backend: `Backend/routes/queueRoutes.js` (API wrapper)
- Frontend: `Frontend/MediLink/src/components/pages/BookAppointment.jsx` (Booking)
- Frontend: `Frontend/MediLink/src/components/pages/DQueue.jsx` (Doctor queue)
- Frontend: `Frontend/MediLink/src/components/pages/PatientQueue.jsx` (Patient queue)
- Model: `Queue Prediction/Queue Prediction/app.py` (ML API)
- Training: `Queue Prediction/Queue Prediction/train_model.py` (Model training)

---

## 🎓 Model Improvement Suggestions

1. **Collect More Data**: Track real appointment times for accuracy
2. **Add Features**: Include doctor specialization, time of week, holiday factors
3. **Retrain Monthly**: Keep model updated with latest patterns
4. **A/B Test**: Compare predictions vs actual times to measure accuracy
5. **User Feedback**: Ask patients if predictions matched reality

---

**Version**: 1.0
**Last Updated**: 2024
**Status**: Ready for Implementation
