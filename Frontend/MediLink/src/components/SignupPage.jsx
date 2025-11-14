import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Heart, LinkIcon, Upload } from "lucide-react";
import { toast } from "sonner";

export default function SignupPage() {
  const [role, setRole] = useState("patient");
  const [isLoading, setIsLoading] = useState(false);
  const [patientError, setPatientError] = useState("");
  const [hospitalError, setHospitalError] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setPatientError("");
    setHospitalError("");
    setApprovalMessage("");

    try {
      let endpoint =
        role === "patient"
          ? "/api/auth/patient-signup"
          : "/api/auth/hospital-signup";

      let response;

      if (role === "hospital") {
        // 🏥 Send hospital data as FormData (for file upload)
        const formData = new FormData(e.currentTarget);
        response = await fetch(endpoint, {
          method: "POST",
          body: formData,
        });
      } else {
        // 🩺 Send patient data as JSON
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData);
        response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      }

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || "Account created successfully!");

        if (role === "hospital") {
          setApprovalMessage(
            "✅ Your hospital account has been created successfully. Please wait for admin approval before logging in."
          );
          e.target.reset();
        } else {
          navigate("/login");
        }
      } else {
        // ❌ Handle duplicate or validation errors
        if (
          result.message &&
          (result.message.includes("exists") ||
            result.message.includes("already"))
        ) {
          if (role === "patient") setPatientError(result.message);
          else setHospitalError(result.message);
        } else {
          toast.error(result.message || "Signup failed. Please try again.");
        }
      }
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("⚠️ Server error. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00BFA6]/10 via-white to-[#2196F3]/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-8 h-8 fill-current text-[#00BFA6]" />
            <LinkIcon className="w-6 h-6 text-[#00BFA6]" />
            <span className="text-2xl text-gray-900 font-semibold">
              MediLink
            </span>
          </Link>
          <p className="text-gray-600">Create your account</p>
        </div>

        {/* Signup Card */}
        <Card className="p-8 shadow-xl">
          <Tabs value={role} onValueChange={setRole} className="mb-6">
            {/* Tabs Header */}
            <TabsList className="grid w-full grid-cols-2 rounded-xl p-1 relative">
              {["patient", "hospital"].map((type) => (
                <TabsTrigger
                  key={type}
                  value={type}
                  className={`relative z-10 rounded-lg py-2.5 px-4 font-medium transition-all duration-300 
                    flex items-center justify-center
                    border border-transparent 
                    focus-visible:outline-none
                    ${
                      role === type
                        ? "bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white shadow-md"
                        : "text-gray-700 hover:text-[#00BFA6]"
                    }`}
                >
                  <span
                    className={
                      role === type
                        ? ""
                        : "bg-gradient-to-r from-[#00BFA6] to-[#2196F3] bg-clip-text text-transparent"
                    }
                  >
                    {type === "patient" ? "Patient" : "Hospital"}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* 🩺 PATIENT SIGNUP FORM */}
            <TabsContent value="patient">
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="John Doe"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    required
                    className={`mt-1 ${patientError ? "border-red-500" : ""}`}
                  />
                  {patientError && (
                    <p className="text-red-500 text-xs mt-1">{patientError}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 9876543210"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    min="0"
                    max="120"
                    placeholder="Enter your age"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    name="gender"
                    required
                    className="w-full border rounded-md p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    required
                    className="mt-1"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Account..." : "Sign Up"}
                </Button>
              </form>
            </TabsContent>

            {/* 🏥 HOSPITAL SIGNUP FORM */}
            <TabsContent value="hospital">
              <form
                onSubmit={handleSubmit}
                className="space-y-4 mt-4"
                encType="multipart/form-data"
              >
                <div>
                  <Label htmlFor="hospitalName">Hospital Name</Label>
                  <Input
                    id="hospitalName"
                    name="hospitalName"
                    placeholder="Apollo Hospital"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="licenseNo">License Number</Label>
                  <Input
                    id="licenseNo"
                    name="licenseNo"
                    placeholder="MH-HOS-2024-001"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="Mumbai"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@hospital.com"
                    required
                    className={`mt-1 ${hospitalError ? "border-red-500" : ""}`}
                  />
                  {hospitalError && (
                    <p className="text-red-500 text-xs mt-1">{hospitalError}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="license">Upload License (PDF)</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <Input
                      id="license"
                      name="license"
                      type="file"
                      accept=".pdf"
                      required
                      className="flex-1"
                    />
                    <Upload className="w-5 h-5 text-gray-400" />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Account..." : "Sign Up"}
                </Button>
              </form>

              {/* 🟢 Approval Message */}
              {approvalMessage && (
                <div className="mt-4 p-3 bg-green-50 border border-green-300 rounded-lg">
                  <p className="text-green-700 text-sm font-medium">
                    {approvalMessage}
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Links + Note */}
          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="text-[#00BFA6] hover:underline">
              Sign in
            </Link>
          </div>

          <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-xs text-amber-800">
              Note: Doctor accounts are created by hospitals. <br />
              Hospital logins are only enabled after admin verification.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
