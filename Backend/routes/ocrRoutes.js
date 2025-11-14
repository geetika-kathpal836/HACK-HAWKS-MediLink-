import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import axios from "axios";

const router = express.Router();

// Storage for uploaded prescriptions
const uploadDir = path.join(process.cwd(), "uploads", "prescriptions");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({ storage });

/**
 * POST /api/ocr/verify-medicine
 * Accepts `prescription` file field (image/pdf) and forwards to OCR verification service.
 * If OCR service not configured, returns a helpful message for running the OCR service locally.
 */
router.post("/verify-medicine", upload.single("prescription"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded under field 'prescription'" });

    const ocrService = process.env.OCR_SERVICE || "http://localhost:5002/verify";

    // If OCR service is not running, respond with instructions and saved file path
    try {
      // Forward file to OCR service as multipart/form-data
      const formData = new FormData();
      const fileStream = fs.createReadStream(req.file.path);
      formData.append("prescription", fileStream, req.file.filename);

      const headers = formData.getHeaders ? formData.getHeaders() : {};

      const ocrRes = await axios.post(ocrService, formData, {
        headers: {
          ...headers,
        },
        timeout: 15000,
      });

      return res.status(200).json({ success: true, ocr: ocrRes.data });
    } catch (forwardErr) {
      console.warn("⚠️ OCR service unavailable or forwarding failed:", forwardErr.message);
      return res.status(200).json({
        success: true,
        message: "File uploaded and saved. OCR service not available. To enable verification, run your OCR service and set OCR_SERVICE env variable (e.g. http://localhost:5002/verify).",
        file: `/uploads/prescriptions/${path.basename(req.file.path)}`,
      });
    }
  } catch (err) {
    console.error("❌ OCR verify error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

export default router;
