import express from "express";
import axios from "axios";

const router = express.Router();

/**
 * Queue Prediction API
 * Forwards appointment/queue data to Flask ML model for wait time prediction
 * 
 * Input features:
 * - queue_length: number of patients in queue
 * - avg_consult_time: average minutes per consultation (typically 10-20)
 * - doctor_speed: multiplier for doctor efficiency (0.9-1.2, 1.0 = normal)
 * - appointment_type: 0 (routine) or 1 (follow-up)
 * - severity: 1 (minor) to 5 (critical)
 * - arrival_minutes: time of day in minutes (0-1440, e.g., 9:00 AM = 540)
 * 
 * Output:
 * - predicted_wait_time_mins: estimated minutes until patient's turn
 */

const QUEUE_PREDICTION_API = process.env.QUEUE_PREDICTION_API || "http://localhost:5001/predict";

/**
 * POST /api/queue/predict
 * Predict wait time for an appointment
 * 
 * Body:
 * {
 *   queue_length: number,
 *   avg_consult_time: number,
 *   doctor_speed: number,
 *   appointment_type: number (0 or 1),
 *   severity: number (1-5),
 *   arrival_minutes: number (0-1440)
 * }
 * 
 * Response:
 * {
 *   success: boolean,
 *   predicted_wait_time_mins: number,
 *   message: string
 * }
 */
router.post("/predict", async (req, res) => {
  try {
    const { queue_length, avg_consult_time, doctor_speed, appointment_type, severity, arrival_minutes } = req.body;

    // Validate input
    if (
      queue_length === undefined ||
      avg_consult_time === undefined ||
      doctor_speed === undefined ||
      appointment_type === undefined ||
      severity === undefined ||
      arrival_minutes === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: queue_length, avg_consult_time, doctor_speed, appointment_type, severity, arrival_minutes",
      });
    }

    // Validate value ranges
    if (queue_length < 0 || avg_consult_time < 0 || doctor_speed <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid field values: queue_length/avg_consult_time >= 0, doctor_speed > 0",
      });
    }

    if (appointment_type !== 0 && appointment_type !== 1) {
      return res.status(400).json({
        success: false,
        message: "appointment_type must be 0 (routine) or 1 (follow-up)",
      });
    }

    if (severity < 1 || severity > 5) {
      return res.status(400).json({
        success: false,
        message: "severity must be between 1 (minor) and 5 (critical)",
      });
    }

    if (arrival_minutes < 0 || arrival_minutes > 1440) {
      return res.status(400).json({
        success: false,
        message: "arrival_minutes must be between 0 (00:00) and 1440 (24:00)",
      });
    }

    console.log(`📊 Queue prediction request:`, {
      queue_length,
      avg_consult_time,
      doctor_speed,
      appointment_type,
      severity,
      arrival_minutes,
    });

    // Forward request to Flask Queue Prediction API
    const response = await axios.post(QUEUE_PREDICTION_API, {
      queue_length,
      avg_consult_time,
      doctor_speed,
      appointment_type,
      severity,
      arrival_minutes,
    });

    const predicted_wait_time_mins = response.data.predicted_wait_time_mins || 0;

    console.log(`✅ Queue prediction result: ${predicted_wait_time_mins} minutes`);

    res.status(200).json({
      success: true,
      predicted_wait_time_mins: Math.round(predicted_wait_time_mins * 100) / 100,
      message: `Your turn is predicted in approximately ${Math.round(predicted_wait_time_mins)} minutes`,
    });
  } catch (error) {
    console.error("❌ Queue prediction error:", error.message);

    // Check if Flask API is unreachable
    if (error.code === "ECONNREFUSED") {
      return res.status(503).json({
        success: false,
        message: "Queue prediction service unavailable. Ensure Flask app is running on port 5001.",
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to predict queue wait time",
      error: error.message,
    });
  }
});

/**
 * POST /api/queue/predict-batch
 * Predict wait times for multiple appointments (batch processing)
 * 
 * Body:
 * {
 *   appointments: [
 *     { queue_length, avg_consult_time, doctor_speed, appointment_type, severity, arrival_minutes },
 *     ...
 *   ]
 * }
 * 
 * Response:
 * {
 *   success: boolean,
 *   results: [
 *     { predicted_wait_time_mins, message },
 *     ...
 *   ]
 * }
 */
router.post("/predict-batch", async (req, res) => {
  try {
    const { appointments } = req.body;

    if (!Array.isArray(appointments) || appointments.length === 0) {
      return res.status(400).json({
        success: false,
        message: "appointments must be a non-empty array",
      });
    }

    console.log(`📊 Batch queue prediction for ${appointments.length} appointments`);

    const results = [];

    for (const apt of appointments) {
      try {
        const response = await axios.post(QUEUE_PREDICTION_API, apt);
        results.push({
          predicted_wait_time_mins: response.data.predicted_wait_time_mins || 0,
          message: `Turn in ~${Math.round(response.data.predicted_wait_time_mins)} minutes`,
        });
      } catch (err) {
        results.push({
          predicted_wait_time_mins: null,
          message: `Error: ${err.message}`,
        });
      }
    }

    console.log(`✅ Batch predictions completed: ${results.length} results`);

    res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("❌ Batch queue prediction error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to process batch predictions",
      error: error.message,
    });
  }
});

/**
 * GET /api/queue/health
 * Check if Queue Prediction service is available
 */
router.get("/health", async (req, res) => {
  try {
    const response = await axios.get(QUEUE_PREDICTION_API.replace("/predict", "/"));
    res.status(200).json({
      success: true,
      message: "Queue Prediction service is running",
      status: response.status,
    });
  } catch (error) {
    console.error("❌ Queue Prediction service unavailable:", error.message);
    res.status(503).json({
      success: false,
      message: "Queue Prediction service is unavailable",
      error: error.message,
    });
  }
});

export default router;
