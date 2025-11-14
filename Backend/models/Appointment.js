// import mongoose from "mongoose";

// const appointmentSchema = new mongoose.Schema(
//   {
//     // 🔹 Patient and Doctor references
//     patientId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Patient",
//       required: true,
//     },
//     doctorId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Doctor",
//       required: true,
//     },
//     hospitalId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Hospital",
//       required: true,
//     },

//     // 🔹 Basic Appointment Info
//     date: { type: String, required: true },
//     time: { type: String, required: true },
//     reason: { type: String },

//     // 🔹 Appointment Status
//     status: {
//       type: String,
//       enum: ["upcoming", "completed", "cancelled"],
//       default: "upcoming",
//     },

//     // 🔹 Queue Tracking (Normal Patients)
//     tokenNumber: { type: Number }, // assigned when booked
//     queueStatus: {
//       type: String,
//       enum: ["Generated", "Waiting", "Doctor Called", "Completed"],
//       default: "Generated",
//     },
//     estimatedWait: { type: String, default: "10 minutes" },

//     // 🔹 Priority & Emergency Handling
//     isEmergency: { type: Boolean, default: false },
//     priority: {
//       type: String,
//       enum: ["normal", "emergency"],
//       default: "normal",
//     },

//     // 🔹 Payment Info (optional future field)
//     paymentMethod: {
//       type: String,
//       enum: ["Cash", "Online"],
//       default: "Cash",
//     },
//     paymentStatus: {
//       type: String,
//       enum: ["Pending", "Paid"],
//       default: "Pending",
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Appointment", appointmentSchema);


// backend/models/Appointment.js
import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },

    // Using string for date/time to preserve your existing format (can change to Date later)
    date: { type: String, required: true },
    // time: { type: String, required: true },
    reason: { type: String },

    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
    },

    tokenNumber: { type: Number },
    queueStatus: {
      type: String,
      enum: ["Generated", "Waiting", "Doctor Called", "Completed"],
      default: "Generated",
    },
    estimatedWait: { type: String, default: "10 minutes" },

    isEmergency: { type: Boolean, default: false },
    priority: {
      type: String,
      enum: ["normal", "emergency"],
      default: "normal",
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "Online"],
      default: "Cash",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", appointmentSchema);
