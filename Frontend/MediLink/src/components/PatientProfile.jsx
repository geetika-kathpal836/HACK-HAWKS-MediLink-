import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "./ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/Avatar";
import { Button } from "./ui/button";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function PatientProfile() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch Patient Details
  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const cacheParam = new URLSearchParams(window.location.search).get('t') || Date.now();
        const res = await fetch(`/api/patient/${id}?fresh=${cacheParam}`);
        const data = await res.json();

        if (res.ok) {
          setPatient(data);
        } else {
          toast.error(data.message || "Failed to fetch patient details.");
        }
      } catch {
        toast.error("Server error");
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id, window.location.search]);

  // Safe date formatting
  const getFormattedDate = (dateString) => {
    if (!dateString) return "Unknown";
    try {
      return new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Invalid Date";
    }
  };

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!patient) return <div className="p-20 text-center">No Patient Found</div>;

  // ===============================
  // CORRECT AVATAR URL + CACHE FIX
  // ===============================
  let avatarUrl = patient.profileImage
    ? patient.profileImage.startsWith("http")
      ? `${patient.profileImage}?t=${Date.now()}`
      : `http://localhost:5000${patient.profileImage}?t=${Date.now()}`
    : `https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=${patient.name}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00BFA6]/10 via-white to-[#2196F3]/10 p-6 pt-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl mx-auto"
      >
        <Card className="p-8 rounded-2xl shadow-xl bg-white/80 backdrop-blur-md">

          {/* Avatar */}
          <div className="flex justify-center mb-5">
            <motion.div whileHover={{ scale: 1.05 }}>
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg rounded-full">
                <AvatarImage src={avatarUrl} className="object-cover rounded-full" />
                <AvatarFallback>{patient.name[0]}</AvatarFallback>
              </Avatar>
            </motion.div>
          </div>

          {/* Basic Infos */}
          <h2 className="text-2xl font-semibold text-center">{patient.name}</h2>
          <p className="text-gray-500 text-center">{patient.email}</p>
          <p className="text-gray-500 text-center mb-3">Phone: {patient.phone}</p>

          {/* Grid */}
          <div className="grid grid-cols-2 gap-4 text-center text-gray-700 mt-5">
            <div><strong>Age:</strong><p>{patient.age}</p></div>
            <div><strong>Gender:</strong><p>{patient.gender}</p></div>
            <div><strong>ID:</strong><p>{patient._id.slice(-6)}</p></div>
            <div><strong>Joined:</strong><p>{getFormattedDate(patient.createdAt)}</p></div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 mt-6">
            <Button
              className="bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white"
              onClick={() => navigate(`/patient/${id}/settings`)}
            >
              Edit Profile
            </Button>

            <Button
              variant="outline"
              className="border-[#00BFA6] text-[#00BFA6]"
              onClick={() => navigate(`/patient/${id}`)}
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Button>
          </div>

        </Card>
      </motion.div>
    </div>
  );
}
