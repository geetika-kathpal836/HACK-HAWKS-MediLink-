import express from "express";
import Patient from "../models/PatientModel.js";

const router = express.Router();

/**
 * 🧾 POST /api/payments/add
 * Add a new payment record for a specific patient
 */
router.post("/add", async (req, res) => {
  try {
    const { patientId, description, amount, method } = req.body;

    // 1️⃣ Validate input
    if (!patientId || !description || !amount || !method) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2️⃣ Find the patient
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // 3️⃣ Create the new payment object
    const newPayment = {
      description,
      amount,
      method, // "Online" or "Cash"
      date: new Date().toLocaleDateString("en-IN"),
    };

    // 4️⃣ Push payment into the patient record
    patient.payments.push(newPayment);
    await patient.save();

    res.status(200).json({
      message: "Payment added successfully",
      payment: newPayment,
    });
  } catch (error) {
    console.error("❌ Error adding payment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * 💳 GET /api/payments/patient/:id
 * Fetch all payments for a specific patient
 */
router.get("/patient/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await Patient.findById(id).select("payments name email");
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json(patient.payments);
  } catch (error) {
    console.error("❌ Error fetching payments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * 🧹 PATCH /api/payments/mark-paid/:patientId/:paymentId
 * Mark a pending payment as paid (e.g. when cash is received)
 */
router.patch("/mark-paid/:patientId/:paymentId", async (req, res) => {
  try {
    const { patientId, paymentId } = req.params;

    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const payment = patient.payments.id(paymentId);
    if (!payment)
      return res.status(404).json({ message: "Payment record not found" });

    payment.method = "Online"; // mark as paid
    await patient.save();

    res.status(200).json({ message: "Payment marked as paid", payment });
  } catch (error) {
    console.error("❌ Error marking payment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
