import express from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import Patient from "../models/PatientModel.js";
import Appointment from "../models/Appointment.js";

const router = express.Router();

// =================== AUTH MIDDLEWARE ===================
const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.token || (req.headers.authorization && req.headers.authorization.split(" ")[1]);
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const secret = process.env.JWT_SECRET || "secretkey";
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// =================== MULTER STORAGE ===================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/patients";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// =================== UPLOAD PROFILE IMAGE ===================
router.put("/upload-photo/:id", upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "No image uploaded" });

    const updated = await Patient.findByIdAndUpdate(
      req.params.id,
      { profileImage: `/uploads/patients/${req.file.filename}` },
      { new: true }
    ).select("-password");

    res.json({
      message: "Image uploaded successfully",
      patient: updated,
    });
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// =================== UPDATE PATIENT PROFILE ===================
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    // Only the patient themselves can update their profile
    if (req.user.role !== "patient" || req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Not authorized to update this profile" });
    }

    const updated = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "Patient not found" });

    res.json({
      message: "Profile updated successfully",
      patient: updated,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update", error: err.message });
  }
});

// =================== GET PATIENT ===================
router.get("/:id", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).select("-password");
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    // Get appointment count
    const appointmentCount = await Appointment.countDocuments({ patientId: req.params.id });

    res.json({
      ...patient.toObject(),
      appointmentCount,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// =================== GET PATIENT APPOINTMENTS ===================
router.get("/:id/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.params.id })
      .populate("doctorId", "name specialization phone profileImage")
      .populate("hospitalId", "hospitalName city")
      .sort({ date: -1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// =================== DELETE PATIENT ACCOUNT ===================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    // Only the patient themselves can delete their account
    if (req.user.role !== "patient" || req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Not authorized to delete this account" });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    // Delete all appointments associated with this patient
    await Appointment.deleteMany({ patientId: req.params.id });

    // Delete patient
    await Patient.findByIdAndDelete(req.params.id);

    res.json({
      message: "Patient account deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;

