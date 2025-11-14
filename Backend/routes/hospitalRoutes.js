// import express from "express";
// import Hospital from "../models/Hospital.js";
// import Doctor from "../models/Doctor.js";
// import multer from "multer";
// import path from "path";
// import fs from "fs";
// import jwt from "jsonwebtoken";

// const router = express.Router();

// // =================== AUTH MIDDLEWARE ===================
// const authMiddleware = (req, res, next) => {
//   try {
//     const token = req.cookies?.token || (req.headers.authorization && req.headers.authorization.split(" ")[1]);
//     if (!token) return res.status(401).json({ message: "Unauthorized" });

//     const secret = process.env.JWT_SECRET || "secretkey";
//     const payload = jwt.verify(token, secret);
//     req.user = payload;
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };

// // =================== MULTER STORAGE FOR HOSPITAL PROFILE ===================
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     const dir = "uploads/hospitals";
//     if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
//     cb(null, dir);
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + path.extname(file.originalname));
//   },
// });

// const upload = multer({ storage });

// // =================== GET HOSPITAL BY ID ===================
// router.get("/:id", async (req, res) => {
//   try {
//     const hospital = await Hospital.findById(req.params.id).select("-password");
//     if (!hospital) return res.status(404).json({ message: "Hospital not found" });

//     // Get associated doctors count
//     const doctorCount = await Doctor.countDocuments({ hospital: req.params.id });

//     res.json({
//       ...hospital.toObject(),
//       doctorCount,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== UPDATE HOSPITAL DETAILS ===================
// router.put("/:id", authMiddleware, async (req, res) => {
//   try {
//     // Only the hospital itself can update their details
//     if (req.user.role !== "hospital" || req.user.id !== req.params.id) {
//       return res.status(403).json({ message: "Not authorized to update this hospital" });
//     }

//     const hospital = await Hospital.findByIdAndUpdate(
//       req.params.id,
//       { $set: req.body },
//       { new: true }
//     ).select("-password");

//     if (!hospital) return res.status(404).json({ message: "Hospital not found" });

//     res.json({
//       message: "Hospital details updated successfully",
//       hospital,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== UPLOAD HOSPITAL PROFILE IMAGE ===================
// router.put("/:id/upload-photo", upload.single("profileImage"), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "No image uploaded" });
//     }

//     const updated = await Hospital.findByIdAndUpdate(
//       req.params.id,
//       { profileImage: `/uploads/hospitals/${req.file.filename}` },
//       { new: true }
//     ).select("-password");

//     if (!updated) return res.status(404).json({ message: "Hospital not found" });

//     res.json({
//       message: "Hospital profile image updated",
//       hospital: updated,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Upload failed", error: err.message });
//   }
// });

// // =================== VERIFY HOSPITAL (ADMIN ACTION - NO AUTH FOR NOW) ===================
// router.patch("/:id/verify", async (req, res) => {
//   try {
//     const hospital = await Hospital.findByIdAndUpdate(
//       req.params.id,
//       { verified: true },
//       { new: true }
//     ).select("-password");

//     if (!hospital) return res.status(404).json({ message: "Hospital not found" });

//     res.json({
//       message: "✅ Hospital verified successfully",
//       hospital,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== GET ALL DOCTORS OF A HOSPITAL ===================
// router.get("/:id/doctors", async (req, res) => {
//   try {
//     const doctors = await Doctor.find({ hospital: req.params.id })
//       .select("-password")
//       .sort({ createdAt: -1 });

//     res.json(doctors);
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== DELETE HOSPITAL (AND ALL ASSOCIATED DOCTORS) ===================
// router.delete("/:id", authMiddleware, async (req, res) => {
//   try {
//     // Only the hospital itself can delete their account
//     if (req.user.role !== "hospital" || req.user.id !== req.params.id) {
//       return res.status(403).json({ message: "Not authorized to delete this hospital" });
//     }

//     const hospital = await Hospital.findById(req.params.id);
//     if (!hospital) return res.status(404).json({ message: "Hospital not found" });

//     // Delete all associated doctors
//     await Doctor.deleteMany({ hospital: req.params.id });

//     // Delete hospital
//     await Hospital.findByIdAndDelete(req.params.id);

//     res.json({
//       message: "Hospital and all associated doctors deleted successfully",
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== GET ALL HOSPITALS (FOR LISTING) ===================
// router.get("/", async (req, res) => {
//   try {
//     const hospitals = await Hospital.find({ verified: true })
//       .select("-password")
//       .limit(50);

//     res.json(hospitals);
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// export default router;




// Backend/routes/hospitalRoutes.js
import express from "express";
import Hospital from "../models/Hospital.js";
import Doctor from "../models/Doctor.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";

const router = express.Router();

// AUTH MIDDLEWARE (same implementation as before)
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

// MULTER storage for hospital profile
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/hospitals";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// GET HOSPITAL BY ID
router.get("/:id", async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select("-password");
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });

    const doctorCount = await Doctor.countDocuments({ hospital: req.params.id });
    res.json({ ...hospital.toObject(), doctorCount });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE HOSPITAL (only hospital itself)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "hospital" || req.user.id !== req.params.id) return res.status(403).json({ message: "Not authorized to update this hospital" });

    const hospital = await Hospital.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true }).select("-password");
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });

    res.json({ message: "Hospital details updated successfully", hospital });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPLOAD HOSPITAL PROFILE IMAGE
router.put("/:id/upload-photo", upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No image uploaded" });

    const updated = await Hospital.findByIdAndUpdate(req.params.id, { profileImage: `/uploads/hospitals/${req.file.filename}` }, { new: true }).select("-password");
    if (!updated) return res.status(404).json({ message: "Hospital not found" });

    res.json({ message: "Hospital profile image updated", hospital: updated });
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// VERIFY HOSPITAL (admin action)
router.patch("/:id/verify", async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, { verified: true }, { new: true }).select("-password");
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });
    res.json({ message: "✅ Hospital verified successfully", hospital });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET ALL DOCTORS OF A HOSPITAL
router.get("/:id/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.find({ hospital: req.params.id }).select("-password").sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE HOSPITAL (and doctors)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "hospital" || req.user.id !== req.params.id) return res.status(403).json({ message: "Not authorized to delete this hospital" });

    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) return res.status(404).json({ message: "Hospital not found" });

    await Doctor.deleteMany({ hospital: req.params.id });
    await Hospital.findByIdAndDelete(req.params.id);

    res.json({ message: "Hospital and all associated doctors deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET ALL HOSPITALS
router.get("/", async (req, res) => {
  try {
    const hospitals = await Hospital.find({ verified: true }).select("-password").limit(50);
    res.json(hospitals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
