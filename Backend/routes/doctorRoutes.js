import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";
import Appointment from "../models/Appointment.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { sendEmail } from "./utils/sendEmail.js";


const router = express.Router();

// ========== AUTH MIDDLEWARE ==========
const authMiddleware = (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization && req.headers.authorization.split(" ")[1]);

    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const secret = process.env.JWT_SECRET || "secretkey";
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// ========== MULTER STORAGE ==========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/doctors";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ========== GET ALL DOCTORS BY HOSPITAL (CRITICAL FOR BOOKING) ==========
router.get("/hospital/:hospitalId", async (req, res) => {
  try {
    const doctors = await Doctor.find({ hospital: req.params.hospitalId })
      .select("-password")
      .populate("hospital", "hospitalName city state");

    res.json(doctors);
  } catch (err) {
    console.error("Error fetching doctors by hospital:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== GET SINGLE DOCTOR ==========
router.get("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .select("-password")
      .populate("hospital", "hospitalName city");

    if (!doctor)
      return res.status(404).json({ message: "Doctor not found" });

    res.json(doctor);
  } catch (err) {
    console.error("Error fetching doctor:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== ADD DOCTOR (HOSPITAL ONLY) WITH EMAIL ==========
router.post("/add", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res
        .status(403)
        .json({ message: "Only hospitals can add doctors" });
    }

    const hospital = await Hospital.findById(req.user.id);
    if (!hospital)
      return res.status(404).json({ message: "Hospital not found" });

    if (!hospital.verified)
      return res
        .status(403)
        .json({
          message: "Hospital not verified by admin yet. Cannot add doctors.",
        });

    const { name, email, phone, specialization, experience, bio } = req.body;

    // Check duplicate
    const existing = await Doctor.findOne({ email });
    if (existing)
      return res
        .status(400)
        .json({ message: "Doctor already registered with this email" });

    // Generate random password
    const plainPassword = Math.random().toString(36).slice(-10);
    const hashed = await bcrypt.hash(plainPassword, 10);

    const doctor = new Doctor({
      hospital: hospital._id,
      name,
      email,
      phone,
      specialization,
      experience: experience || 0,
      bio: bio || "",
      password: hashed,
      verified: true,
      status: "active",
    });

    await doctor.save();

    // Update hospital totalDoctors count
    await Hospital.findByIdAndUpdate(hospital._id, {
      $inc: { totalDoctors: 1 },
    });

    // ========= SEND EMAIL =========
    const htmlContent = `
      <h2>Welcome to ${hospital.hospitalName}! 🏥</h2>
      <p>Hello Dr. ${name},</p>
      <p>You have been registered as a doctor at <strong>${hospital.hospitalName}</strong>.</p>
      <hr>
      <h3>Your Login Credentials</h3>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${plainPassword}</p>
      <p><strong>Specialization:</strong> ${specialization}</p>
      <hr>
      <p>Please login at: <a href="http://localhost:5173/login">http://localhost:5173/login</a></p>
      <p>⚠️ <strong>Important:</strong> Change your password after first login for security.</p>
      <p>If you have any questions, contact the hospital administration.</p>
      <br>
      <p>Best regards,<br>${hospital.hospitalName} Team</p>
    `;

    console.log(`📨 Sending credentials email to ${email}...`);
    const emailSent = await sendEmail(
      email,
      `Welcome to ${hospital.hospitalName} - Your Doctor Account`,
      htmlContent
    );

    res.status(201).json({
      message: `Doctor added successfully${
        emailSent ? " and credentials sent via email" : " (email pending)"
      }`,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
      },
    });
  } catch (err) {
    console.error("Error adding doctor:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== UPDATE DOCTOR PROFILE ==========
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor)
      return res.status(404).json({ message: "Doctor not found" });

    // Authorization: only the doctor themselves or their hospital can edit
    if (req.user.role === "doctor" && req.user.id !== req.params.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to edit this doctor" });
    }

    if (
      req.user.role === "hospital" &&
      doctor.hospital.toString() !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to edit this doctor" });
    }

    const updated = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).select("-password");

    res.json({
      message: "Doctor profile updated successfully",
      doctor: updated,
    });
  } catch (err) {
    console.error("Error updating doctor:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== UPLOAD DOCTOR PROFILE IMAGE ==========
router.put("/upload-photo/:id", upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const updated = await Doctor.findByIdAndUpdate(
      req.params.id,
      { profileImage: `/uploads/doctors/${req.file.filename}` },
      { new: true }
    ).select("-password");

    res.json({
      message: "Profile image updated",
      doctor: updated,
    });
  } catch (err) {
    console.error("Error uploading image:", err);
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// ========== DELETE DOCTOR (HOSPITAL ONLY) ==========
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor)
      return res.status(404).json({ message: "Doctor not found" });

    // Only hospital that added the doctor can remove them
    if (
      req.user.role !== "hospital" ||
      doctor.hospital.toString() !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this doctor" });
    }

    const hospitalId = doctor.hospital;
    await Doctor.findByIdAndDelete(req.params.id);

    // Decrease hospital totalDoctors count
    await Hospital.findByIdAndUpdate(hospitalId, {
      $inc: { totalDoctors: -1 },
    });

    // Send removal notification email
    const hospital = await Hospital.findById(hospitalId);
    const htmlContent = `
      <h2>Doctor Account Removed</h2>
      <p>Dear Dr. ${doctor.name},</p>
      <p>Your doctor account in <strong>${hospital?.hospitalName}</strong> has been removed.</p>
      <p>If this was done in error, please contact the hospital administration.</p>
    `;

    await sendEmail(
      doctor.email,
      "Your Doctor Account Has Been Removed",
      htmlContent
    );

    res.json({
      message: "Doctor removed successfully and notification sent",
    });
  } catch (err) {
    console.error("Error deleting doctor:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== GET DOCTOR'S APPOINTMENTS ==========
router.get("/:doctorId/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
    })
      .populate("patientId", "name email phone")
      .populate("hospitalId", "hospitalName")
      .sort({ date: 1, time: 1 });

    res.json(appointments);
  } catch (err) {
    console.error("Error fetching doctor appointments:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ========== GET DOCTOR'S PATIENTS ==========
router.get("/:doctorId/patients", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
    }).distinct("patientId");

    res.json({ patientCount: appointments.length, patientIds: appointments });
  } catch (err) {
    console.error("Error fetching doctor patients:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;


