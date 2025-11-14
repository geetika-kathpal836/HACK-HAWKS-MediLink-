// import express from "express";
// import bcrypt from "bcryptjs";
// import multer from "multer";
// import path from "path";
// import jwt from "jsonwebtoken";
// import Patient from "../models/PatientModel.js";
// import Hospital from "../models/Hospital.js";
// import Doctor from "../models/Doctor.js";

// const router = express.Router();

// // =================== MULTER SETUP ===================
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/licenses/"); // save in uploads/licenses folder
//   },
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, uniqueSuffix + path.extname(file.originalname));
//   },
// });
// const upload = multer({ storage });

// // =================== PATIENT SIGNUP ===================
// router.post("/patient-signup", async (req, res) => {
//   try {
//     const { name, email, password, phone, gender, age } = req.body;
//     const existing = await Patient.findOne({ email });

//     if (existing) {
//       return res
//         .status(400)
//         .json({ message: "Patient already exists with this email." });
//     }

//     const hashed = await bcrypt.hash(password, 10);
//     const newPatient = await Patient.create({
//       name,
//       email,
//       password: hashed,
//       phone,
//       gender,
//       age,
//     });

//     res.status(201).json({
//       message: "Patient registered successfully!",
//       id: newPatient._id,
//     });
//   } catch (err) {
//     res.status(500).json({
//       message: "Error creating patient",
//       error: err.message,
//     });
//   }
// });

// // =================== HOSPITAL SIGNUP ===================
// router.post("/hospital-signup", upload.single("license"), async (req, res) => {
//   try {
//     const { hospitalName, licenseNo, city, email, password } = req.body;
//     const existing = await Hospital.findOne({ email });

//     if (existing) {
//       return res
//         .status(400)
//         .json({ message: "Hospital already exists with this email." });
//     }

//     const hashed = await bcrypt.hash(password, 10);
//     const hospital = await Hospital.create({
//       hospitalName,
//       licenseNo,
//       city,
//       email,
//       password: hashed,
//       licenseFile: req.file ? req.file.filename : null,
//       verified: false, // admin must verify first
//     });

//     res.status(201).json({
//       message:
//         "Hospital registered successfully. Wait for admin approval before logging in.",
//       id: hospital._id,
//     });
//   } catch (err) {
//     res.status(500).json({
//       message: "Error creating hospital",
//       error: err.message,
//     });
//   }
// });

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

// // =================== ADD DOCTOR (BY VERIFIED HOSPITAL) ===================
// router.post("/add-doctor", authMiddleware, async (req, res) => {
//   try {
//     if (!req.user || req.user.role !== "hospital")
//       return res.status(403).json({ message: "Only hospitals can add doctors" });

//     const hospital = await Hospital.findById(req.user.id);
//     if (!hospital) return res.status(404).json({ message: "Hospital not found" });
//     if (!hospital.verified)
//       return res.status(403).json({ message: "Hospital not verified by admin yet." });

//     const { name, email, password, specialization } = req.body;
//     const existing = await Doctor.findOne({ email });
//     if (existing) return res.status(400).json({ message: "Doctor already registered" });

//     const hashed = await bcrypt.hash(password, 10);
//     const doctor = await Doctor.create({
//       hospital: hospital._id,
//       name,
//       email,
//       password: hashed,
//       specialization,
//     });

//     res.status(201).json({ message: "Doctor added successfully", doctor });
//   } catch (err) {
//     res.status(500).json({ message: "Error adding doctor", error: err.message });
//   }
// });

// // =================== LOGIN ===================
// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password)
//       return res
//         .status(400)
//         .json({ message: "Email and password are required" });

//     console.log(`🟢 Login attempt for: ${email}`);

//     let user;

//     // 1️⃣ PATIENT LOGIN
//     user = await Patient.findOne({ email });
//     if (user) {
//       const isMatch = await bcrypt.compare(password, user.password);
//       if (!isMatch) return res.status(401).json({ message: "Invalid password" });

//       // issue token
//       const payload = { id: user._id.toString(), role: "patient" };
//       const secret = process.env.JWT_SECRET || "secretkey";
//       const token = jwt.sign(payload, secret, { expiresIn: "7d" });
//       res.cookie("token", token, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         maxAge: 7 * 24 * 60 * 60 * 1000,
//       });

//       return res.status(200).json({
//         message: "Login successful!",
//         role: "patient",
//         name: user.name,
//         id: user._id,
//       });
//     }

//     // 2️⃣ HOSPITAL LOGIN
//     user = await Hospital.findOne({ email });
//     if (user) {
//       const isMatch = await bcrypt.compare(password, user.password);
//       if (!isMatch) return res.status(401).json({ message: "Invalid password" });

//       if (!user.verified) return res.status(403).json({ message: "Hospital not verified" });

//       // ✅ Verify hospital exists in DB before issuing token
//       const hospitalCheck = await Hospital.findById(user._id);
//       if (!hospitalCheck) {
//         console.error("🚨 CRITICAL: Hospital exists in findOne but not in findById!", user._id);
//         return res.status(500).json({ message: "Critical database error. Hospital record corrupted." });
//       }

//       // issue token
//       const payload = { id: user._id.toString(), role: "hospital" };
//       const secret = process.env.JWT_SECRET || "secretkey";
//       const token = jwt.sign(payload, secret, { expiresIn: "7d" });
//       res.cookie("token", token, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         maxAge: 7 * 24 * 60 * 60 * 1000,
//       });

//       console.log(`✅ Hospital login successful: ${user._id} (${user.hospitalName})`);

//       return res.status(200).json({
//         message: "Login successful!",
//         role: "hospital",
//         name: user.hospitalName,
//         id: user._id,
//         verified: true,
//       });
//     }

//     // 3️⃣ DOCTOR LOGIN
//     user = await Doctor.findOne({ email });
//     if (user) {
//       const isMatch = await bcrypt.compare(password, user.password);
//       if (!isMatch) return res.status(401).json({ message: "Invalid password" });

//       // issue token
//       const payload = { id: user._id.toString(), role: "doctor" };
//       const secret = process.env.JWT_SECRET || "secretkey";
//       const token = jwt.sign(payload, secret, { expiresIn: "7d" });
//       res.cookie("token", token, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         maxAge: 7 * 24 * 60 * 60 * 1000,
//       });

//       return res.status(200).json({
//         message: "Login successful!",
//         role: "doctor",
//         name: user.name,
//         id: user._id,
//       });
//     }

//     // ❌ NO USER FOUND
//     console.log("🚫 No user found with this email");
//     return res.status(404).json({ message: "No user exists with this email" });
//   } catch (error) {
//     console.error("🔥 Login Error:", error);
//     return res.status(500).json({
//       message: "Server error",
//       error: error.message,
//     });
//   }
// });

// // =================== CURRENT USER ===================
// router.get("/me", authMiddleware, async (req, res) => {
//   try {
//     const { id, role } = req.user;
//     let user = null;

//     if (role === "patient") {
//       user = await Patient.findById(id).select("-password");
//     } else if (role === "hospital") {
//       user = await Hospital.findById(id).select("-password");
//     } else if (role === "doctor") {
//       user = await Doctor.findById(id).select("-password");
//     }

//     if (!user) return res.status(404).json({ message: "User not found" });

//     res.json({ role, user });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== FORGOT PASSWORD ===================

// // 1️⃣ Check if email exists
// router.post("/check-email", async (req, res) => {
//   const { email } = req.body;
//   try {
//     const user =
//       (await Patient.findOne({ email })) ||
//       (await Hospital.findOne({ email })) ||
//       (await Doctor.findOne({ email }));

//     if (!user)
//       return res.status(404).json({ message: "No user exists with that email" });

//     res.status(200).json({ message: "Email found" });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // 2️⃣ Reset Password
// router.post("/reset-password", async (req, res) => {
//   const { email, newPassword } = req.body;
//   try {
//     const hashed = await bcrypt.hash(newPassword, 10);

//     const user =
//       (await Patient.findOneAndUpdate({ email }, { password: hashed })) ||
//       (await Hospital.findOneAndUpdate({ email }, { password: hashed })) ||
//       (await Doctor.findOneAndUpdate({ email }, { password: hashed }));

//     if (!user)
//       return res.status(404).json({ message: "User not found or not updated" });

//     res.json({ message: "Password updated successfully!" });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

// // =================== LOGOUT ===================
// router.post("/logout", (req, res) => {
//   res.clearCookie("token");
//   res.json({ message: "Logged out" });
// });

// export default router;




// Backend/routes/authRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import jwt from "jsonwebtoken";
import Patient from "../models/PatientModel.js";
import Hospital from "../models/Hospital.js";
import Doctor from "../models/Doctor.js";
import Otp from "../models/OtpModel.js";
import { sendEmail } from "./utils/sendEmail.js";

const router = express.Router();

// MULTER (used for hospital signup license upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/licenses/";
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// AUTH MIDDLEWARE (shared)
export const authMiddleware = (req, res, next) => {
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
router.post("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: "Email and new password required" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    // Update in any of the 3 collections
    const user =
      (await Patient.findOneAndUpdate({ email }, { password: hashed })) ||
      (await Hospital.findOneAndUpdate({ email }, { password: hashed })) ||
      (await Doctor.findOneAndUpdate({ email }, { password: hashed }));

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ message: "Password updated successfully!" });

  } catch (err) {
    console.error("Reset Pass Error:", err);
    return res.status(500).json({
      message: "Server error updating password",
      error: err.message
    });
  }
});

// PATIENT SIGNUP
router.post("/patient-signup", async (req, res) => {
  try {
    const { name, email, password, phone, gender, age } = req.body;
    const existing = await Patient.findOne({ email });
    if (existing) return res.status(400).json({ message: "Patient already exists with this email." });

    const hashed = await bcrypt.hash(password, 10);
    const newPatient = await Patient.create({
      name, email, password: hashed, phone, gender, age,
    });

    res.status(201).json({ message: "Patient registered successfully!", id: newPatient._id });
  } catch (err) {
    res.status(500).json({ message: "Error creating patient", error: err.message });
  }
});

// HOSPITAL SIGNUP
router.post("/hospital-signup", upload.single("license"), async (req, res) => {
  try {
    const { hospitalName, licenseNo, city, email, password } = req.body;
    const existing = await Hospital.findOne({ email });
    if (existing) return res.status(400).json({ message: "Hospital already exists with this email." });

    const hashed = await bcrypt.hash(password, 10);
    const hospital = await Hospital.create({
      hospitalName, licenseNo, city, email, password: hashed, licenseFile: req.file ? req.file.filename : null, verified: false,
    });

    res.status(201).json({
      message: "Hospital registered successfully. Wait for admin approval before logging in.",
      id: hospital._id,
    });
  } catch (err) {
    res.status(500).json({ message: "Error creating hospital", error: err.message });
  }
});

// LOGIN (patient / hospital / doctor)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

    let user;

    // PATIENT
    user = await Patient.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Invalid password" });

      const payload = { id: user._id.toString(), role: "patient" };
      const token = jwt.sign(payload, process.env.JWT_SECRET || "secretkey", { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

      return res.status(200).json({ message: "Login successful!", role: "patient", name: user.name, id: user._id });
    }

    // HOSPITAL
    user = await Hospital.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Invalid password" });
      if (!user.verified) return res.status(403).json({ message: "Hospital not verified" });

      const payload = { id: user._id.toString(), role: "hospital" };
      const token = jwt.sign(payload, process.env.JWT_SECRET || "secretkey", { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

      return res.status(200).json({ message: "Login successful!", role: "hospital", name: user.hospitalName, id: user._id, verified: true });
    }

    // DOCTOR
    user = await Doctor.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Invalid password" });

      const payload = { id: user._id.toString(), role: "doctor" };
      const token = jwt.sign(payload, process.env.JWT_SECRET || "secretkey", { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

      return res.status(200).json({ message: "Login successful!", role: "doctor", name: user.name, id: user._id });
    }

    return res.status(404).json({ message: "No user exists with this email" });
  } catch (error) {
    console.error("🔥 Login Error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// CURRENT USER
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const { id, role } = req.user;
    let user = null;
    if (role === "patient") user = await Patient.findById(id).select("-password");
    else if (role === "hospital") user = await Hospital.findById(id).select("-password");
    else if (role === "doctor") user = await Doctor.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ role, user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});
// SEND OTP
router.post("/send-otp", async (req, res) => {
  const { email } = req.body;

  const user =
    (await Patient.findOne({ email })) ||
    (await Hospital.findOne({ email })) ||
    (await Doctor.findOne({ email }));

  if (!user) {
    return res.status(404).json({ message: "No user exists with that email" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000;

  // Save OTP to DB
  await Otp.findOneAndUpdate(
    { email },
    { otp, expiresAt },
    { upsert: true }
  );

  // Send email
  const html = `
    <h2>Your MediLink OTP</h2>
    <p>Your OTP is: <strong>${otp}</strong></p>
    <p>Valid for 10 minutes.</p>
  `;

  await sendEmail(email, "MediLink OTP Verification", html);

  res.json({ message: "OTP sent successfully" });
});
// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord) {
      return res.status(400).json({ message: "OTP not found. Please resend." });
    }

    if (otpRecord.expiresAt < Date.now()) {
      return res.status(400).json({ message: "OTP expired. Please resend." });
    }

    if (otpRecord.otp !== otp) {
      return res.status(400).json({ message: "Incorrect OTP." });
    }

    // OTP matched → delete to prevent reuse
    await Otp.deleteMany({ email });

    return res.json({ message: "OTP verified successfully!" });

  } catch (error) {
    console.error("OTP Verify Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


export default router;
