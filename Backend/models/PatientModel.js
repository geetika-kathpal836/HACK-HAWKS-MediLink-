import mongoose from "mongoose";

// 🧾 Sub-schema for each payment
const paymentSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: String, required: true },
  method: { type: String, enum: ["Online", "Cash"], required: true },
  date: { type: String, default: new Date().toLocaleDateString() },
});

// 👩‍⚕️ Main patient schema
const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  gender: { 
    type: String, 
    required: true, 
    enum: ["Male", "Female", "Other"], 
  },
  createdAt: { type: Date, default: Date.now },

  // ✅ New field for payments (array of subdocuments)
  payments: {
    type: [paymentSchema],
    default: [], // ensures even new patients have an empty payments list
  },
  age: {
    type: Number,
    required: true,
    min: [0, "Age cannot be negative"],
    max: [120, "Age cannot exceed 120 years"],
  },
  profileImage: {
    type: String, // URL or path to uploaded image
    default: "", // Empty if not uploaded
  },
});

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
