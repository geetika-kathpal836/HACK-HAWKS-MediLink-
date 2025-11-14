// import express from "express";
// import dotenv from "dotenv";
// import mongoose from "mongoose";
// import cors from "cors";
// import path from "path";
// import { fileURLToPath } from "url";
// import authRoutes from "./routes/authRoutes.js";
// import hospitalRoutes from "./routes/hospitalRoutes.js";
// import doctorRoutes from "./routes/doctorRoutes.js";
// import cookieParser from "cookie-parser";
// import appointmentRoutes from "./routes/appointmentRoutes.js";
// import paymentRoutes from "./routes/paymentRoutes.js";
// import patientRoutes from "./routes/PatientRoutes.js";
// import testRoutes from "./routes/testRoutes.js";

// dotenv.config();
// const app = express();

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // Middlewares
// // allow CORS with credentials (cookies) from frontend
// app.use(
//   cors({
//     origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
//     credentials: true,
//   })
// );
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // cookies
// app.use(cookieParser());

// // Static upload folder
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // DB
// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => console.log("MongoDB Connected"))
//   .catch((err) => console.log("DB Error", err.message));

// // Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/appointments", appointmentRoutes);
// app.use("/api/payments", paymentRoutes);
// app.use("/api/patient", patientRoutes);
// app.use("/api/hospital", hospitalRoutes);
// app.use("/api/doctor", doctorRoutes); 
// app.use("/api/test", testRoutes);

// app.get("/", (req, res) => {
//   res.send("Backend Running");
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running at ${PORT}`));



// Backend/server.js
// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import mongoose from "mongoose";
// import cookieParser from "cookie-parser";

// // For Node <18 fallback (safe to import even if Node 18+)
// import fetch from "node-fetch";
// global.fetch = fetch;

// dotenv.config();
// const app = express();

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// app.use(
//   cors({
//     origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
//     credentials: true,
//   })
// );

// // DB connect
// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB Connected"))
//   .catch((err) => console.error("❌ MongoDB Error:", err));

// // Routes import
// import authRoutes from "./routes/authRoutes.js";
// import doctorRoutes from "./routes/doctorRoutes.js";
// import hospitalRoutes from "./routes/hospitalRoutes.js";
// import appointmentRoutes from "./routes/appointmentRoutes.js";
// import patientRoutes from "./routes/PatientRoutes.js";
// import paymentRoutes from "./routes/paymentRoutes.js";
// import queueRoutes from "./routes/queueRoutes.js";
// import testRoutes from "./routes/testRoutes.js";

// // Mount
// app.use("/api/auth", authRoutes);
// // Mount doctor routes at singular path to match frontend usage (/api/doctor/...)
// app.use("/api/doctor", doctorRoutes);
// app.use("/api/hospital", hospitalRoutes);
// app.use("/api/appointments", appointmentRoutes);
// app.use("/api/patient", patientRoutes);
// app.use("/api/payments", paymentRoutes);
// app.use("/api/queue", queueRoutes);
// app.use("/api/test", testRoutes);

// // Serve uploads
// app.use("/uploads", express.static("uploads"));

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));


// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";

// node-fetch fallback for older Node versions (safe to include)
import fetch from "node-fetch";
if (!global.fetch) global.fetch = fetch;

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);

// Connect DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Route imports (ensure these files exist in ./routes)
import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js"; // <--- matches filename above
import patientRoutes from "./routes/PatientRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import queueRoutes from "./routes/queueRoutes.js";
import testRoutes from "./routes/testRoutes.js";

// Mount routers
app.use("/api/auth", authRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/hospital", hospitalRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/queue", queueRoutes);
app.use("/api/test", testRoutes);

// Serve uploaded files (images etc.)
app.use("/uploads", express.static("uploads"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
