// backend/routes/appointmentRoutes.js
import express from "express";
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Patient from "../models/PatientModel.js";
import Doctor from "../models/Doctor.js";

const router = express.Router();

/**
 * EmailJS sender
 */
const sendEmail = async (to, subject, htmlContent) => {
  const service_id = process.env.EMAILJS_SERVICE_ID;
  const template_id = process.env.EMAILJS_TEMPLATE_ID;
  const user_id = process.env.EMAILJS_USER_ID;

  if (!service_id || !template_id || !user_id) {
    console.warn("EmailJS not configured; skipping email send");
    return false;
  }

  try {
    const payload = {
      service_id,
      template_id,
      user_id,
      template_params: {
        to_email: to,
        subject,
        message_html: htmlContent,
      },
    };

    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(await res.text());
    return true;
  } catch (err) {
    console.error("sendEmail error:", err.message);
    return false;
  }
};

/**
 * ============================================
 * POST /api/appointments/book
 * NORMAL APPOINTMENT — NO TIME FIELD
 * ============================================
 */
router.post("/book", async (req, res) => {
  try {
    const { patientId, doctorId, hospitalId, date, reason } = req.body;

    // ❌ removed time from validation
    if (!patientId || !doctorId || !hospitalId || !date) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    // Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(patientId) ||
      !mongoose.Types.ObjectId.isValid(doctorId) ||
      !mongoose.Types.ObjectId.isValid(hospitalId)
    ) {
      return res
        .status(400)
        .json({ message: "Invalid patient/doctor/hospital ID" });
    }

    // Token generation
    const count = await Appointment.countDocuments({ doctorId, date });
    const tokenNumber = count + 1;

    // Create appointment without time
    const newAppointment = new Appointment({
      patientId,
      doctorId,
      hospitalId,
      date,
      reason,
      tokenNumber,
      queueStatus: "Generated",
      estimatedWait: `${tokenNumber * 10} minutes`,
      status: "upcoming",
    });

    await newAppointment.save();

    // Populate for response
    const populated = await Appointment.findById(newAppointment._id)
      .populate("patientId", "name email")
      .populate("doctorId", "name specialization")
      .populate("hospitalId", "hospitalName city");

    // EMAIL NOTIFICATION (non-blocking)
    (async () => {
      try {
        const patient = populated.patientId;
        const doctor = populated.doctorId;
        if (patient?.email) {
          const content = `
            <h2>Appointment Confirmed</h2>
            <p>Hello ${patient.name},</p>
            <p>Your appointment has been booked successfully.</p>
            <hr>
            <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>
            <p><strong>Specialization:</strong> ${doctor.specialization}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Token Number:</strong> ${tokenNumber}</p>
            <p><strong>Reason:</strong> ${reason || "General Checkup"}</p>
            <hr>
            <p>Please arrive 10 minutes earlier.</p>
          `;
          await sendEmail(patient.email, "Appointment Confirmation", content);
        }
      } catch (e) {
        console.warn("Email error (non-fatal):", e.message);
      }
    })();

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment: populated,
    });
  } catch (err) {
    console.error("Booking error:", err.message);
    return res.status(500).json({
      message: "Server error while booking appointment",
      error: err.message,
    });
  }
});

/**
 * PATCH /api/appointments/update-status/:id
 */
router.patch("/update-status/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { queueStatus } = req.body;

    const validStatuses = ["Generated", "Waiting", "Doctor Called", "Completed"];
    if (!validStatuses.includes(queueStatus)) {
      return res.status(400).json({ message: "Invalid queue status" });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { queueStatus },
      { new: true }
    ).populate("patientId", "name email");

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    return res.json({ message: "Queue status updated", appointment });
  } catch (err) {
    console.error("Queue update error:", err.message);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * PATCH /api/appointments/complete/:id
 */
router.patch("/complete/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: "completed", queueStatus: "Completed" },
      { new: true }
    ).populate("patientId", "name email");

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    return res.json({
      message: "Appointment marked completed",
      appointment,
    });
  } catch (err) {
    console.error("Complete error:", err.message);
    return res.status(500).json({ message: "Error completing appointment", error: err.message });
  }
});

/**
 * GET /api/appointments/patient/:id
 */
router.get("/patient/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid patient ID" });
    }

    const appointments = await Appointment.find({ patientId: id })
      .populate("doctorId", "name specialization phone profileImage")
      .populate("hospitalId", "hospitalName city")
      .sort({ date: 1, tokenNumber: 1 }); // ❌ removed time

    return res.json(appointments);
  } catch (err) {
    console.error("Fetch error:", err.message);
    return res.status(500).json({ message: "Error fetching appointments", error: err.message });
  }
});

/**
 * Emergency appointment (still has time)
 */
router.post("/emergency", async (req, res) => {
  try {
    const { patientId, doctorId, hospitalId, reason } = req.body;
    if (!patientId || !doctorId || !hospitalId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const now = new Date();
    const date = now.toLocaleDateString("en-CA");
    const time = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const emergency = await Appointment.create({
      patientId,
      doctorId,
      hospitalId,
      date,
      time,
      reason: reason || "Emergency Visit",
      isEmergency: true,
      priority: "emergency",
      status: "upcoming",
      tokenNumber: 0,
    });

    return res.status(201).json({
      message: "Emergency appointment created",
      appointment: emergency,
    });
  } catch (err) {
    console.error("Emergency error:", err.message);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * GET /api/appointments/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name email phone")
      .populate("doctorId", "name specialization")
      .populate("hospitalId", "hospitalName");

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    return res.json(appointment);
  } catch (err) {
    console.error("Fetch appointment error:", err.message);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * PUT /api/appointments/:id
 */
router.put("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    )
      .populate("patientId", "name email")
      .populate("doctorId", "name specialization");

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    return res.json({
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (err) {
    console.error("Update error:", err.message);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * DELETE /api/appointments/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    return res.json({ message: "Appointment deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err.message);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
