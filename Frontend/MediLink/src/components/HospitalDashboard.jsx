import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "./ui/tooltip";
import { Toaster } from "./ui/toaster";
import { Toaster as Sonner } from "sonner";

import DashboardLayout from "./pages/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import AddDoctors from "./pages/AddDoctors";
import DoctorList from "./pages/DoctorList";
import QueueManagement from "./pages/QueueManagement";
import EmergencyAlerts from "./pages/EmergencyAlerts";
import PatientRecords from "./pages/PatientRecords";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";

const queryClient = new QueryClient();

export default function HospitalDashboard() {
  const { id } = useParams(); // hospital id from URL

  const [hospital, setHospital] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // ================= FETCH HOSPITAL DETAILS =================
  useEffect(() => {
    const load = async () => {
      setErrorMsg(null);
      setLoading(true);
      try {
        const res = await fetch(`/api/hospital/${id}`, { credentials: "include" });
        let data;
        try {
          data = await res.json();
        } catch (e) {
          data = null;
        }

        if (res.ok) {
          setHospital(data);
        } else {
          const message = (data && data.message) || `Failed to load hospital (status ${res.status})`;
          console.error("Hospital fetch failed:", res.status, message, data);
          setErrorMsg(message);
          toast.error(message);
        }
      } catch (err) {
        console.error("Hospital fetch error:", err);
        setErrorMsg("Server error fetching hospital data");
        toast.error("Server error fetching hospital data");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  // ================= INTERNAL PAGE RENDERER =================
  const renderPage = () => {
    if (loading)
      return (
        <div className="flex justify-center items-center h-64 text-gray-600">
          Loading hospital details...
        </div>
      );

    if (errorMsg)
      return (
        <div className="flex flex-col justify-center items-center h-64 text-red-500">
          <div className="font-semibold">{errorMsg}</div>
          <div className="text-sm text-muted-foreground mt-2">Check backend logs or network tab for details.</div>
        </div>
      );

    if (!hospital)
      return (
        <div className="flex justify-center items-center h-64 text-gray-500">
          Hospital not found.
        </div>
      );

    switch (currentPage) {
      case "dashboard":
        return <Dashboard hospital={hospital} />;

      case "add-doctors":
        return <AddDoctors hospital={hospital} />;

      case "doctors":
        return <DoctorList hospital={hospital} />;

      case "queue":
        return <QueueManagement hospital={hospital} />;

      case "emergency":
        return <EmergencyAlerts hospital={hospital} />;

      case "patients":
        return <PatientRecords hospital={hospital} />;

      case "analytics":
        return <Analytics hospital={hospital} />;

      case "profile":
        return <Profile hospital={hospital} />;

      default:
        return <Dashboard hospital={hospital} />;
    }
  };

  // ================= FINAL RENDER =================
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <DashboardLayout
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        >
          {renderPage()}
        </DashboardLayout>

      </TooltipProvider>
    </QueryClientProvider>
  );
}
