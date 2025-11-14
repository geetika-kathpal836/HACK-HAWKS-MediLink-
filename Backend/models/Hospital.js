import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema({
  hospitalName: { type: String, required: true },
  licenseNo: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String },
  address: { type: String },
  phone: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  licenseFile: { type: String },
  verified: { type: Boolean, default: false },
  profileImage: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  totalDoctors: {
    type: Number,
    default: 0,
  },
  createdAt: { type: Date, default: Date.now },
});

const Hospital = mongoose.model("Hospital", hospitalSchema);
export default Hospital;
