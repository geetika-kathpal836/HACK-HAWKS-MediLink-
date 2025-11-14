// src/components/PatientDashboard.jsx

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Link2 } from "lucide-react";
import { toast } from "sonner";

import DashboardNavbar from "./pages/DashboardNavbar";
import { GreetingBanner } from "./pages/GreetingBanner";
import { AppointmentCard } from "./pages/AppointmentCard";
import { PaymentsCard } from "./pages/PaymentsCard";
import { QueueTracker } from "./pages/QueueTracker";
import BookAppointment from "./pages/BookAppointment";     // ✅ Correct path
import { Emergency } from "./pages/Emergency";
import { VerifyMedicine } from "./pages/VerifyMedicine";
import Chatbot from "./pages/Chatbot";

export default function PatientDashboard() {
  const { id: patientId } = useParams();

  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  // Fetch patient + appointments
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, aRes] = await Promise.all([
          fetch(`/api/patient/${patientId}`),
          fetch(`/api/appointments/patient/${patientId}`)
        ]);

        const pData = await pRes.json();
        const aData = await aRes.json();

        if (pRes.ok) setPatient(pData);
        else toast.error("Failed to load patient data");

        if (aRes.ok) setAppointments(aData);
        else toast.error("Failed to load appointments");
      } catch (err) {
        console.error(err);
        toast.error("Server error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [patientId]);

  // Refresh appointments after booking
  const refreshAppointments = async () => {
    try {
      const res = await fetch(`/api/appointments/patient/${patientId}`);
      const data = await res.json();
      if (res.ok) setAppointments(data);
    } catch (err) {
      console.error("Refresh error:", err);
    }
  };

  // Render dynamic internal pages
  const renderPage = () => {
    if (loading) return <div className="h-64 flex justify-center items-center">Loading...</div>;

    switch (currentPage) {
      case "book-appointment":
        return (
          <BookAppointment
            patientId={patientId}
            patient={patient}
            onAppointmentBooked={refreshAppointments}
            goBack={() => setCurrentPage("dashboard")}
          />
        );

      case "emergency":
        return <Emergency patient={patient} />;

      case "verify-medicine":
        return <VerifyMedicine patient={patient} />;

      case "payments":
        return <PaymentsCard patient={patient} />;

      default:
        return (
          <>
            <GreetingBanner patient={patient} />

            <div className="mt-6 flex flex-col md:flex-row gap-6">
              <AppointmentCard
                patient={patient}
                appointments={appointments}
                onPageChange={setCurrentPage}
                refreshAppointments={refreshAppointments}
              />

              <PaymentsCard patient={patient} />
            </div>

            <div className="mt-6">
              <QueueTracker patient={patient} />
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      <DashboardNavbar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        patient={patient}
      />

      <main className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        {renderPage()}
      </main>

      {/* Footer */}
      <footer
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #00BFA6, #2196F3)" }}
      >
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center gap-3 text-white text-xl font-bold">
            <Heart className="w-7 h-7" fill="white" />
            <Link2 className="w-5 h-5" />
            MediLink — Connect. Care. Cure.
          </div>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
}
