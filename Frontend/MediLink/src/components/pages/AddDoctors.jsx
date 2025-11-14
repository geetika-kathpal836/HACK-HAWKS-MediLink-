// src/components/pages/AddDoctors.jsx

import React, { useState, useEffect } from "react";
import { postWithCreds } from "../../api/api"; // ✅ Correct path
import { toast } from "sonner";

export default function AddDoctors() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isHospital, setIsHospital] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    department: "",
    license: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load logged-in user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();

        if (res.ok) {
          setCurrentUser(data.user);
          setIsHospital(data.role === "hospital" && data.user?.verified);
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        console.warn("Failed to fetch user", err);
      }
    };

    loadUser();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isHospital)
      return toast.error("Only verified hospitals can add doctors");

    setLoading(true);

    try {
      const res = await postWithCreds("/api/doctor/add", {
        ...form,
      });

      toast.success("Doctor added successfully!");

      setForm({
        name: "",
        email: "",
        phone: "",
        specialization: "",
        department: "",
        license: "",
      });

      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      toast.error(err.message || "Failed to add doctor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Add New Doctor</h1>

      {!isHospital && (
        <div className="bg-yellow-100 border border-yellow-300 p-4 rounded mb-4">
          Only verified hospitals can add doctors.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
        <div>
          <label className="font-medium">Full Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="font-medium">Email *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="font-medium">Phone *</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="font-medium">Specialization *</label>
          <input
            name="specialization"
            value={form.specialization}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="font-medium">Department *</label>
          <input
            name="department"
            value={form.department}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="font-medium">License Number *</label>
          <input
            name="license"
            value={form.license}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !isHospital}
          className="w-full p-3 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>

      {submitted && (
        <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded text-green-700">
          ✓ Doctor request sent for verification
        </div>
      )}
    </div>
  );
}
