import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/Avatar";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";

export default function PatientSettings() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();

  // ================================
  // 🚀 LOAD PATIENT DATA
  // ================================
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/patient/${id}?t=${Date.now()}`);
        const data = await res.json();

        if (res.ok) {
          setPatient(data);
          setFormData({
            name: data.name,
            gender: data.gender,
            age: data.age,
          });

          if (data.profileImage) {
            setPreview(
              data.profileImage.startsWith("http")
                ? data.profileImage
                : `http://localhost:5000${data.profileImage}?t=${Date.now()}`
            );
          }
        } else {
          toast.error("Failed to load profile data");
        }
      } catch (err) {
        console.error("Error:", err);
        toast.error("Error loading profile");
      }
    };

    load();
  }, [id]);

  // ================================
  // 📝 FORM INPUT HANDLER
  // ================================
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // ================================
  // 🖼 IMAGE SELECT HANDLER
  // ================================
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // ================================
  // 💾 SAVE UPDATED PROFILE
  // ================================
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Update basic text fields
      const res = await fetch(`/api/patient/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok) return toast.error(json.message || "Update failed");

      // 2️⃣ Upload image if selected
      if (imageFile) {
        const form = new FormData();
        form.append("profileImage", imageFile);

        const imgRes = await fetch(`/api/patient/upload-photo/${id}`, {
          method: "PUT",
          body: form,
        });

        const imgJson = await imgRes.json();
        if (!imgRes.ok) return toast.error(imgJson.message);

        // Update local patient state with new image
        setPatient(imgJson.patient);
      }

      toast.success("Profile updated successfully!");

      // 👇 Wait a moment before navigating to ensure all updates are done
      setTimeout(() => {
        navigate(`/patient/${id}/profile?t=${Date.now()}`);
      }, 500);
    } catch (err) {
      console.error("Error saving:", err);
      toast.error("Server error while updating profile");
    }
  };

  // ================================
  // ⏳ LOADING SCREEN
  // ================================
  if (!patient)
    return (
      <div className="text-center mt-20 text-gray-500">Loading profile...</div>
    );

  const fallbackAvatar = `https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=${encodeURIComponent(
    patient.name
  )}`;

  // ================================
  // 🎨 UI
  // ================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00BFA6]/10 via-white to-[#2196F3]/10 p-6 pt-24">
      <Card className="max-w-xl mx-auto p-8 shadow-xl border border-gray-100 rounded-2xl bg-white/80 backdrop-blur-md">
        <h2 className="text-2xl font-semibold text-center mb-6">
          Edit Profile
        </h2>

        {/* ============================
            🧑‍🎨 PROFILE IMAGE
        ============================ */}
        <div className="flex flex-col items-center mb-6">
          <motion.div whileHover={{ scale: 1.05 }} className="relative">
            <div className="p-1 rounded-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] shadow-md">
              <Avatar className="h-24 w-24 rounded-full border-4 border-white shadow-lg overflow-hidden">
                <AvatarImage
                  src={preview || fallbackAvatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
                <AvatarFallback>
                  {patient.name?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Upload Button */}
            <label className="absolute bottom-0 right-0 bg-[#00BFA6] p-2 rounded-full cursor-pointer shadow hover:bg-[#009E87] transition">
              <Camera className="text-white w-4 h-4" />
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </motion.div>

          <p className="text-xs text-gray-500 mt-2">
            Upload your profile picture (JPG / PNG)
          </p>
        </div>

        {/* ============================
            ✏️ FORM FIELDS
        ============================ */}
        <form className="space-y-4" onSubmit={handleSave}>
          <div>
            <Label>Name</Label>
            <Input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label>Gender</Label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full p-2 border rounded-md"
              required
            >
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <Label>Age</Label>
            <Input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="1"
              max="120"
              required
            />
          </div>

          {/* Not Editable */}
          <div>
            <Label>Email (not editable)</Label>
            <Input value={patient.email} disabled className="bg-gray-100" />
          </div>

          <div>
            <Label>Phone (not editable)</Label>
            <Input value={patient.phone} disabled className="bg-gray-100" />
          </div>

          {/* ============================
              💾 SAVE BUTTON
          ============================ */}
          <Button className="w-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white hover:opacity-90">
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
