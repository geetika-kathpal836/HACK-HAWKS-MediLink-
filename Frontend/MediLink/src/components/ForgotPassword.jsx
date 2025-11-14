import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Heart, LinkIcon } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState("");

  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(0);
  const [otpExpiry, setOtpExpiry] = useState(null);

  const [userOtp, setUserOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendAvailable, setResendAvailable] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // OTP Timer
  useEffect(() => {
    if (!otpExpiry) return;

    const interval = setInterval(() => {
      const timeLeft = Math.max(0, Math.floor((otpExpiry - Date.now()) / 1000));
      setTimer(timeLeft);

      if (timeLeft === 0) {
        setResendAvailable(true);
        clearInterval(interval);
        toast.error("⚠️ OTP expired. Please resend a new one.");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [otpExpiry]);

  // STEP 1 → SEND OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "Failed to send OTP");
        setLoading(false);
        return;
      }

      toast.success("📩 OTP sent to your email!");

      setOtpExpiry(Date.now() + 10 * 60 * 1000);
      setResendAvailable(false);
      setTimer(600);

      setStep(2);
    } catch (err) {
      console.error(err);
      toast.error("Server error while sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2 → VERIFY OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: userOtp }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "Invalid OTP");
        setLoading(false);
        return;
      }

      toast.success("✅ OTP Verified!");
      setStep(3);
    } catch (err) {
      console.error(err);
      toast.error("Server error verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3 → RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("❌ Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "Failed to update password");
        setLoading(false);
        return;
      }

      toast.success("🔒 Password reset successful! Redirecting to login...");
      setStep(4);

      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);

    } catch (err) {
      console.error(err);
      toast.error("Server error updating password.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2 → RESEND OTP
  const handleResendOtp = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "Failed to resend OTP.");
        setLoading(false);
        return;
      }

      toast.success("🔁 New OTP sent!");
      setOtpExpiry(Date.now() + 10 * 60 * 1000);
      setTimer(600);
      setResendAvailable(false);
    } catch (err) {
      console.error(err);
      toast.error("Error sending new OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00BFA6]/10 via-white to-[#2196F3]/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-8 h-8 text-[#00BFA6]" />
            <LinkIcon className="w-6 h-6 text-[#00BFA6]" />
            <span className="text-2xl font-semibold text-gray-900">
              MediLink
            </span>
          </Link>

          <p className="text-gray-600">
            {step === 1
              ? "Recover your password"
              : step === 2
                ? "Verify OTP"
                : step === 3
                  ? "Reset your password"
                  : "Password Reset Successful"}
          </p>
        </div>

        <Card className="p-8 shadow-xl space-y-4">

          {/* STEP 1: Enter Email */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                />
              </div>
              <Button className="w-full" disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP"}
              </Button>
            </form>
          )}

          {/* STEP 2: Verify OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">

              <div>
                <Label>Enter OTP</Label>
                <Input
                  type="text"
                  value={userOtp}
                  onChange={(e) => setUserOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  required
                />
              </div>

              <div className="text-center text-sm">
                {resendAvailable ? (
                  <button
                    onClick={handleResendOtp}
                    type="button"
                    className="text-[#00BFA6] underline font-medium"
                  >
                    Resend OTP
                  </button>
                ) : (
                  <p>
                    ⏳ Expires in {Math.floor(timer / 60)}:
                    {String(timer % 60).padStart(2, "0")}
                  </p>
                )}
              </div>

              <Button className="w-full" disabled={loading}>
                Verify OTP
              </Button>
            </form>
          )}

          {/* STEP 3: Reset Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <Label>New Password</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button className="w-full" disabled={loading}>
                {loading ? "Updating..." : "Reset Password"}
              </Button>
            </form>
          )}

          {/* STEP 4: Success */}
          {step === 4 && (
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold text-[#00BFA6]">
                🎉 Password Reset Successful!
              </h3>
              <p className="text-gray-600 text-sm">
                Redirecting to login...
              </p>
            </div>
          )}

        </Card>
      </div>
    </div>
  );
}
