import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AlertCircle,
  Phone,
  MapPin,
  Navigation,
  Clock,
  Ambulance,
} from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";

const emergencyDoctors = [
  {
    id: "d1",
    name: "Dr. Emily Roberts",
    specialty: "Emergency Medicine",
    hospitalId: "h1",
    hospital: "City General Hospital - ER",
    distance: "1.2 km",
    phone: "+1 234-567-8901",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emily",
    status: "active",
  },
  {
    id: "d2",
    name: "Dr. James Wilson",
    specialty: "Trauma Surgeon",
    hospitalId: "h2",
    hospital: "Metro Emergency Center",
    distance: "2.5 km",
    phone: "+1 234-567-8902",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
    status: "active",
  },
];

export function Emergency({ patient }) {
  const [emergencyActivated, setEmergencyActivated] = useState(false);

  const handleEmergencyAlert = () => {
    setEmergencyActivated(true);
    toast.success("🚨 Emergency Mode Activated! Location shared with nearby hospitals.");
  };

  const handleEmergencyAppointment = async (doctor) => {
    try {
      const payload = {
        patientId: patient?._id,
        doctorId: doctor.id,
        hospitalId: doctor.hospitalId,
        reason: "Emergency Visit",
      };

      const res = await fetch("/api/appointments/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(
          `🚨 Emergency appointment confirmed with ${doctor.name}\nHospital: ${doctor.hospital}`
        );
      } else {
        toast.error(data.message || "Failed to book emergency appointment");
      }
    } catch (err) {
      console.error("Error booking emergency:", err);
      toast.error("Server error. Please try again later.");
    }
  };

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <AlertCircle className="w-8 h-8 text-red-600" />
          </motion.div>
          <h1 className="text-gray-900">Emergency Services</h1>
        </div>
        <p className="text-gray-600">Quickly reach emergency doctors nearby</p>
      </motion.div>

      {/* Emergency Mode Section */}
      <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-red-200 mb-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="p-3 rounded-full bg-red-100">
            <Ambulance className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Emergency Alert System</h3>
            <p className="text-gray-700 mb-4">
              Activate emergency mode to notify hospitals and emergency doctors immediately.
            </p>

            {!emergencyActivated ? (
              <Button
                className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:shadow-xl"
                size="lg"
                onClick={handleEmergencyAlert}
              >
                🚨 Activate Emergency Mode
              </Button>
            ) : (
              <Alert className="bg-red-100 border-red-300">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-900">
                  <strong>Emergency Activated!</strong> Hospitals are notified.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </Card>

      {/* Doctors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {emergencyDoctors.map((doctor, index) => (
          <motion.div
            key={doctor.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <Card
              className={`p-6 hover:shadow-lg transition-all ${
                emergencyActivated && doctor.status === "active" ? "ring-2 ring-green-500" : ""
              }`}
            >
              <div className="flex items-start gap-4">
                <Avatar className="h-14 w-14 ring-2 ring-[#00BFA6]/20">
                  <AvatarImage src={doctor.avatar} />
                  <AvatarFallback>{doctor.name.split(" ")[1][0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-gray-900 mb-1">{doctor.name}</h3>
                  <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white border-0 text-xs">
                    {doctor.specialty}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-1">{doctor.hospital}</p>

                  <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                    <MapPin className="w-3 h-3" />
                    <span>{doctor.distance} away</span>
                    <Phone className="w-3 h-3 ml-3" />
                    <span>{doctor.phone}</span>
                  </div>

                  <Button
                    size="sm"
                    className="mt-3 w-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white"
                    onClick={() => handleEmergencyAppointment(doctor)}
                  >
                    🚑 Book Emergency Appointment
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
