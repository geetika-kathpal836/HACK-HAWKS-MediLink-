// src/components/pages/BookAppointment.jsx

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { AlertCircle } from "lucide-react";
import { BASE_URL } from "../../api/api";

export default function BookAppointment({ patientId, onAppointmentBooked, goBack }) {
  const [step, setStep] = useState(1);

  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [formData, setFormData] = useState({
    date: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [bookedAppointment, setBookedAppointment] = useState(null);

  // Load Hospitals
  useEffect(() => {
    const loadHospitals = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/hospital`);
        const data = await res.json();
        if (res.ok) setHospitals(data);
      } catch {
        setError("Failed to load hospitals");
      }
    };
    loadHospitals();
  }, []);

  // Select Hospital
  const handleHospital = async (h) => {
    setSelectedHospital(h);
    setStep(2);

    try {
      const res = await fetch(`${BASE_URL}/api/doctor/hospital/${h._id}`);
      const data = await res.json();
      if (res.ok) setDoctors(data);
    } catch {
      setError("Failed to load doctors");
    }
  };

  // Select Doctor
  const handleDoctor = (d) => {
    setSelectedDoctor(d);
    setStep(3);
  };

  // Form change handler
  const change = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // BOOK APPOINTMENT
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${BASE_URL}/api/appointments/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          patientId,
          doctorId: selectedDoctor._id,
          hospitalId: selectedHospital._id,
          date: formData.date,
          reason: formData.reason || "General Checkup",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setBookedAppointment(data.appointment);
        setSuccess("Appointment booked!");

        if (onAppointmentBooked) onAppointmentBooked();

        // ⭐ AUTO GO BACK AFTER 1.2 SECONDS
        setTimeout(() => {
          goBack(); 
        }, 1200);
      } else {
        setError(data.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 min-h-screen">

      <h1 className="text-4xl text-center font-bold mb-8 text-purple-700">
        Book Appointment
      </h1>

      {error && (
        <div className="p-4 bg-red-100 border border-red-300 text-red-700 mb-6 flex items-center gap-2">
          <AlertCircle /> {error}
        </div>
      )}

      {/* Step 1 — Hospital */}
      {step === 1 && (
        <div className="space-y-4">
          {hospitals.map((h) => (
            <Card key={h._id} className="cursor-pointer" onClick={() => handleHospital(h)}>
              <CardContent className="p-5">
                <h3 className="text-lg font-semibold">{h.hospitalName}</h3>
                <p className="text-sm">{h.city}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Step 2 — Doctor */}
      {step === 2 && (
        <>
          <Button variant="outline" className="mb-4" onClick={() => setStep(1)}>
            ← Back
          </Button>

          <div className="space-y-4">
            {doctors.map((d) => (
              <Card key={d._id} className="cursor-pointer" onClick={() => handleDoctor(d)}>
                <CardContent className="p-5">
                  <h3 className="text-lg font-semibold">Dr. {d.name}</h3>
                  <p className="text-sm">{d.specialization}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Step 3 — Form */}
      {step === 3 && (
        <Card className="p-6 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Confirm Appointment</CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={submit} className="space-y-4">

              <div>
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  className="border p-2 w-full"
                  value={formData.date}
                  onChange={change}
                  required
                />
              </div>

              <div>
                <label>Reason (optional)</label>
                <textarea
                  name="reason"
                  className="border p-2 w-full"
                  value={formData.reason}
                  onChange={change}
                />
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(2)}>← Back</Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Booking..." : "Confirm Booking"}
                </Button>
              </div>
            </form>

            {bookedAppointment && (
              <div className="mt-6 p-4 bg-green-100 rounded">
                <p className="text-green-800 font-semibold">
                  Appointment booked! Token #{bookedAppointment.tokenNumber}
                </p>
                <p className="text-sm text-gray-600">Redirecting to dashboard…</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
